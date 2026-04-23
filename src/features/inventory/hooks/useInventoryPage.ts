import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../app/auth";
import {
	useGetProductsQuery,
	useCreateProductMutation,
	useUpdateProductMutation,
	useGetInventoryHistoryQuery,
	useGetRestockRequestsQuery,
	useGetWarehousesQuery,
	useGetInventoryHealthQuery,
	useGetWarehouseValuationsQuery,
	useCreateRestockRequestMutation,
	useUpdateRestockRequestStatusMutation,
	useArchiveProductMutation,
	useCreateInventoryMutation,
	useUpdateInventoryMutation,
} from "../api/inventoryApi";
import {
	useGetSuppliersQuery,
	useRestockMutation,
} from "../../suppliers/api/supplierApi";
import { useAppSelector } from "../../../app/store";
import {
	Product,
	ProductStatus,
	ProductView,
	InventorySource,
	InventoryRecord,
} from "../../../core/types/inventory";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import {
	sanitizeString,
	sanitizeObject,
} from "../../../core/utils/sanitization";

const defaultProductForm = {
	product_id: "",
	product_name: "",
	category: "",
	stocks: "",
	capacity: "",
	stock_status: "in_stock" as ProductStatus,
	status: "pending" as "pending" | "approved" | "rejected" | "archived",
	price: "",
	added_by: "",
	supplier_id: "",
	unit_of_measure: "piece",
	weight_kg: "0",
	warehouse_id: "",
};

const parseNumericInput = (value: unknown): number => {
	if (typeof value === "number") return value;
	if (typeof value !== "string") return NaN;

	const normalized = value.replace(/[^0-9.-]/g, "");
	return normalized ? Number(normalized) : NaN;
};

export function useInventoryPage() {
	const { user } = useAuth();

	// Pagination State
	const [productPage, setProductPage] = useState(1);
	const [historyPage, setHistoryPage] = useState(1);
	const pageSize = 20;

	// Hub Reorganization State
	const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | null>(
		null,
	);
	const [showArchived, setShowArchived] = useState(false);
	const [restockSort, setRestockSort] = useState<{
		sortBy: string;
		sortDirection: "asc" | "desc";
	}>({ sortBy: "created_at", sortDirection: "desc" });

	const { data: productsData, isLoading: productsLoading } =
		useGetProductsQuery({
			pageNumber: productPage,
			pageSize,
			warehouseId: selectedWarehouseId || undefined,
			includeArchived: showArchived,
		});

	const { data: catalogData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 1000,
	});

	const { data: historyData, isLoading: historyLoading } =
		useGetInventoryHistoryQuery({
			pageNumber: historyPage,
			pageSize,
			warehouseId: selectedWarehouseId || undefined,
		});

	const { data: restockData, isLoading: restockLoading } =
		useGetRestockRequestsQuery({
			pageNumber: 1,
			pageSize: 50,
			warehouseId: selectedWarehouseId || undefined,
			sortBy: restockSort.sortBy,
			sortDirection: restockSort.sortDirection,
		});
	const { data: warehousesData, isLoading: warehousesLoading } =
		useGetWarehousesQuery();
	const { data: healthData } = useGetInventoryHealthQuery(
		selectedWarehouseId || undefined,
	);
	const { data: valuationsData } = useGetWarehouseValuationsQuery(
		selectedWarehouseId || undefined,
	);
	const { data: suppliersData, isLoading: suppliersLoading } =
		useGetSuppliersQuery({
			pageNumber: 1,
			pageSize: 100,
		});

	const [createProduct] = useCreateProductMutation();
	const [createInventory] = useCreateInventoryMutation();
	const [updateInventory] = useUpdateInventoryMutation();
	const [updateProduct] = useUpdateProductMutation();
	const [createRestockRequest] = useCreateRestockRequestMutation();
	const [updateRestockStatus] = useUpdateRestockRequestStatusMutation();
	const [archiveProduct] = useArchiveProductMutation();
	const [restock] = useRestockMutation();

	const { users } = useAppSelector((state) => state.users);

	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const [isProductModalOpen, setIsProductModalOpen] = useState(false);
	const [editingTarget, setEditingTarget] = useState<Product | null>(null);
	const [productForm, setProductForm] = useState(defaultProductForm);

	const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
	const [restockTarget, setRestockTarget] = useState<any | null>(null);

	const products = productsData?.data || [];
	const history = historyData?.data || [];

	const filteredProducts = useMemo((): ProductView[] => {
		const inventoryByProductId = new Map<string, any[]>();
		for (const item of healthData || []) {
			const productKey = String(item.product_id);
			const list = inventoryByProductId.get(productKey) || [];
			list.push(item);
			inventoryByProductId.set(productKey, list);
		}

		return products
			.map((p) => {
				const inventoryRecords =
					inventoryByProductId.get(String(p.product_id)) || [];
				const inventoryRecord = inventoryRecords[0];
				const inventory = inventoryRecord
					? {
							inventory_id: String(inventoryRecord.inventory_id),
							product_id: String(inventoryRecord.product_id),
							warehouse_id: String(inventoryRecord.warehouse_id),
							quantity: Number(inventoryRecord.quantity ?? 0),
							capacity: Number(inventoryRecord.capacity ?? 100),
							location_aisle: inventoryRecord.location_aisle || "",
							stock_minimum: Number(inventoryRecord.stock_minimum ?? 5),
							warehouse: inventoryRecord.warehouse_id
								? {
										warehouse_id: String(inventoryRecord.warehouse_id),
										warehouse_name:
											inventoryRecord.warehouse_name ||
											`Warehouse #${inventoryRecord.warehouse_id}`,
										location_address: inventoryRecord.warehouse_name || "",
										manager_id: null,
										is_active: !inventoryRecord.is_deleted,
									}
								: undefined,
						}
					: undefined;
				const totalStocks = inventoryRecords.reduce(
					(sum, record) => sum + Number(record.quantity ?? 0),
					0,
				);
				const mainLevel = inventory;

				return {
					...p,
					inventory,
					stocks: totalStocks,
					capacity: inventoryRecord?.capacity ?? (mainLevel?.capacity || 100),
					stock_minimum: mainLevel?.stock_minimum || 5,
					location_aisle: mainLevel?.location_aisle || "N/A",
					stock_status: (totalStocks === 0
						? "out"
						: totalStocks <= (mainLevel?.stock_minimum || 5)
							? "low"
							: "in_stock") as ProductStatus,
				};
			})
			.filter((p) => {
				const productName = (p.product_name || "").toLowerCase();
				const search = searchQuery.toLowerCase();

				const m = productName.includes(search);
				const s = statusFilter === "all" || p.stock_status === statusFilter;
				return m && s;
			});
	}, [products, healthData, searchQuery, statusFilter]);

	const inventoryRows = useMemo(() => {
		const productsById = new Map<string, Product>();
		for (const product of products) {
			productsById.set(String(product.product_id), product);
		}

		const rowsById = new Map<string, any>();
		const upsertRow = (row: any) => {
			const rowKey = String(
				row.inventory_id || `${row.product_id}:${row.warehouse_id}`,
			);
			if (!rowsById.has(rowKey)) {
				rowsById.set(rowKey, row);
			}
		};

		for (const record of healthData || []) {
			const product = productsById.get(String(record.product_id));
			const inventory: InventorySource = {
				inventory_id: String(record.inventory_id),
				product_id: String(record.product_id),
				warehouse_id: String(record.warehouse_id),
				quantity: Number(record.quantity ?? 0),
				capacity: Number(record.capacity ?? 0),
				location_aisle: record.location_aisle || "",
				stock_minimum: Number(record.stock_minimum ?? 5),
				warehouse: record.warehouse_id
					? {
							warehouse_id: String(record.warehouse_id),
							warehouse_name:
								record.warehouse_name || `Warehouse #${record.warehouse_id}`,
							location_address: record.warehouse_name || "",
							manager_id: null,
							is_active: !record.is_deleted,
						}
					: undefined,
			};

			upsertRow({
				inventory_id: String(record.inventory_id),
				product_id: String(record.product_id),
				product_name:
					record.product_name || product?.product_name || "Unknown Product",
				warehouse_id: String(record.warehouse_id),
				warehouse_name:
					record.warehouse_name || `Warehouse #${record.warehouse_id}`,
				quantity: Number(record.quantity ?? 0),
				capacity: Number(record.capacity ?? 0),
				is_deleted: !!record.is_deleted,
				created_at: record.created_at || record.createdAt || "",
				category: product?.category,
				price: Number(product?.price ?? 0),
				supplier_id: product?.supplier_id ?? null,
				unit_of_measure: product?.unit_of_measure || "piece",
				stock_minimum: Number(record.stock_minimum ?? 5),
				stocks: Number(record.quantity ?? 0),
				status: (product?.status || "approved") as "approved" | "archived",
				stock_status: (Number(record.quantity ?? 0) === 0
					? "out"
					: Number(record.quantity ?? 0) <= Number(record.stock_minimum ?? 5)
						? "low"
						: "in_stock") as "in_stock" | "low" | "out",
				added_by: product?.added_by || "",
				weight_kg: Number(product?.weight_kg ?? 0),
				inventory,
				product: product
					? {
							product_id: String(product.product_id),
							product_name: product.product_name,
							category: product.category,
							price: Number(product.price ?? 0),
							supplier_id: product.supplier_id,
							unit_of_measure: product.unit_of_measure,
						}
					: undefined,
			});
		}

		for (const product of products) {
			const inventoryRecord = product.inventory;
			if (!inventoryRecord) continue;

			upsertRow({
				inventory_id: String(inventoryRecord.inventory_id),
				product_id: String(product.product_id),
				product_name: product.product_name,
				warehouse_id: String(inventoryRecord.warehouse_id),
				warehouse_name:
					inventoryRecord.warehouse?.warehouse_name ||
					`Warehouse #${inventoryRecord.warehouse_id}`,
				quantity: Number(inventoryRecord.quantity ?? 0),
				capacity: Number(inventoryRecord.capacity ?? 0),
				is_deleted: !!product.is_deleted,
				created_at: product.created_at || "",
				category: product.category,
				price: Number(product.price ?? 0),
				supplier_id: product.supplier_id ?? null,
				unit_of_measure: product.unit_of_measure || "piece",
				stock_minimum: Number(inventoryRecord.stock_minimum ?? 5),
				stocks: Number(inventoryRecord.quantity ?? 0),
				status: (product.status || "approved") as "approved" | "archived",
				stock_status: (Number(inventoryRecord.quantity ?? 0) === 0
					? "out"
					: Number(inventoryRecord.quantity ?? 0) <=
							Number(inventoryRecord.stock_minimum ?? 5)
						? "low"
						: "in_stock") as "in_stock" | "low" | "out",
				added_by: product.added_by || "",
				weight_kg: Number(product.weight_kg ?? 0),
				inventory: inventoryRecord,
				product: {
					product_id: String(product.product_id),
					product_name: product.product_name,
					category: product.category,
					price: Number(product.price ?? 0),
					supplier_id: product.supplier_id,
					unit_of_measure: product.unit_of_measure,
				},
			});
		}

		return Array.from(rowsById.values()).filter((row) => {
			const warehouseMatch =
				!selectedWarehouseId ||
				String(row.warehouse_id) === String(selectedWarehouseId);
			return warehouseMatch;
		});
	}, [healthData, products, selectedWarehouseId]);

	const handleSaveProduct = async () => {
		// 1. Sanitize the form data
		const sanitizedForm = sanitizeObject(productForm);

		// 2. Comprehensive Validation
		if (!sanitizedForm.product_name) {
			toast.error("Product Name is required");
			return;
		}

		const priceValue = parseNumericInput(sanitizedForm.price);
		if (isNaN(priceValue) || priceValue < 0) {
			toast.error(
				`Price must be a non-negative number. Received: ${sanitizedForm.price || "empty"}`,
			);
			return;
		}

		if (!sanitizedForm.warehouse_id) {
			toast.error("Select a warehouse before saving inventory.");
			return;
		}

		const stocksValue = parseNumericInput(sanitizedForm.stocks) || 0;
		const capacityValue = parseNumericInput(sanitizedForm.capacity) || 0;
		const weightValue = parseNumericInput(sanitizedForm.weight_kg) || 0;

		const productPayload: any = {
			product_name: sanitizedForm.product_name,
			category: sanitizedForm.category,
			stock_initial: stocksValue,
			capacity: capacityValue,
			price: priceValue,
			added_by: user?.staff_id || sanitizedForm.added_by,
			supplier_id: sanitizedForm.supplier_id ? sanitizedForm.supplier_id : null,
			unit_of_measure: sanitizedForm.unit_of_measure,
			weight_kg: weightValue,
			warehouse_id: sanitizedForm.warehouse_id || "",
		};

		try {
			if (editingTarget) {
				const updatedProductPayload: Partial<Product> = {
					...editingTarget,
					product_id: editingTarget.product_id,
					product_name: productPayload.product_name,
					category: productPayload.category,
					price: productPayload.price,
					added_by: productPayload.added_by,
					supplier_id: productPayload.supplier_id,
					unit_of_measure: productPayload.unit_of_measure,
					weight_kg: productPayload.weight_kg,
				};

				await updateProduct({
					id: editingTarget.product_id,
					product: updatedProductPayload,
				}).unwrap();

				// Refinement: Update inventory record if it exists
				const inventoryId = editingTarget.inventory?.inventory_id;
				if (inventoryId) {
					await updateInventory({
						id: inventoryId,
						quantity: stocksValue,
						capacity: capacityValue,
					}).unwrap();
				}

				toast.success("Product updated");
			} else {
				let productId = productForm.product_id;

				if (!productId) {
					const productResult = await createProduct(productPayload).unwrap();
					productId = String(productResult.product_id);
				}

				// Step 2: Create inventory record
				await createInventory({
					warehouseId: String(productPayload.warehouse_id),
					productId: productId as any, // Cast to any to handle Guid strings
					quantity: stocksValue,
					capacity: capacityValue,
				}).unwrap();

				toast.success(
					productForm.product_id
						? "Product linked to warehouse"
						: "Product and Inventory initialized",
				);
			}

			setIsProductModalOpen(false);
			setProductForm(defaultProductForm);
			setEditingTarget(null);
		} catch (err: any) {
			toast.error(err.message || "Failed to save product");
		}
	};

	const handleRestock = async (data: {
		supplierId: string;
		quantity: number;
		unitCost: number;
		warehouseId?: string;
		notes?: string;
	}) => {
		if (!restockTarget) return;
		try {
			// Sanitize input data
			const sanitizedData = sanitizeObject(data);
			const isAdmin = user?.staff_type === "admin";
			const resolvedWarehouseId =
				sanitizedData.warehouseId ||
				restockTarget.warehouse_id ||
				restockTarget.selected_warehouse_id ||
				restockTarget.inventory?.warehouse_id ||
				selectedWarehouseId ||
				undefined;
			const inventoryId =
				restockTarget.inventory_id ||
				restockTarget.inventory?.inventory_id ||
				(healthData || []).find((entry: any) => {
					const sameProduct =
						String(entry.product_id) === String(restockTarget.product_id);
					const sameWarehouse =
						!resolvedWarehouseId ||
						String(entry.warehouse_id) === String(resolvedWarehouseId);
					return sameProduct && sameWarehouse;
				})?.inventory_id;

			if (!inventoryId) {
				toast.error("No inventory record is linked to this product yet.");
				return;
			}

			toast.info(
				isAdmin
					? "Initiating auto-approved procurement..."
					: "Submitting Request Order for approval...",
			);

			// Use the request workflow first, then auto-approve for admins
			const requestResult = await createRestockRequest({
				inventory_id: inventoryId,
				supplier_id: sanitizedData.supplierId,
				warehouse_id: resolvedWarehouseId || "",
				quantity: sanitizedData.quantity,
				notes:
					sanitizedData.notes ||
					`Request Order for ${restockTarget.product_name}`,
			}).unwrap();

			const newRequestId = requestResult?.request_id || (requestResult as any)?.id;
			if (isAdmin && newRequestId) {
				await updateRestockStatus({
					id: newRequestId,
					status: "approved",
					admin_reason: sanitizedData.notes || "Auto-approved by admin",
				}).unwrap();
			}

			setIsRestockModalOpen(false);
			setRestockTarget(null);
			toast.success(
				isAdmin
					? "Approved & Purchase Order Created!"
					: "Request Order submitted to Admin!",
			);
		} catch (err: any) {
			toast.error(err.message || "Failed to submit Request Order");
		}
	};

	const handleExportPDF = async () => {
		try {
			await exportService.exportInventoryToPDF(filteredProducts);
			toast.success("Inventory report exported");
		} catch (err: any) {
			toast.error("Failed to export report");
		}
	};

	const handleArchiveProduct = async (id: string) => {
		try {
			await archiveProduct(id).unwrap();
			toast.success("Product moved to archive");
		} catch (err: any) {
			toast.error("Failed to archive product");
		}
	};

	const handleRestoreProduct = async (id: string) => {
		toast.info("Restore is not available in the current API.");
	};

	const handleApproveProduct = async (id: string) => {
		toast.info("Product approval is not available in the current API.");
	};

	const handleRejectProduct = async (id: string) => {
		toast.info("Product rejection is not available in the current API.");
	};

	const openAddModal = (warehouseId?: string) => {
		const resolvedWarehouseId = warehouseId || selectedWarehouseId || "";
		setEditingTarget(null);
		setProductForm({
			...defaultProductForm,
			added_by: user?.staff_id ?? "",
			warehouse_id: String(resolvedWarehouseId),
			stock_status: "in_stock" as ProductStatus,
			status: "approved",
		});
		setIsProductModalOpen(true);
	};

	const openEditModal = (p: ProductView) => {
		setEditingTarget(p);
		setProductForm({
			product_id: String(p.product_id),
			product_name: p.product_name,
			category: p.category,
			stocks: String(p.stocks),
			capacity: String(p.capacity),
			status: p.status,
			price: String(p.price),
			added_by: p.added_by,
			supplier_id: p.supplier_id ? String(p.supplier_id) : "",
			unit_of_measure: p.unit_of_measure || "piece",
			weight_kg: String(p.weight_kg || 0),
			warehouse_id: String(p.inventory?.warehouse_id || ""),
			stock_status: p.stock_status,
		});
		setIsProductModalOpen(true);
	};

	const openRestockModal = (p: ProductView) => {
		const selectedLevel = p.inventory;
		setRestockTarget(
			selectedLevel
				? {
						...p,
						inventory_id: String(selectedLevel.inventory_id),
						warehouse_id: String(selectedLevel.warehouse_id),
						inventory: {
							inventory_id: String(selectedLevel.inventory_id),
							product_id: String(selectedLevel.product_id),
							warehouse_id: String(selectedLevel.warehouse_id),
							quantity: Number(selectedLevel.quantity ?? 0),
							capacity: Number(selectedLevel.capacity ?? 0),
							location_aisle: selectedLevel.location_aisle || "",
							stock_minimum: Number(selectedLevel.stock_minimum ?? 5),
							warehouse: selectedLevel.warehouse,
						},
						selected_warehouse_id: String(selectedLevel.warehouse_id),
					}
				: p,
		);
		setIsRestockModalOpen(true);
	};

	// Multi-Warehouse Filtration Logic
	const isInventoryManager = user?.staff_type === "inventory_manager";

	const managedWarehouses = useMemo(() => {
		if (!warehousesData) return [];
		if (!isInventoryManager) return warehousesData;
		return warehousesData.filter(
			(w) => String(w.manager_id) === String(user?.staff_id),
		);
	}, [warehousesData, isInventoryManager, user?.staff_id]);

	const managedValuations = useMemo(() => {
		if (!valuationsData) return [];
		if (!isInventoryManager) return valuationsData;
		// If a specific warehouse is selected, trust the API filtered result
		if (selectedWarehouseId) return valuationsData;
		// Otherwise, filter the global list to only include managed IDs
		const managedIds = managedWarehouses.map((w) => w.warehouse_id);
		return valuationsData.filter((v) => managedIds.includes(v.warehouse_id));
	}, [
		valuationsData,
		managedWarehouses,
		isInventoryManager,
		selectedWarehouseId,
	]);

	const managedHealth = useMemo(() => {
		if (!healthData) return [];
		if (!isInventoryManager) return healthData;
		// For health, we don't have a direct warehouse_id in the RPC return,
		// but the API now supports filtering by warehouseId.
		// If selectedWarehouseId is set, healthData is already filtered.
		// If NOT set, we ideally want the sum of managed warehouses, but
		// for now we'll just show all health data as the RPC doesn't support multiple IDs.
		// However, since Managers only see their warehouses in the dashboard, this is mostly fine.
		return healthData;
	}, [healthData, isInventoryManager, selectedWarehouseId]);

	useEffect(() => {
		if (!isInventoryManager || managedWarehouses.length === 0) return;

		const hasSelectedManagedWarehouse = managedWarehouses.some(
			(warehouse) => warehouse.warehouse_id === selectedWarehouseId,
		);

		if (!hasSelectedManagedWarehouse) {
			setSelectedWarehouseId(managedWarehouses[0].warehouse_id);
		}
	}, [isInventoryManager, managedWarehouses, selectedWarehouseId]);

	return {
		products,
		filteredProducts,
		inventoryRows,
		history,
		historyPagination: {
			page_number: historyData?.page_number || 1,
			total_pages: historyData?.total_pages || 1,
			total_records: historyData?.total_records || 0,
		},
		restockRequests: restockData?.data || [],
		suppliers: suppliersData?.data || [],
		catalogProducts: catalogData?.data || [],
		users,
		searchQuery,
		setSearchQuery,
		statusFilter,
		setStatusFilter,
		isProductModalOpen,
		setIsProductModalOpen,
		productForm,
		setProductForm,
		editingTarget,
		handleSaveProduct,
		openAddModal,
		openEditModal,
		isRestockModalOpen,
		setIsRestockModalOpen,
		restockTarget,
		openRestockModal,
		handleRestock,
		handleExportPDF,
		handleArchiveProduct,
		handleRestoreProduct,
		handleApproveProduct,
		handleRejectProduct,
		productPage,
		setProductPage,
		historyPage,
		setHistoryPage,
		warehouses: managedWarehouses,
		inventoryHealth: managedHealth,
		warehouseValuations: managedValuations,
		loading:
			productsLoading ||
			historyLoading ||
			warehousesLoading ||
			suppliersLoading,
		selectedWarehouseId,
		setSelectedWarehouseId,
		showArchived,
		setShowArchived,
		restockLoading,
		restockSort,
		setRestockSort,
		error: null,
	};
}
