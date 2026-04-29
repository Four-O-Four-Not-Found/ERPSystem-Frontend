import { useEffect, useState, useMemo } from "react";
import { useAuth } from "../../../app/auth";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import {
	addToCart as addToCartAction,
	updateCartQuantity,
	removeFromCart,
	clearCart,
	suspendOrder,
	resumeOrder,
	removeSuspendedOrder,
	setLastTransaction,
} from "../redux/posSlice";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetWarehousesQuery } from "../../inventory/api/inventoryApi";
import {
	useGetTransactionHistoryQuery,
	useCreateTransactionMutation,
	useVoidTransactionMutation,
	useCreateDeliveryMutation,
} from "../api/posApi";
import { useGetInventoryHealthQuery } from "../../inventory/api/inventoryApi";
import { useGetSystemSettingsQuery } from "../../settings/api/settingsApi";
import { Product } from "../../../core/types/inventory";
import { Order } from "../../../core/types/pos";
import { toast } from "sonner";
import { useConfirm } from "../../../app/hooks/useConfirm";
import { useGetAllDeliveriesQuery } from "@/features/delivery/api/deliveryApi";

export interface POSPaymentDetails {
	amountGiven: number;
	changeAmount: number;
	paymentMethod: 0 | 1 | 2;
}

export function usePOSPageV3() {
	const { user } = useAuth();
	const dispatch = useAppDispatch();
	const confirm = useConfirm();
	const { data: productsData, isLoading: inventoryLoading } =
		useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
	const { data: warehousesData } = useGetWarehousesQuery();
	const { data: inventoryHealth } = useGetInventoryHealthQuery();

	const [filters, setFilters] = useState({
		cashierId: user?.staff_id || "",
		startDate: "",
		endDate: "",
		sortBy: "created_at",
		sortOrder: "desc",
		orderType: "",
		searchQuery: "",
		pageNumber: 1,
		pageSize: 20,
	});

	const [showHistoryModal, setShowHistoryModal] = useState(false);

	// Date Boundary Helper for PH Time (UTC+8)
	const getPHBoundary = (dateStr: string, isEnd: boolean) => {
		if (!dateStr) return "";
		const [y, m, d] = dateStr.split("-").map(Number);
		if (isEnd) {
			// PH 23:59:59 is UTC 15:59:59 of the same day
			return new Date(Date.UTC(y, m - 1, d, 15, 59, 59, 999)).toISOString();
		} else {
			// PH 00:00:00 is UTC 16:00:00 of the previous day
			const date = new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
			date.setUTCHours(date.getUTCHours() - 8);
			return date.toISOString();
		}
	};

	const { data: historyData, isLoading: historyLoading } =
		useGetTransactionHistoryQuery({
			...filters,
			startDate: getPHBoundary(filters.startDate, false),
			endDate: getPHBoundary(filters.endDate, true),
		});
	const { cart, suspendedOrders, lastTransaction } = useAppSelector(
		(state) => state.pos,
	);
	const { taxConfiguration } = useAppSelector((state) => state.finance);

	const [amountGiven, setAmountGiven] = useState("");
	const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | null>(
		null,
	);
	const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | null>(
		null,
	);

	const products = productsData?.data || [];
	const inventoryMap = useMemo(() => {
		const map = new Map<string, any[]>();
		const healthRows = inventoryHealth?.data || [];
		healthRows.forEach((item: any) => {
			const key = String(item.product_id);
			const current = map.get(key) || [];
			current.push(item);
			map.set(key, current);
		});
		return map;
	}, [inventoryHealth]);

	const sortedWarehouses = useMemo(() => {
		return [...(warehousesData || [])].sort((a, b) =>
			(a.warehouse_name || "").localeCompare(b.warehouse_name || ""),
		);
	}, [warehousesData]);

	useEffect(() => {
		if (!selectedWarehouseId && sortedWarehouses.length) {
			setSelectedWarehouseId(String(sortedWarehouses[0].warehouse_id));
		}
	}, [selectedWarehouseId, sortedWarehouses]);

	const { data: settings = [] } = useGetSystemSettingsQuery();
	const taxRate =
		settings.find((s) => s.setting_key === "tax_rate")?.setting_value ?? 12;

	// Derived values
	const subtotal = cart.reduce(
		(sum, item) => sum + item.price * item.quantity,
		0,
	);
	const tax = Math.round(subtotal * (taxRate / 100));
	const total = subtotal + tax;

	const categories = useMemo(() => {
		const cats = products.map((p: Product) => p.category).filter(Boolean);
		return Array.from(new Set(cats)) as string[];
	}, [products]);

	const enrichedProducts = useMemo(() => {
		const inventoryRecords = Array.from(inventoryMap.values()).flat();
		const relevantRecords = selectedWarehouseId
			? inventoryRecords.filter(
					(inv) => String(inv.warehouse_id) === String(selectedWarehouseId),
				)
			: inventoryRecords;

		const uniqueByProductId = new Map<string, any>();
		for (const inv of relevantRecords) {
			const key = String(inv.product_id);
			if (!uniqueByProductId.has(key)) {
				uniqueByProductId.set(key, inv);
			}
		}

		return Array.from(uniqueByProductId.values()).map((inv: any) => {
			const product = products.find(
				(p: Product) => String(p.product_id) === String(inv.product_id),
			);

			return {
				...(product || {
					product_id: inv.product_id,
					product_name:
						inv.product_name || `Unknown Product #${inv.product_id}`,
					category: "Unknown",
					price: 0,
					unit_of_measure: "pc",
					weight_kg: 0,
					added_by: "",
					supplier_id: null,
					status: "approved" as const,
					created_at: inv.created_at || new Date().toISOString(),
					is_deleted: false,
				}),
				inventory: {
					inventory_id: String(inv.inventory_id),
					product_id: String(inv.product_id),
					warehouse_id: String(inv.warehouse_id),
					quantity: Number(inv.quantity ?? 0),
					capacity: Number(inv.capacity ?? 0),
					location_aisle: inv.location_aisle || "N/A",
					stock_minimum: Number(inv.stock_minimum ?? 5),
					warehouse: {
						warehouse_id: String(inv.warehouse_id),
						warehouse_name: inv.warehouse_name,
						location_address: inv.warehouse_name,
						manager_id: null,
						is_active: true,
					},
				},
				availability: (Number(inv.quantity ?? 0) > 0
					? "available"
					: "out_of_stock") as Product["availability"],
			} as Product;
		});
	}, [products, inventoryMap, selectedWarehouseId]);

	const productStocks = useMemo(() => {
		const stockMap: Record<string, number> = {};
		const healthRows = inventoryHealth?.data || [];
		healthRows.forEach((item: any) => {
			if (
				selectedWarehouseId &&
				String(item.warehouse_id) !== String(selectedWarehouseId)
			) {
				return;
			}
			const pid = String(item.product_id);
			stockMap[pid] = (stockMap[pid] || 0) + item.quantity;
		});
		return stockMap;
	}, [inventoryHealth, selectedWarehouseId]);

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

		const healthRows = inventoryHealth?.data || [];
		return healthRows.find(
			(inv: any) =>
				String(inv.inventory_id || "")
					.trim()
					.toLowerCase() === normalizedInventoryId,
		);
	};

	const resolveInventoryId = (
		productId: string | number,
		warehouseId?: string | number,
	) => {
		return findLiveInventoryRecord(productId, warehouseId)?.inventory_id || "";
	};

	// Handlers
	const handleAddToCart = (
		product: Product,
		quantity: number = 1,
		warehouseId?: string,
		warehouseName?: string,
	) => {
		const productKey = String(product.product_id);
		const selectedInventory =
			findLiveInventoryRecord(productKey, warehouseId) ||
			findLiveInventoryRecord(productKey, selectedWarehouseId || undefined);

		const isInvalid =
			!selectedInventory ||
			!selectedInventory.inventory_id ||
			selectedInventory.inventory_id === "VIRTUAL" ||
			selectedInventory.inventory_id === "00000000-0000-0000-0000-000000000000";

		if (isInvalid) {
			toast.error(
				`${product.product_name} has no valid inventory record (uninitialized) and cannot be sold.`,
			);
			return;
		}

		dispatch(
			addToCartAction({
				product_id: product.product_id,
				inventory_id: String(selectedInventory?.inventory_id || ""),
				product_name: product.product_name,
				price: product.price,
				quantity: quantity,
				warehouse_id: warehouseId || selectedWarehouseId || "1",
				warehouse_name:
					warehouseName ||
					warehousesData?.find(
						(w: any) => w.warehouse_id === (warehouseId || selectedWarehouseId),
					)?.warehouse_name ||
					"Default Warehouse",
			}),
		);
		toast.success(`Added ${product.product_name}`);
	};

	const [createTransaction, { isLoading: isCreating }] =
		useCreateTransactionMutation();
	const [voidTransaction, { isLoading: isVoiding }] =
		useVoidTransactionMutation();
	const [createDelivery, { isLoading: isCreatingDelivery }] = useCreateDeliveryMutation();

	const handleFinalizeOrder = async (
		cashierId: string,
		deliveryData?: any,
		paymentDetails?: POSPaymentDetails,
	) => {
		if (cart.length === 0) return;

		try {
			const isDelivery = deliveryData?.order_type === "delivery";
			const fulfillmentWarehouseId = String(
				deliveryData?.warehouse_id || selectedWarehouseId || "1",
			);
			const deliveryFee = Number(deliveryData?.delivery_fee || 0);
			const orderTotal = total + deliveryFee;
			const amountGiven = Number(paymentDetails?.amountGiven ?? orderTotal);
			const changeAmount = Number(
				paymentDetails?.changeAmount ?? Math.max(0, amountGiven - orderTotal),
			);
			const resolvedOrderItems = cart.map((item) => {
				const exactInventory = findLiveInventoryById(item.inventory_id);
				const resolvedInventoryId = String(
					exactInventory?.inventory_id || item.inventory_id || "",
				).trim();

				if (
					!resolvedInventoryId ||
					resolvedInventoryId === "00000000-0000-0000-0000-000000000000"
				) {
					console.error(
						"Invalid inventory ID for product",
						item.product_id,
						"Record info:",
						exactInventory,
					);
					throw new Error(
						`No valid live inventory row found for product ${item.product_name || item.product_id}. Please remove and re-add this item.`,
					);
				}

				return {
					inventory_id: resolvedInventoryId,
					quantity: item.quantity,
					unit_price: item.price,
					total_price: item.price * item.quantity,
					product_id: item.product_id,
					product_name: item.product_name,
					warehouse_id: item.warehouse_id,
				};
			});

			const orderData: Partial<Order> = {
				order_type: isDelivery ? "delivery" : "instore",
				fulfillment_warehouse_id: fulfillmentWarehouseId,
				cashier_id: cashierId,
				subtotal,
				tax_amount: tax,
				delivery_fee: deliveryFee,
				total_amount: orderTotal,
				amount_given: amountGiven,
				change_amount: changeAmount,
				payment_method: paymentDetails?.paymentMethod ?? 0,
				is_void: false,
				created_at: new Date().toISOString(),
				order_items: resolvedOrderItems,
			};

			if (isDelivery) {
				orderData.delivery_information = {
					driver_id: deliveryData.driver_id,
					order_id: deliveryData.order_id,
					address: deliveryData.address,
					barangay: deliveryData.barangay,
					purok: deliveryData.purok,
					delivery_fee: deliveryData.delivery_fee,
					status: deliveryData.status || 1, // Default to Requested
					// Additional fields for map/distance if needed by legacy
					latitude: deliveryData.latitude,
					longitude: deliveryData.longitude,
					warehouse_id: fulfillmentWarehouseId,
					// Preserve some old fields if backend expects them but they'll be empty/standard
					recipient: deliveryData.recipient || "N/A",
					recipient_name:
						deliveryData.recipient_name || deliveryData.recipient || "N/A",
					phone: deliveryData.phone || "N/A",
					recipient_phone:
						deliveryData.recipient_phone || deliveryData.phone || "N/A",
				};
			}

			const result = await createTransaction(orderData).unwrap();

			if (isDelivery && result.order_id) {
				try {
					await createDelivery({
						...orderData.delivery_information,
						order_id: result.order_id, // Reference the new order id
						scheduled_date:
							deliveryData.preferred_time || new Date().toISOString(),
					}).unwrap();
				} catch (deliveryErr) {
					console.error("Delivery creation failed:", deliveryErr);
					toast.error(
						"Order created but delivery assignment failed. Please assign manually in Logistics.",
					);
				}
			}

			dispatch(setLastTransaction(result));
			toast.success("Transaction Complete");
			dispatch(clearCart());
			setAmountGiven("");
			setPaymentMethod(null);
			return result;
		} catch (err: any) {
			const errorMessage =
				typeof err.data === "string"
					? err.data
					: err.data?.message || "Transaction failed";
			toast.error(errorMessage);
			throw err;
		}
	};

	const handleVoidReceipt = async (
		id: string | number,
		isExchange: boolean = false,
	): Promise<boolean> => {
		const confirmed = await confirm({
			title: isExchange ? "Exchange Transaction" : "Void Transaction",
			message: `Are you sure you want to ${isExchange ? "exchange" : "void"} this transaction? This action cannot be undone.`,
			type: "danger",
			confirmText: isExchange ? "Proceed" : "Void Transaction",
		});
		if (!confirmed) return false;

		try {
			await voidTransaction({ id: String(id), isExchange }).unwrap();
			toast.success(
				`Transaction ${isExchange ? "exchanged" : "voided"} successfully`,
			);
			return true;
		} catch (err: any) {
			toast.error(
				err.data?.message ||
					`Failed to ${isExchange ? "exchange" : "void"} transaction`,
			);
			return false;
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
		taxPercentage: taxRate,
		amountGiven,
		setAmountGiven,
		paymentMethod,
		setPaymentMethod,
		warehouses: sortedWarehouses,
		selectedWarehouseId,
		setSelectedWarehouseId,
		handleAddToCart,
		onUpdateQuantity: (inventoryId: string, delta: number) =>
			dispatch(updateCartQuantity({ inventory_id: inventoryId, delta })),
		onRemoveItem: (inventoryId: string) =>
			dispatch(removeFromCart({ inventory_id: inventoryId })),
		onClearCart: async () => {
			const confirmed = await confirm({
				title: "Clear Cart",
				message: "Are you sure you want to remove all items from the cart?",
				type: "warning",
				confirmText: "Clear All",
			});
			if (confirmed) dispatch(clearCart());
		},
		clearCart: () => dispatch(clearCart()),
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
		loading:
			inventoryLoading ||
			historyLoading ||
			isCreating ||
			isVoiding ||
			isCreatingDelivery,
		transactions: (historyData?.data || []).map((o: any) => ({
			...o,
			id: o.order_id,
		})),
		pagination: {
			totalCount: historyData?.total_records || 0,
			pageNumber: historyData?.page_number || 1,
			pageSize: historyData?.page_size || 100,
			totalPages: historyData?.total_pages || 1,
		},
		filters,
		setFilters,
		showHistoryModal,
		setShowHistoryModal,
	};
}
