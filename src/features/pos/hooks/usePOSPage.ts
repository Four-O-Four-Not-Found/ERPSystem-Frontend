import { useEffect, useState, useMemo } from "react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { 
    addToCart as addToCartAction, 
    updateCartQuantity, 
    removeFromCart, 
    clearCart,
} from "../redux/posSlice";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetWarehousesQuery } from "../../inventory/api/inventoryApi";
import { 
    useGetTransactionHistoryQuery, 
    useCreateTransactionMutation,
    useVoidTransactionMutation
} from "../api/posApi";
import { Product } from "../../../core/types/inventory";
import { Order, OrderItem } from "../../../core/types/pos";
import { toast } from "sonner";
import { sanitizeObject } from "../../../core/utils/sanitization";

export function usePOSPage() {
    const dispatch = useAppDispatch();
    const { data: productsData, isLoading: inventoryLoading } = useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
    const { data: warehousesData } = useGetWarehousesQuery();
    const { data: historyData, isLoading: historyLoading } = useGetTransactionHistoryQuery({ pageNumber: 1, pageSize: 20 });
    const { cart, loading: posLoading } = useAppSelector((state) => state.pos);
    const { taxConfiguration } = useAppSelector((state) => state.finance);

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [showOrderTypeModal, setShowOrderTypeModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [pendingOrderType, setPendingOrderType] = useState<"instore" | "delivery" | null>(null);
    const [showDeliveryForm, setShowDeliveryForm] = useState(false);
    const [amountReceived, setAmountReceived] = useState("");
    const [paymentError, setPaymentError] = useState("");
    const [showVoidModal, setShowVoidModal] = useState(false);
    const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);

    const products = productsData?.data || [];

    useEffect(() => {
        if (!selectedWarehouseId && warehousesData?.length) {
            setSelectedWarehouseId(warehousesData[0].warehouse_id);
        }
    }, [selectedWarehouseId, warehousesData]);

    // Derived values
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * ((taxConfiguration?.percentage || 0) / 100));

    const filteredProducts = useMemo(() => {
        return products.filter((p: Product) => {
            const productName = (p.product_name || "").toLowerCase();
            const sku = (p.sku || "").toLowerCase();
            const category = (p.category || "").toLowerCase();
            const search = (searchQuery || "").toLowerCase();
            const selected = (selectedCategory || "all").toLowerCase();

            const m = productName.includes(search) || sku.includes(search);
            const c = selected === "all" || category === selected;
            return m && c;
        });
    }, [products, searchQuery, selectedCategory]);

    const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((p: Product) => p.category)))], [products]);

    // Handlers
    const handleAddToCart = (product: Product) => {
        const available = getAvailableStocks(product.product_id);
        if (available <= 0) {
            toast.error("Item out of stock!");
            return;
        }

        dispatch(addToCartAction({
            product_id: product.product_id,
            sku: product.sku,
            product_name: product.product_name,
            price: product.price,
            quantity: 1
        }));
    };

    const getAvailableStocks = (productId: number) => {
        const product = products.find((p: Product) => p.product_id === productId);
        const inCart = cart.find(i => i.product_id === productId)?.quantity || 0;
        const totalStock = product?.inventory_levels?.reduce((sum, level) => sum + level.quantity, 0) || 0;
        return totalStock - inCart;
    };

    const handleCheckout = () => {
        if (cart.length === 0) {
            toast.error("Cart is empty");
            return;
        }
        setShowOrderTypeModal(true);
    };

    const handleSelectOrderType = (type: "instore" | "delivery") => {
        setShowOrderTypeModal(false);
        if (type === "instore") {
            setPendingOrderType("instore");
            setShowPaymentModal(true);
        } else {
            setShowDeliveryForm(true);
        }
    };

    const [createTransaction, { isLoading: isCreating }] = useCreateTransactionMutation();
    const [voidTransaction] = useVoidTransactionMutation();

    const handleVoidReceipt = async (id: string | number) => {
        try {
            await voidTransaction(String(id)).unwrap();
            toast.success("Transaction voided successfully");
            setShowVoidModal(false);
        } catch (err: any) {
            toast.error(err.data?.message || "Failed to void transaction");
        }
    };

    const handleFinalizeOrder = async (cashierId: string, deliveryData?: any) => {
        if (!pendingOrderType) return;

        try {
            // Sanitize delivery data if it exists
            const sanitizedDelivery = deliveryData ? sanitizeObject(deliveryData) : null;
            const fulfillmentWarehouseId = Number(
                sanitizedDelivery?.warehouse_id || selectedWarehouseId || 1,
            );

            const orderData: any = {
                order_type: pendingOrderType,
                payment_status: "paid",
                fulfillment_warehouse_id: fulfillmentWarehouseId,
                cashier_id: cashierId,
                subtotal,
                tax_amount: tax,
                delivery_fee: deliveryData?.delivery_fee || 0,
                total_amount: subtotal + tax + (deliveryData?.delivery_fee || 0),
                is_void: false,
                date_time: new Date().toISOString(),
                order_items: cart.map(item => ({
                    product_id: item.product_id,
                    quantity: item.quantity,
                    unit_price: item.price
                }))
            };

            if (pendingOrderType === "delivery" && sanitizedDelivery) {
                if (
                    !sanitizedDelivery.recipient ||
                    !sanitizedDelivery.phone ||
                    !sanitizedDelivery.location ||
                    !sanitizedDelivery.driver
                ) {
                    toast.error("Complete delivery recipient, location, and driver assignment first");
                    return;
                }

                orderData.delivery_information = {
                    recipient: sanitizedDelivery.recipient,
                    phone: sanitizedDelivery.phone,
                    location: sanitizedDelivery.location,
                    total_weight_kg: 10, // Hardcoded for now
                    distance_km: Number(sanitizedDelivery.distance),
                    gas_price_at_time: 62.5,
                    driver: sanitizedDelivery.driver,
                    additional_notes: sanitizedDelivery.additional_notes,
                    preferred_time: sanitizedDelivery.preferred_time,
                    delivery_status: "pending",
                    latitude: sanitizedDelivery.latitude,
                    longitude: sanitizedDelivery.longitude
                };
            }

            // Sanitize the final order data before transmission
            const sanitizedOrder = sanitizeObject(orderData);
            await createTransaction(sanitizedOrder).unwrap();
            
            toast.success("Order completed successfully");
            setShowPaymentModal(false);
            dispatch(clearCart());
            setAmountReceived("");
            setPendingOrderType(null);
        } catch (err: any) {
            toast.error(err.data?.message || "Transaction failed");
            console.error(err);
        }
    };

    return {
        products: filteredProducts,
        categories,
        cart,
        subtotal,
        tax,
        taxPercentage: taxConfiguration?.percentage || 0,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        showOrderTypeModal,
        setShowOrderTypeModal,
        showPaymentModal,
        setShowPaymentModal,
        pendingOrderType,
        showDeliveryForm,
        setShowDeliveryForm,
        amountReceived,
        setAmountReceived,
        paymentError,
        setPaymentError,
        showVoidModal,
        setShowVoidModal,
        warehouses: warehousesData || [],
        selectedWarehouseId,
        setSelectedWarehouseId,
        handleAddToCart,
        getAvailableStocks,
        handleCheckout,
        handleSelectOrderType,
        handleFinalizeOrder,
        onUpdateQuantity: (id: number, delta: number) => dispatch(updateCartQuantity({ product_id: id, delta })),
        onRemoveItem: (id: number) => dispatch(removeFromCart(id)),
        onClearCart: () => dispatch(clearCart()),
        handleVoidReceipt,
        recentHistory: historyData?.data.map((o: any) => ({ ...o, id: o.order_id })) || [],
        loading: inventoryLoading || posLoading || historyLoading,
        error: null,
    };
}
