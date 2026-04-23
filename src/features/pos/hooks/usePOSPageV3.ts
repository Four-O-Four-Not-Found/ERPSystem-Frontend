import { useEffect, useState, useMemo } from "react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { 
    addToCart as addToCartAction, 
    updateCartQuantity, 
    removeFromCart, 
    clearCart,
    suspendOrder,
    resumeOrder,
    removeSuspendedOrder,
    setLastTransaction
} from "../redux/posSlice";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetWarehousesQuery } from "../../inventory/api/inventoryApi";
import { 
    useGetTransactionHistoryQuery, 
    useCreateTransactionMutation,
    useVoidTransactionMutation,
} from "../api/posApi";
import { useGetInventoryHealthQuery } from "../../inventory/api/inventoryApi";
import { Product } from "../../../core/types/inventory";
import { Order } from "../../../core/types/pos";
import { toast } from "sonner";

export function usePOSPageV3() {
    const dispatch = useAppDispatch();
    const { data: productsData, isLoading: inventoryLoading } = useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
    const { data: warehousesData } = useGetWarehousesQuery();
    const { data: inventoryHealth } = useGetInventoryHealthQuery();
    const { data: historyData, isLoading: historyLoading } = useGetTransactionHistoryQuery({ pageNumber: 1, pageSize: 100 });
    const { cart, suspendedOrders, lastTransaction } = useAppSelector((state) => state.pos);
    const { taxConfiguration } = useAppSelector((state) => state.finance);

    const [amountReceived, setAmountReceived] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | null>(null);
    const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | null>(null);

    const products = productsData?.data || [];
    const inventoryMap = useMemo(() => {
        const map = new Map<string, any[]>();
        (inventoryHealth || []).forEach((item: any) => {
            const key = String(item.product_id);
            const current = map.get(key) || [];
            current.push(item);
            map.set(key, current);
        });
        return map;
    }, [inventoryHealth]);

    useEffect(() => {
        if (!selectedWarehouseId && warehousesData?.length) {
            setSelectedWarehouseId(String(warehousesData[0].warehouse_id));
        }
    }, [selectedWarehouseId, warehousesData]);

    // Derived values
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * ((taxConfiguration?.percentage || 0) / 100));
    const total = subtotal + tax;

    const categories = useMemo(() => {
        const cats = products.map((p: Product) => p.category).filter(Boolean);
        return Array.from(new Set(cats)) as string[];
    }, [products]);

    const enrichedProducts = useMemo(() => {
        return products.map((product: Product) => {
            const productKey = String(product.product_id);
            const selectedInventory = (inventoryMap.get(productKey) || []).find(
                (inv: any) =>
                    !selectedWarehouseId ||
                    String(inv.warehouse_id) === String(selectedWarehouseId),
            ) || (inventoryMap.get(productKey) || [])[0];

            return {
                ...product,
                inventory: selectedInventory
                    ? {
                            inventory_id: String(selectedInventory.inventory_id),
                            product_id: String(selectedInventory.product_id),
                            warehouse_id: String(selectedInventory.warehouse_id),
                            quantity: Number(selectedInventory.quantity ?? 0),
                            capacity: Number(selectedInventory.capacity ?? 0),
                            location_aisle: selectedInventory.location_aisle || "N/A",
                            stock_minimum: Number(selectedInventory.stock_minimum ?? 5),
                            warehouse: {
                                warehouse_id: String(selectedInventory.warehouse_id),
                                warehouse_name: selectedInventory.warehouse_name,
                                location_address: selectedInventory.warehouse_name,
                                manager_id: null,
                                is_active: true,
                            },
                        }
                    : {
                            inventory_id: "VIRTUAL",
                            product_id: String(product.product_id),
                            warehouse_id: String(selectedWarehouseId || "1"),
                            quantity: 0,
                            capacity: 100,
                            location_aisle: "N/A",
                            stock_minimum: 5,
                            warehouse: {
                                warehouse_id: String(selectedWarehouseId || "1"),
                                warehouse_name: warehousesData?.find(w => w.warehouse_id === selectedWarehouseId)?.warehouse_name || "Default Warehouse",
                                location_address: "",
                                manager_id: null,
                                is_active: true,
                            },
                        },
            };
        });
    }, [products, inventoryMap, selectedWarehouseId, warehousesData]);

    const productStocks = useMemo(() => {
        const stockMap: Record<string, number> = {};
        (inventoryHealth || []).forEach((item: any) => {
            const pid = String(item.product_id);
            stockMap[pid] = (stockMap[pid] || 0) + item.quantity;
        });
        return stockMap;
    }, [inventoryHealth]);

    // Handlers
    const handleAddToCart = (product: Product, quantity: number = 1, warehouseId?: string, warehouseName?: string) => {
        const productKey = String(product.product_id);
        const selectedInventory = (inventoryMap.get(productKey) || []).find(
            (inv: any) => !warehouseId || String(inv.warehouse_id) === String(warehouseId),
        ) || (inventoryMap.get(productKey) || [])[0];

        dispatch(addToCartAction({
            product_id: product.product_id,
            inventory_id: selectedInventory?.inventory_id || "VIRTUAL",
            product_name: product.product_name,
            price: product.price,
            quantity: quantity,
            warehouse_id: warehouseId || selectedWarehouseId || "1",
            warehouse_name: warehouseName || warehousesData?.find(w => w.warehouse_id === (warehouseId || selectedWarehouseId))?.warehouse_name || "Default Warehouse"
        }));
        toast.success(`Added ${product.product_name}`);
    };

    const [createTransaction, { isLoading: isCreating }] = useCreateTransactionMutation();
    const [voidTransaction, { isLoading: isVoiding }] = useVoidTransactionMutation();

    const handleFinalizeOrder = async (cashierId: string, deliveryData?: any) => {
        if (cart.length === 0) return;

        try {
            const isDelivery = deliveryData?.order_type === "delivery";
            const fulfillmentWarehouseId = String(
                deliveryData?.warehouse_id || selectedWarehouseId || "1",
            );
            const orderData: Partial<Order> = {
                order_type: isDelivery ? "delivery" : "instore",
                fulfillment_warehouse_id: fulfillmentWarehouseId,
                cashier_id: cashierId,
                subtotal,
                tax_amount: tax,
                delivery_fee: deliveryData?.delivery_fee || 0,
                total_amount: total + (deliveryData?.delivery_fee || 0),
                is_void: false,
                created_at: new Date().toISOString(),
                order_items: cart.map(item => ({
                    product_id: item.product_id,
                    inventory_id: item.inventory_id,
                    warehouse_id: item.warehouse_id,
                    quantity: item.quantity,
                    unit_price: item.price,
                    total_price: item.price * item.quantity
                }))
            };

            if (isDelivery) {
                orderData.delivery_information = {
                    recipient: deliveryData.recipient,
                    phone: deliveryData.phone,
                    location: deliveryData.location,
                    total_weight_kg: 10,
                    distance_km: Number(deliveryData.distance || 0),
                    gas_price_at_time: 62.5,
                    driver: deliveryData.driver,
                    additional_notes: deliveryData.additional_notes,
                    preferred_time: deliveryData.preferred_time,
                    latitude: deliveryData.latitude,
                    longitude: deliveryData.longitude,
                    delivery_status: "pending",
                    warehouse_id: fulfillmentWarehouseId
                };
            }

            const result = await createTransaction(orderData).unwrap();
            dispatch(setLastTransaction(result));
            toast.success("Transaction Complete");
            dispatch(clearCart());
            setAmountReceived("");
            setPaymentMethod(null);
        } catch (err: any) {
            toast.error(err.data?.message || "Transaction failed");
        }
    };

    const handleVoidReceipt = async (id: string | number) => {
        try {
            await voidTransaction(String(id)).unwrap();
            toast.success("Transaction voided successfully");
        } catch (err: any) {
            toast.error(err.data?.message || "Failed to void transaction");
            throw err;
        }
    };

    return {
        products: enrichedProducts,
        categories,
        cart,
        suspendedOrders,
        lastTransaction,
        subtotal,
        tax,
        total,
        taxPercentage: taxConfiguration?.percentage || 0,
        amountReceived,
        setAmountReceived,
        paymentMethod,
        setPaymentMethod,
        warehouses: warehousesData || [],
        selectedWarehouseId,
        setSelectedWarehouseId,
        handleAddToCart,
        onUpdateQuantity: (inventoryId: string, delta: number) => 
            dispatch(updateCartQuantity({ inventory_id: inventoryId, delta })),
        onRemoveItem: (inventoryId: string) => 
            dispatch(removeFromCart({ inventory_id: inventoryId })),
        onClearCart: () => dispatch(clearCart()),
        onSuspendOrder: () => {
            dispatch(suspendOrder());
            toast.info("Transaction Suspended");
        },
        onResumeOrder: (id: string) => {
            dispatch(resumeOrder(id));
            toast.success("Transaction Resumed");
        },
        onRemoveSuspended: (id: string) => dispatch(removeSuspendedOrder(id)),
        handleFinalizeOrder,
        handleVoidReceipt,
        productStocks,
        loading: inventoryLoading || historyLoading || isCreating || isVoiding,
        recentHistory: historyData?.data.map((o: any) => ({ ...o, id: o.order_id })) || []
    };
}
