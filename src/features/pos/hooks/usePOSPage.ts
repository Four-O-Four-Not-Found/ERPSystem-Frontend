import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../../../app/auth";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import {
	addToCart as addToCartAction,
	updateCartQuantity,
	removeFromCart,
	clearCart,
} from "../redux/posSlice";
import {
	useGetProductsQuery,
	useGetWarehousesQuery,
	useGetInventoryHealthQuery,
} from "../../inventory/api/inventoryApi";
import {
	useGetTransactionHistoryQuery,
	useCreateTransactionMutation,
	useVoidTransactionMutation,
} from "../api/posApi";
import { Product } from "../../../core/types/inventory";
import { Order, OrderItem } from "../../../core/types/pos";
import { toast } from "sonner";
import { sanitizeObject } from "../../../core/utils/sanitization";

export function usePOSPage() {
	const { user } = useAuth();
	const dispatch = useAppDispatch();
	const { data: productsData, isLoading: inventoryLoading } =
		useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
	const { data: warehousesData } = useGetWarehousesQuery();
	const { data: inventoryRecords } = useGetInventoryHealthQuery();

	const [filters, setFilters] = useState({
		cashierId: user?.staff_id || "",
		startDate: "",
		endDate: "",
		sortBy: "created_at",
		sortOrder: "desc",
		orderType: "",
		pageNumber: 1,
		pageSize: 100,
		searchTerm: "",
	});

	const { data: historyData, isLoading: historyLoading } =
		useGetTransactionHistoryQuery({
			...filters,
			searchQuery: filters.searchTerm,
		});
	const { cart, loading: posLoading } = useAppSelector((state) => state.pos);
	const { taxConfiguration } = useAppSelector((state) => state.finance);

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategory, setSelectedCategory] = useState("all");
	const [showOrderTypeModal, setShowOrderTypeModal] = useState(false);
	const [showPaymentModal, setShowPaymentModal] = useState(false);
	const [pendingOrderType, setPendingOrderType] = useState<
		"instore" | "delivery" | null
	>(null);
	const [showDeliveryForm, setShowDeliveryForm] = useState(false);
	const [amountGiven, setAmountGiven] = useState("");
	const [paymentError, setPaymentError] = useState("");
	const [showHistoryModal, setShowHistoryModal] = useState(false);
	const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | null>(
		null,
	);
	const [paymentMethod, setPaymentMethod] = useState<number>(0); // 0: Cash, 1: Card, 2: Online

	const products = productsData?.data || [];

	useEffect(() => {
		if (!selectedWarehouseId && warehousesData?.length) {
			setSelectedWarehouseId(String(warehousesData[0].warehouse_id));
		}
	}, [selectedWarehouseId, warehousesData]);

	// Derived values
	const subtotal = cart.reduce(
		(sum, item) => sum + item.price * item.quantity,
		0,
	);

	const inventoryMap = useMemo(() => {
		const map = new Map<string, any[]>();
		const healthRows = inventoryRecords?.data || [];
		healthRows.forEach((item: any) => {
			const key = String(item.product_id);
			const current = map.get(key) || [];
			current.push(item);
			map.set(key, current);
		});
		return map;
	}, [inventoryRecords]);

	const tax = Math.round(
		subtotal * ((taxConfiguration?.percentage || 0) / 100),
	);

	const findLiveInventoryRecord = (
		productId: string | number,
		warehouseId?: string | number,
	) => {
		const inventories = inventoryMap.get(String(productId)) || [];
		return inventories.find(
			(inv: any) =>
				(warehouseId
					? String(inv.warehouse_id) === String(warehouseId)
					: true) &&
				String(inv.inventory_id || "").toLowerCase() !==
					"00000000-0000-0000-0000-000000000000" &&
				String(inv.inventory_id || "").toLowerCase() !== "virtual" &&
				String(inv.inventory_id || "").trim() !== "",
		);
	};

	const findLiveInventoryById = (inventoryId: string | number) => {
		const normalizedInventoryId = String(inventoryId || "")
			.trim()
			.toLowerCase();
		if (
			!normalizedInventoryId ||
			normalizedInventoryId === "virtual" ||
			normalizedInventoryId === "00000000-0000-0000-0000-000000000000"
		) {
			return undefined;
		}

		const healthRows = inventoryRecords?.data || [];
		return healthRows.find(
			(inv: any) =>
				String(inv.inventory_id || "")
					.trim()
					.toLowerCase() === normalizedInventoryId,
		);
	};

	const filteredProducts = useMemo(() => {
		return products.filter((p: Product) => {
			const productName = (p.product_name || "").toLowerCase();
			const category = (p.category || "").toLowerCase();
			const search = (searchQuery || "").toLowerCase();
			const selected = (selectedCategory || "all").toLowerCase();

			const m =
				productName.includes(search) ||
				p.product_id?.toString().includes(search);
			const c = selected === "all" || category === selected;
			return m && c;
		});
	}, [products, searchQuery, selectedCategory]);

	const enrichedProducts = useMemo(() => {
		return filteredProducts.map((product: Product) => {
			const productKey = String(product.product_id);
			const selectedInventory = findLiveInventoryRecord(
				productKey,
				selectedWarehouseId || undefined,
			);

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
					: undefined,
			};
		});
	}, [filteredProducts, inventoryMap, selectedWarehouseId]);

	const categories = useMemo(
		() => [
			"All",
			...Array.from(new Set(products.map((p: Product) => p.category))),
		],
		[products],
	);

	// Handlers
	const handleAddToCart = (product: Product) => {
		const productKey = String(product.product_id);
		const selectedInventory = findLiveInventoryRecord(
			productKey,
			selectedWarehouseId || undefined,
		);
		const inventoryId = selectedInventory?.inventory_id;
		const available = getAvailableStocks(productKey);
		if (available <= 0) {
			toast.error("Item out of stock!");
			return;
		}
		if (!inventoryId) {
			toast.error("No inventory item is linked to this product.");
			return;
		}

		dispatch(
			addToCartAction({
				product_id: String(product.product_id),
				inventory_id: String(inventoryId),
				product_name: product.product_name,
				price: product.price,
				quantity: 1,
				warehouse_id: String(
					selectedInventory?.warehouse_id || selectedWarehouseId || "1",
				),
				warehouse_name: selectedInventory?.warehouse_name,
			}),
		);
	};

	const getAvailableStocks = (productId: string | number) => {
		const inventory = findLiveInventoryRecord(
			productId,
			selectedWarehouseId || undefined,
		);
		const inCart =
			cart.find((i) => String(i.product_id) === String(productId))?.quantity ||
			0;
		return (inventory?.quantity || 0) - inCart;
	};

	const resolveInventoryId = (
		productId: string | number,
		warehouseId?: string | number,
	) => {
		return findLiveInventoryRecord(productId, warehouseId)?.inventory_id || "";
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

	const [createTransaction, { isLoading: isCreating }] =
		useCreateTransactionMutation();
	const [voidTransaction] = useVoidTransactionMutation();

	const handleVoidReceipt = async (id: string | number) => {
		try {
			await voidTransaction({ id: String(id) }).unwrap();
			toast.success("Transaction voided successfully");
			setShowHistoryModal(false);
		} catch (err: any) {
			toast.error(err.data?.message || "Failed to void transaction");
		}
	};

	const handleFinalizeOrder = async (cashierId: string, deliveryData?: any) => {
		if (!pendingOrderType) return;

		// 0. Financial Validation for Cash Payments
		const totalToPay = subtotal + tax + (deliveryData?.delivery_fee || 0);
		if (paymentMethod === 0) {
			const given = Number(amountGiven || "0");
			if (given < totalToPay) {
				toast.error(
					`Insufficient amount. Total is ₱${totalToPay.toLocaleString()}.`,
				);
				return;
			}
		}

		try {
			// Sanitize delivery data if it exists
			const sanitizedDelivery = deliveryData
				? sanitizeObject(deliveryData)
				: null;
			const fulfillmentWarehouseId =
				sanitizedDelivery?.warehouse_id || selectedWarehouseId || "1";

			const orderData: any = {
				order_type: pendingOrderType,
				payment_status: "paid",
				fulfillment_warehouse_id: fulfillmentWarehouseId,
				cashier_id: cashierId,
				subtotal,
				tax_amount: tax,
				delivery_fee: deliveryData?.delivery_fee || 0,
				total_amount: subtotal + tax + (deliveryData?.delivery_fee || 0),
				amount_given:
					paymentMethod === 0
						? Number(amountGiven || "0")
						: subtotal + tax + (deliveryData?.delivery_fee || 0),
				change_amount:
					paymentMethod === 0
						? Math.max(
								0,
								Number(amountGiven || "0") -
									(subtotal + tax + (deliveryData?.delivery_fee || 0)),
							)
						: 0,
				payment_method: paymentMethod,
				is_void: false,
				date_time: new Date().toISOString(),
				order_items: cart.map((item) => {
					const exactInventory = findLiveInventoryById(item.inventory_id);
					const resolvedInventoryId = String(
						exactInventory?.inventory_id || item.inventory_id || "",
					).trim();

					if (!resolvedInventoryId) {
						throw new Error(
							`No live inventory row found for inventory ${item.inventory_id} on product ${item.product_id}.`,
						);
					}

					return {
						product_id: String(item.product_id),
						inventory_id: resolvedInventoryId,
						warehouse_id: String(item.warehouse_id),
						quantity: item.quantity,
						unit_price: item.price,
					};
				}),
			};

			if (pendingOrderType === "delivery" && sanitizedDelivery) {
				if (
					!sanitizedDelivery.recipient ||
					!sanitizedDelivery.phone ||
					!sanitizedDelivery.location ||
					!sanitizedDelivery.driver
				) {
					toast.error(
						"Complete delivery recipient, location, and driver assignment first",
					);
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
					longitude: sanitizedDelivery.longitude,
				};
			}

			// Sanitize the final order data before transmission
			const sanitizedOrder = sanitizeObject(orderData);
			const result = await createTransaction(sanitizedOrder).unwrap();

			toast.success("Order completed successfully");
			setShowPaymentModal(false);
			dispatch(clearCart());
			setAmountGiven("");
			setPaymentMethod(0);
			setPendingOrderType(null);
			return result;
		} catch (err: any) {
			toast.error(err.data?.message || "Transaction failed");
			console.error(err);
		}
	};

	return {
		products: enrichedProducts,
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
		amountGiven,
		setAmountGiven,
		paymentMethod,
		setPaymentMethod,
		paymentError,
		setPaymentError,
		showHistoryModal,
		setShowHistoryModal,
		warehouses: warehousesData || [],
		selectedWarehouseId,
		setSelectedWarehouseId,
		handleAddToCart,
		getAvailableStocks,
		handleCheckout,
		handleSelectOrderType,
		handleFinalizeOrder,
		onUpdateQuantity: (inventoryId: string, delta: number) =>
			dispatch(updateCartQuantity({ inventory_id: inventoryId, delta })),
		onRemoveItem: (inventoryId: string) =>
			dispatch(removeFromCart({ inventory_id: inventoryId })),
		onClearCart: () => dispatch(clearCart()),
		handleVoidReceipt,
		transactions: (historyData?.data || []).map((o: any) => ({
			...o,
			id: o.order_id,
		})),
		filters,
		setFilters,
		loading: inventoryLoading || posLoading || historyLoading,
		error: null,
	};
}
