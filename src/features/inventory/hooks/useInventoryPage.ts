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
	useRequestStockVerificationMutation,
	useUpdateWarehouseMutation,
	useCreateWarehouseMutation,
} from "../api/inventoryApi";
import { useGetDashboardStatsQuery } from "../../dashboard/api/dashboardApi";
import { useGetSystemSettingsQuery } from "../../settings/api/settingsApi";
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
	normalizeCategory,
} from "../../../core/utils/sanitization";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import { useConfirm } from "../../../app/hooks/useConfirm";

const defaultProductForm = {
	product_id: "",
	product_name: "",
	category: "",
	price: "",
	cost_price: "",
	description: "",
	unit_of_measure: "",
	pieces_per_unit: "1",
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
	const [productPageSize, setProductPageSize] = useState(20);
	const [historyPage, setHistoryPage] = useState(1);
	const [historyPageSize, setHistoryPageSize] = useState(20);
	const [healthPage, setHealthPage] = useState(1);
	const [healthPageSize, setHealthPageSize] = useState(20);

	// Hub Reorganization State
	const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | null>(
		null,
	);
	const [showArchived, setShowArchived] = useState(false);
	const [restockSort, setRestockSort] = useState<{
		sortBy: string;
		sortDirection: "asc" | "desc";
	}>({ sortBy: "created_at", sortDirection: "desc" });

	// Search and Filtering State
	const [inventorySearchQuery, setInventorySearchQuery] = useState("");
	const [warehouseSearchQuery, setWarehouseSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const [startDate, setStartDate] = useState("");
	const [endDate, setEndDate] = useState("");

	// Modal State
	const [isProductModalOpen, setIsProductModalOpen] = useState(false);
	const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);

	// Form and Target State
	const [productForm, setProductForm] = useState(defaultProductForm);
	const [editingTarget, setEditingTarget] = useState<ProductView | null>(null);
	const [restockTarget, setRestockTarget] = useState<ProductView | null>(null);
	const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
	const [inventoryForm, setInventoryForm] = useState({
		productId: "",
		quantity: 0,
		capacity: 100,
		warehouseId: "",
	});

	// Mutations
	const [createProduct] = useCreateProductMutation();
	const [updateProduct] = useUpdateProductMutation();
	const [createRestockRequest] = useCreateRestockRequestMutation();
	const [updateRestockStatus] = useUpdateRestockRequestStatusMutation();
	const [archiveProduct] = useArchiveProductMutation();
	const [createInventory] = useCreateInventoryMutation();
	const [updateWarehouse] = useUpdateWarehouseMutation();
	const [createWarehouse] = useCreateWarehouseMutation();
	const [requestVerification] = useRequestStockVerificationMutation();
	const confirm = useConfirm();
	const {
		isSignerModalOpen,
		setIsSignerModalOpen,
		startExport,
		confirmSigner,
	} = useExportWithSigner();

	const warehouseQueryId = useMemo(() => {
		if (
			!selectedWarehouseId ||
			selectedWarehouseId === "00000000-0000-0000-0000-000000000000"
		) {
			return undefined;
		}
		return selectedWarehouseId;
	}, [selectedWarehouseId]);

	const { data: productsData, isLoading: productsLoading } =
		useGetProductsQuery({
			pageNumber: productPage,
			pageSize: productPageSize,
			warehouseId: warehouseQueryId,
			includeArchived: showArchived,
			startDate: startDate || undefined,
			endDate: endDate || undefined,
			searchTerm: inventorySearchQuery,
		} as any);

	const { data: catalogData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 1000,
	} as any);

	const { data: historyData, isLoading: historyLoading } =
		useGetInventoryHistoryQuery({
			pageNumber: historyPage,
			pageSize: historyPageSize,
			warehouseId: warehouseQueryId,
			startDate: startDate || undefined,
			endDate: endDate || undefined,
			searchTerm: inventorySearchQuery,
		} as any);

	const { data: restockData, isLoading: restockLoading } =
		useGetRestockRequestsQuery({
			pageNumber: 1,
			pageSize: 50,
			warehouseId: warehouseQueryId,
			sortBy: restockSort.sortBy,
			sortOrder: restockSort.sortDirection,
			startDate: startDate || undefined,
			endDate: endDate || undefined,
			searchTerm: inventorySearchQuery,
		} as any);
	const { data: warehousesData, isLoading: warehousesLoading } =
		useGetWarehousesQuery();
	const { data: healthData } = useGetInventoryHealthQuery({
		warehouseId: warehouseQueryId || undefined,
		pageNumber: healthPage,
		pageSize: healthPageSize,
		searchTerm: inventorySearchQuery,
	});
	const { data: globalHealthData } = useGetInventoryHealthQuery({
		pageSize: 1000,
	});
	const { data: valuationsData } = useGetWarehouseValuationsQuery(
		warehouseQueryId || undefined,
	);
	const { data: suppliersData, isLoading: suppliersLoading } =
		useGetSuppliersQuery({
			pageNumber: 1,
			pageSize: 100,
		});
	const { data: dashboardStats } = useGetDashboardStatsQuery();
	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";
	const providesManagement = isAdmin || isInventoryManager;

	const { data: settings = [] } = useGetSystemSettingsQuery();
	const lowStockThreshold = settings.find(s => s.setting_key === "low_stock_threshold")?.setting_value ?? 10;
	// Threshold logic: If it's a small number like 10, treat it as a percentage (0.10) if comparing to capacity, 
	// OR as an absolute value if capacity is not used. 
	// The user said "10", and the previous code used 15% (0.15).
	// I'll use it as a percentage if it's treated as a threshold for capacity.
	const stockThresholdPercent = lowStockThreshold > 1 ? lowStockThreshold / 100 : lowStockThreshold;

	const managedWarehouses = useMemo(() => {
		if (!warehousesData) return [];
		if (isAdmin) return warehousesData;
		if (!isInventoryManager) return warehousesData;
		return warehousesData.filter(
			(w: any) => String(w.manager_id) === String(user?.staff_id),
		);
	}, [warehousesData, isAdmin, isInventoryManager, user?.staff_id]);

	const managedWarehouseIds = useMemo(
		() => managedWarehouses.map((w: any) => w.warehouse_id),
		[managedWarehouses],
	);

	const rawProducts = productsData?.data || [];
	const rawHealth = healthData?.data || [];

	const products = useMemo(() => {
		if (!isInventoryManager || selectedWarehouseId) return rawProducts;
		// If manager and no specific warehouse selected, show all products from managed warehouses
		return rawProducts.filter(
			(p) =>
				!p.inventory ||
				managedWarehouseIds.includes(String(p.inventory.warehouse_id)),
		);
	}, [
		rawProducts,
		isInventoryManager,
		selectedWarehouseId,
		managedWarehouseIds,
	]);

	const history = historyData?.data || [];

	const filteredProducts = useMemo((): ProductView[] => {
		return products
			.filter((product) => {
				const matchesWarehouse =
					!selectedWarehouseId ||
					selectedWarehouseId === "00000000-0000-0000-0000-000000000000" ||
					String(product.inventory?.warehouse_id) ===
						String(selectedWarehouseId);
				const matchesStatus =
					statusFilter === "all" || product.status === statusFilter;

				return matchesWarehouse && matchesStatus;
			})
			.map((product) => {
				const stocks = Number(product.inventory?.quantity ?? 0);
				const capacity = Number(product.inventory?.capacity ?? 1000);
				const minimum = Number(product.inventory?.stock_minimum ?? (capacity * stockThresholdPercent));
				let stockStatus: ProductStatus = "in_stock";
				if (stocks === 0) stockStatus = "out";
				else if (stocks <= minimum) stockStatus = "low";

				return {
					...product,
					stocks,
					capacity: Number(product.inventory?.capacity ?? 1000),
					stock_minimum: minimum,
					location_aisle: product.inventory?.location_aisle ?? "N/A",
					stock_status: stockStatus,
				};
			});
	}, [products, inventorySearchQuery, selectedWarehouseId, statusFilter]);

	const inventoryRows = useMemo(() => {
		const productsById = new Map<string, Product>();
		const catalogProducts = catalogData?.data || [];
		for (const product of catalogProducts) {
			productsById.set(String(product.product_id), product);
		}

		const rowsById = new Map<string, any>();
		const upsertRow = (row: any) => {
			const rowKey =
				row.inventory_id &&
				row.inventory_id !== "00000000-0000-0000-0000-000000000000"
					? String(row.inventory_id)
					: `${row.product_id}:${row.warehouse_id}`;
			if (!rowsById.has(rowKey)) {
				rowsById.set(rowKey, row);
			}
		};

		for (const record of rawHealth as any[]) {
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
					: Number(record.quantity ?? 0) <= (Number(record.stock_minimum) || (Number(record.capacity || 100) * stockThresholdPercent))
						? "low"
						: "in_stock") as "in_stock" | "low" | "out",
				added_by: product?.added_by || "",
				pieces_per_unit: Number(product?.pieces_per_unit ?? 1),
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
						  (Number(inventoryRecord.stock_minimum) || (Number(inventoryRecord.capacity || 100) * stockThresholdPercent))
						? "low"
						: "in_stock") as "in_stock" | "low" | "out",
				added_by: product.added_by || "",
				pieces_per_unit: Number(product.pieces_per_unit ?? 1),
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
			if (
				selectedWarehouseId &&
				selectedWarehouseId !== "00000000-0000-0000-0000-000000000000"
			) {
				return String(row.warehouse_id) === String(selectedWarehouseId);
			}
			if (isInventoryManager && !isAdmin) {
				return managedWarehouseIds.includes(String(row.warehouse_id));
			}
			return true;
		});
	}, [
		healthData,
		products,
		catalogData,
		selectedWarehouseId,
		isInventoryManager,
		managedWarehouseIds,
	]);

	const filteredInventoryRows = useMemo(() => {
		return inventoryRows.filter((row) => {
			const matchesStatus =
				statusFilter === "all" || row.stock_status === statusFilter;

			// Frontend refinement for quantity and status matching if backend search didn't cover it
			const term = inventorySearchQuery.toLowerCase().trim();
			if (term) {
				const matchesTerm =
					row.product_name.toLowerCase().includes(term) ||
					String(row.quantity).includes(term) ||
					String(row.stocks).includes(term) ||
					row.stock_status.replace("_", " ").toLowerCase().includes(term) ||
					(row.stock_status === "low" && "low stock".includes(term)) ||
					(row.stock_status === "in_stock" && "in stock".includes(term)) ||
					(row.stock_status === "out" && "out of stock".includes(term));

				if (!matchesTerm) return false;
			}

			return matchesStatus;
		});
	}, [inventoryRows, statusFilter, inventorySearchQuery]);

	const existingCategories = useMemo(() => {
		const cats = products.map((p) => p.category).filter(Boolean);
		return Array.from(new Set(cats));
	}, [products]);

	const handleSaveProduct = async () => {
		// 1. Sanitize the form data
		const sanitizedForm = sanitizeObject(productForm);

		// 2. Comprehensive Validation
		if (!sanitizedForm.product_name || sanitizedForm.product_name.length < 3) {
			toast.error("Product Name must be at least 3 characters");
			return;
		}

		if (sanitizedForm.product_name.length > 200) {
			toast.error("Product Name cannot exceed 200 characters");
			return;
		}

		if (!sanitizedForm.category) {
			toast.error("Please select or enter a category");
			return;
		}

		if (!sanitizedForm.unit_of_measure) {
			toast.error("Unit of Measure is required");
			return;
		}

		const priceValue = parseNumericInput(sanitizedForm.price);
		const costPriceValue = parseNumericInput(sanitizedForm.cost_price);

		if (isNaN(priceValue) || priceValue < 0) {
			toast.error(
				`Selling Price must be a non-negative number. Received: ${sanitizedForm.price || "empty"}`,
			);
			return;
		}

		if (isNaN(costPriceValue) || costPriceValue < 0) {
			toast.error(
				`Cost Price must be a non-negative number. Received: ${sanitizedForm.cost_price || "empty"}`,
			);
			return;
		}

		const piecesPerUnit = parseNumericInput(sanitizedForm.pieces_per_unit);
		if (isNaN(piecesPerUnit) || piecesPerUnit <= 0) {
			toast.error("Pieces per unit must be greater than zero");
			return;
		}

		const productPayload = {
			product_name: sanitizedForm.product_name,
			category: normalizeCategory(sanitizedForm.category),
			price: priceValue,
			cost_price: costPriceValue,
			description: sanitizedForm.description || "",
			unit_of_measure: sanitizedForm.unit_of_measure,
			pieces_per_unit: piecesPerUnit,
		};

		try {
			if (editingTarget) {
				await updateProduct({
					id: editingTarget.product_id,
					product: productPayload,
				}).unwrap();

				toast.success("Product metadata updated");
			} else {
				await createProduct(productPayload).unwrap();
				toast.success("New product registered successfully");
			}

			setIsProductModalOpen(false);
			setProductForm(defaultProductForm);
			setEditingTarget(null);
		} catch (err: any) {
			toast.error(err.data?.message || err.message || "Failed to save product");
		}
	};

	const handleRestock = async (data: {
		supplierId: string;
		quantity: number;
		unitCost: number;
		warehouseId?: string;
		notes?: string;
		scheduledDate?: string;
		paymentMethod?: number;
	}) => {
		if (!restockTarget) return;
		try {
			// Sanitize input data
			const sanitizedData = sanitizeObject(data);
			const isAdmin = user?.staff_type === "admin";
			const resolvedWarehouseId =
				sanitizedData.warehouseId ||
				restockTarget.selected_warehouse_id ||
				restockTarget.inventory?.warehouse_id ||
				selectedWarehouseId ||
				undefined;
			const inventoryId =
				restockTarget.inventory?.inventory_id ||
				rawHealth.find((entry: any) => {
					const sameProduct =
						String(entry.product_id) === String(restockTarget.product_id);
					const sameWarehouse =
						!resolvedWarehouseId ||
						String(entry.warehouse_id) === String(resolvedWarehouseId);
					return sameProduct && sameWarehouse;
				})?.inventory_id;

			toast.info(
				isAdmin
					? "Initiating auto-approved procurement..."
					: "Submitting Request Order for approval...",
			);

			// Use the request workflow first, then auto-approve for admins
			const requestResult = await createRestockRequest({
				product_id: restockTarget.product_id,
				warehouse_id: resolvedWarehouseId || "",
				inventory_id: inventoryId || "00000000-0000-0000-0000-000000000000",
				supplier_id: sanitizedData.supplierId,
				quantity: sanitizedData.quantity,
				notes:
					sanitizedData.notes ||
					`Request Order for ${restockTarget.product_name}`,
				payment_method: sanitizedData.paymentMethod,
			}).unwrap();

			const newRequestId =
				requestResult?.request_id || (requestResult as any)?.id;
			if (isAdmin && newRequestId) {
				await updateRestockStatus({
					id: newRequestId,
					status: "approved",
					admin_notes: sanitizedData.notes || "Auto-approved by admin",
					payment_method: sanitizedData.paymentMethod,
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
			startExport(exportService.exportInventoryToPDF, filteredInventoryRows);
		} catch (err: any) {
			toast.error("Failed to export report");
		}
	};

	const handleArchiveProduct = async (id: string) => {
		const confirmed = await confirm({
			title: "Archive Product",
			message: "Are you sure you want to archive this product? This action will remove it from the active catalog.",
			type: "danger",
			confirmText: "Archive",
		});
		if (!confirmed) return;

		try {
			await archiveProduct(id).unwrap();
			toast.success("Product moved to archive");
		} catch (err: any) {
			toast.error("Failed to archive product");
		}
	};

	const handleVerifyStock = async (id: string) => {
		const confirmed = await confirm({
			title: "Request Verification",
			message: "Send a request to the warehouse manager to verify the physical stock count for this item?",
			type: "info",
			confirmText: "Send Request",
		});
		if (!confirmed) return;

		try {
			await requestVerification(id).unwrap();
			toast.success("Verification request sent to manager");
		} catch (err: any) {
			toast.error("Failed to send verification request");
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

	const openAddModal = () => {
		setEditingTarget(null);
		setProductForm(defaultProductForm);
		setIsProductModalOpen(true);
	};

	const openEditModal = (p: ProductView) => {
		setEditingTarget(p);
		setProductForm({
			product_id: String(p.product_id),
			product_name: p.product_name,
			category: p.category,
			price: String(p.price),
			cost_price: String(p.cost_price || 0),
			description: p.description || "",
			unit_of_measure: p.unit_of_measure || "",
			pieces_per_unit: String(p.pieces_per_unit ?? 1),
		});
		setIsProductModalOpen(true);
	};

	const openRestockModal = (p: ProductView) => {
		const selectedLevel = p.inventory;
		setRestockTarget(
			selectedLevel
				? {
						...p,
						selected_warehouse_id: String(selectedLevel.warehouse_id),
					}
				: p,
		);
		setIsRestockModalOpen(true);
	};

	const managedValuations = useMemo(() => {
		if (!valuationsData) return [];
		if (!isInventoryManager) return valuationsData;
		// If a specific warehouse is selected, trust the API filtered result
		if (selectedWarehouseId) return valuationsData;
		// Otherwise, filter the global list to only include managed IDs
		return valuationsData.filter((v: any) =>
			managedWarehouseIds.includes(String(v.warehouse_id)),
		);
	}, [
		valuationsData,
		managedWarehouseIds,
		isInventoryManager,
		selectedWarehouseId,
	]);

	const managedHealth = useMemo(() => {
		const rawHealth = globalHealthData?.data || [];
		if (!rawHealth.length) return [];
		if (isAdmin) return rawHealth;
		if (!isInventoryManager) return rawHealth;
		// Strictly filter health data to only include managed warehouses
		return rawHealth.filter((h: any) =>
			managedWarehouseIds.includes(String(h.warehouse_id)),
		);
	}, [globalHealthData, isInventoryManager, isAdmin, managedWarehouseIds]);

	useEffect(() => {
		if (!isInventoryManager || managedWarehouses.length === 0) return;

		const hasSelectedManagedWarehouse = managedWarehouses.some(
			(warehouse: any) => warehouse.warehouse_id === selectedWarehouseId,
		);

		if (!hasSelectedManagedWarehouse) {
			setSelectedWarehouseId(managedWarehouses[0].warehouse_id);
		}
	}, [
		isInventoryManager,
		managedWarehouses,
		selectedWarehouseId,
		setSelectedWarehouseId,
	]);

	const openAddInventoryModal = (warehouseId: string) => {
		setInventoryForm({
			productId: "",
			quantity: 0,
			capacity: 100,
			warehouseId: warehouseId,
		});
		setIsInventoryModalOpen(true);
	};

	const handleSaveInventory = async () => {
		try {
			if (!inventoryForm.productId) {
				toast.error("Please select a product");
				return;
			}
			if (inventoryForm.quantity < 0) {
				toast.error("Quantity cannot be negative");
				return;
			}
			if (inventoryForm.capacity <= 0) {
				toast.error("Capacity must be greater than zero");
				return;
			}
			if (inventoryForm.quantity > inventoryForm.capacity) {
				toast.error("Initial quantity cannot exceed warehouse capacity");
				return;
			}

			await createInventory({
				warehouseId: inventoryForm.warehouseId,
				productId: inventoryForm.productId,
				quantity: inventoryForm.quantity,
				capacity: inventoryForm.capacity,
			}).unwrap();

			toast.success("Inventory initialized successfully");
			setIsInventoryModalOpen(false);
		} catch (err: any) {
			toast.error(err?.data?.message || "Failed to initialize inventory");
		}
	};

	return {
		products,
		filteredProducts,
		inventoryRows,
		filteredInventoryRows,
		history,
		historyPagination: {
			page_number: historyData?.page_number || historyPage,
			total_pages: historyData?.total_pages || 1,
			total_records: historyData?.total_records || 0,
			page_size: historyData?.page_size || historyPageSize,
		},
		productPagination: {
			page_number: productsData?.page_number || productPage,
			total_pages: productsData?.total_pages || 1,
			total_records: productsData?.total_records || 0,
			page_size: productsData?.page_size || productPageSize,
		},
		healthPagination: {
			page_number: healthData?.page_number || healthPage,
			total_pages: healthData?.total_pages || 1,
			total_records: healthData?.total_records || 0,
			page_size: healthData?.page_size || healthPageSize,
		},
		restockRequests: restockData?.data || [],
		suppliers: suppliersData?.data || [],
		catalogProducts: catalogData?.data || [],
		inventorySearchQuery,
		setInventorySearchQuery,
		warehouseSearchQuery,
		setWarehouseSearchQuery,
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
		handleVerifyStock,
		updateWarehouse,
		createWarehouse,
		updateRestockStatus,
		productPage,
		setProductPage,
		productPageSize,
		setProductPageSize,
		historyPage,
		setHistoryPage,
		historyPageSize,
		setHistoryPageSize,
		healthPage,
		setHealthPage,
		healthPageSize,
		setHealthPageSize,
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
		startDate,
		setStartDate,
		endDate,
		setEndDate,
		restockSort,
		setRestockSort,
		isInventoryModalOpen,
		setIsInventoryModalOpen,
		inventoryForm,
		setInventoryForm,
		openAddInventoryModal,
		handleSaveInventory,
		isSignerModalOpen,
		setIsSignerModalOpen,
		confirmSigner,
		existingCategories,
		dashboardStats,
		stockThresholdPercent,
		error: null,
	};
}
