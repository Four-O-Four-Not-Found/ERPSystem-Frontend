import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import {
	faBox,
	faShoppingBag,
	faChartLine,
	faWarehouse,
	faPenToSquare,
	faRotateLeft,
	faTrashCan,
	faScaleBalanced,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { Warehouse } from "../../../core/types/inventory";
import { useAuth } from "../../../app/auth";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { AuditLog } from "../../audit/api/auditApi";
import {
	useUpdateRestockRequestStatusMutation,
	useUpdatePurchaseOrderStatusMutation,
	useCreateWarehouseMutation,
	useUpdateWarehouseMutation,
	useUpdateProductMutation,
	useBulkUploadProductsMutation,
	useRequestStockVerificationMutation,
} from "../api/inventoryApi";
import { useGetStaffQuery } from "../../users/api/staffApi";
import { useGetAllDeliveriesQuery } from "../../delivery/api/deliveryApi";
import { toast } from "sonner";

// Decoupled Components
import InventoryOverview from "../components/InventoryOverview";
import WarehouseManager from "../components/WarehouseManager";
import ProductManager from "../components/ProductManager";
import InventoryModals from "../components/InventoryModals";
import ExportSignerModal from "../../../core/components/ExportSignerModal";
import ReconciliationManager from "../components/ReconciliationManager";

export default function GlobalInventoryHub() {
	const { user } = useAuth();
	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";
	const [searchParams] = useSearchParams();

	const {
		inventoryRows,
		filteredInventoryRows,
		inventorySearchQuery,
		setInventorySearchQuery,
		warehouseSearchQuery,
		setWarehouseSearchQuery,
		statusFilter,
		setStatusFilter,
		handleExportPDF,
		warehouses,
		inventoryHealth,
		loading,
		productForm,
		setProductForm,
		isProductModalOpen,
		setIsProductModalOpen,
		openAddModal,
		openEditModal,
		openRestockModal,
		handleSaveProduct,
		isRestockModalOpen,
		setIsRestockModalOpen,
		restockTarget,
		handleRestock,
		handleArchiveProduct,
		handleRestoreProduct,
		handleApproveProduct,
		handleRejectProduct,
		handleVerifyStock,
		suppliers,
		warehouseValuations,
		selectedWarehouseId,
		setSelectedWarehouseId,
		showArchived,
		setShowArchived,
		restockLoading,
		history: transactions,
		historyPagination,
		productPagination,
		healthPagination,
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
		restockRequests,
		editingTarget,
		catalogProducts,
		restockSort,
		setRestockSort,
		startDate,
		setStartDate,
		endDate,
		setEndDate,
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
		updateWarehouse,
		createWarehouse,
		updateRestockStatus,
		dashboardStats,
		stockThresholdPercent,
	} = useInventoryPage();

	// Local UI State
	const [activeTab, setActiveTab] = useState("overview");
	const [selectedProduct, setSelectedProduct] = useState<any>(null);
	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);
	const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
	const [isProductImportOpen, setIsProductImportOpen] = useState(false);
	const [warehouseForm, setWarehouseForm] = useState<Partial<Warehouse>>({
		warehouse_name: "",
		location_address: "",
		manager_id: null,
		is_active: true,
	});
	const getRestockCandidate = (product: any, inventoryRecord?: any) => ({
		...product,
		inventory_id: inventoryRecord?.inventory_id
			? String(inventoryRecord.inventory_id)
			: product.inventory_id || "",
		warehouse_id: inventoryRecord?.warehouse_id
			? String(inventoryRecord.warehouse_id)
			: product.warehouse_id || product.selected_warehouse_id || "",
		inventory: inventoryRecord
			? {
					inventory_id: String(inventoryRecord.inventory_id),
					product_id: String(inventoryRecord.product_id || product.product_id),
					warehouse_id: String(inventoryRecord.warehouse_id),
					quantity: Number(inventoryRecord.quantity ?? 0),
					capacity: Number(inventoryRecord.capacity ?? 0),
					location_aisle: inventoryRecord.location_aisle || "",
					stock_minimum: Number(inventoryRecord.stock_minimum ?? 5),
					warehouse: inventoryRecord.warehouse,
				}
			: product.inventory || undefined,
		selected_warehouse_id: inventoryRecord?.warehouse_id
			? String(inventoryRecord.warehouse_id)
			: product.selected_warehouse_id || product.inventory?.warehouse_id || "",
	});

	useEffect(() => {
		const requestedTab = searchParams.get("tab");
		const requestedSubtab = searchParams.get("subtab");

		if (requestedTab) {
			setActiveTab(requestedTab);
		}

		if (
			requestedTab === "warehouses" &&
			requestedSubtab === "request_orders" &&
			!selectedWarehouseId &&
			warehouses.length > 0
		) {
			setSelectedWarehouseId(warehouses[0].warehouse_id);
		}
	}, [searchParams, selectedWarehouseId, setSelectedWarehouseId, warehouses]);

	const { data: staffData } = useGetStaffQuery({
		pageNumber: 1,
		pageSize: 1000,
	});
	const { data: deliveriesData, isLoading: deliveriesLoading } =
		useGetAllDeliveriesQuery({
			pageNumber: 1,
			pageSize: 1000,
		});
	const staffMembers = staffData?.data || [];
	const deliveryRows = deliveriesData || [];

	// API Mutations
	const [updatePOStatus] = useUpdatePurchaseOrderStatusMutation();

	const managerOptions = (staffData?.data || [])
		.filter((staff: any) => {
			const type = (staff.staff_type || staff.role || "").toLowerCase();
			return type === "inventory_manager" || type === "inventorymanager";
		})
		.map((staff: any) => {
			const firstName = staff.firstname || staff.information?.firstname || "";
			const lastName = staff.lastname || staff.information?.lastname || "";
			const fullName = `${firstName} ${lastName}`.trim();
			const username = staff.username || staff.login_identifier || "";
			const staffId = staff.staff_id || staff.id;
			return {
				id: staffId,
				name: username
					? `${fullName} (@${username})`
					: fullName || `Manager ${staffId}`,
			};
		});

	// Handlers
	const handleSaveWarehouse = async () => {
		try {
			const warehouseName = warehouseForm.warehouse_name?.trim();
			const locationAddress = warehouseForm.location_address?.trim();

			if (!warehouseName) {
				toast.error("Warehouse name is required");
				return;
			}

			if (!locationAddress) {
				toast.error("Warehouse location is required");
				return;
			}

			// Keep manager_id as string/null as the Warehouse type expects
			// The API mutation handler in inventoryApi.ts handles the conversion to Number.
			const warehousePayload: Partial<Warehouse> = {
				...warehouseForm,
				warehouse_name: warehouseName,
				location_address: locationAddress,
				manager_id: warehouseForm.manager_id || null,
			};

			if (warehouseForm.warehouse_id) {
				await updateWarehouse({
					id: warehouseForm.warehouse_id,
					warehouse: warehousePayload,
				}).unwrap();
				toast.success("Warehouse updated");
			} else {
				await createWarehouse(warehousePayload).unwrap();
				toast.success("Warehouse initialized");
			}
			setIsWarehouseModalOpen(false);
		} catch (err: any) {
			const backendMessage =
				err?.data?.message ||
				err?.data?.Message ||
				err?.data?.error ||
				err?.error ||
				(typeof err?.data === "string" ? err.data : null) ||
				"Failed to save warehouse";
			const traceId = err?.data?.traceId || err?.data?.TraceId;
			const errorMessage = traceId
				? `${backendMessage} (Trace ID: ${traceId})`
				: backendMessage;
			console.error("Warehouse save failed", {
				status: err?.status,
				data: err?.data,
				error: err,
			});
			toast.error(errorMessage);
		}
	};

	const [bulkUpload, { isLoading: isUploadingProducts }] =
		useBulkUploadProductsMutation();

	const handleProductCsvUpload = async (file: File) => {
		try {
			const result = await bulkUpload(file).unwrap();
			toast.success(
				`Success! Processed ${result.processed_count} products across warehouses.`,
			);
			if (result.error_count > 0) {
				toast.warning(
					`${result.error_count} rows had errors. Check the console for details.`,
				);
				console.warn("Bulk Upload Errors:", result.errors);
			}
			setIsProductImportOpen(false);
		} catch (err: any) {
			toast.error(err?.data?.message || "Failed to upload CSV");
		}
	};

	const handleApproveRestock = async (
		id: string,
		paymentMethod?: number,
		scheduledDate?: string,
		adminNotes?: string,
	) => {
		try {
			await updateRestockStatus({
				id,
				status: "approved",
				admin_notes: adminNotes || "Approved by Admin",
				payment_method: paymentMethod,
				scheduled_date: scheduledDate,
			}).unwrap();
			toast.success("Request Order approved");
		} catch (err) {
			toast.error("Failed to approve Request Order");
		}
	};

	const handleRejectRestock = async (id: string, adminNotes?: string) => {
		try {
			await updateRestockStatus({
				id,
				status: "rejected",
				admin_notes: adminNotes || "Rejected by Admin",
			}).unwrap();
			toast.success("Request Order rejected");
		} catch (err) {
			toast.error("Failed to reject Request Order");
		}
	};

	const handleDeliverRestock = async (request: any) => {
		try {
			const poId = request.purchase_order_id || request.purchaseOrderId;

			if (!poId) {
				toast.error("No linked Purchase Order found to receive.");
				return;
			}

			await updatePOStatus({
				id: poId,
				status: "received",
				actual_quantity_received:
					request.requested_quantity || request.quantity,
			}).unwrap();

			toast.success("Shipment received and stock updated");
		} catch (err) {
			console.error("Failed to confirm delivery", err);
			toast.error("Failed to confirm delivery");
		}
	};

	const tabs = useMemo(
		() => [
			{
				id: "overview",
				label: "Overview",
				icon: faChartLine,
				content: (
					<InventoryOverview
						inventoryHealth={inventoryHealth}
						warehouseValuations={warehouseValuations}
						warehouses={warehouses}
						setSelectedWarehouseId={setSelectedWarehouseId}
						setActiveTab={setActiveTab}
						onOpenAddWarehouse={() => {
							setWarehouseForm({
								warehouse_name: "",
								location_address: "",
								manager_id: null,
								is_active: true,
							});
							setIsWarehouseModalOpen(true);
						}}
						isAdmin={isAdmin}
						loading={loading}
						onFilterChange={(status) => {
							setStatusFilter(status);
							setActiveTab("warehouses");
						}}
						dashboardStats={dashboardStats}
					/>
				),
			},
			{
				id: "warehouses",
				label: "Warehouses",
				icon: faWarehouse,
				content: (
					<WarehouseManager
						initialSubTab={searchParams.get("subtab") || "inventory"}
						warehouses={warehouses}
						selectedWarehouseId={selectedWarehouseId}
						setSelectedWarehouseId={setSelectedWarehouseId}
						isAdmin={isAdmin}
						isInventoryManager={isInventoryManager}
						user={user}
						onOpenAddWarehouse={() => {
							setWarehouseForm({
								warehouse_name: "",
								location_address: "",
								manager_id: null,
								is_active: true,
							});
							setIsWarehouseModalOpen(true);
						}}
						onOpenEditWarehouse={(w) => {
							setWarehouseForm(w);
							setIsWarehouseModalOpen(true);
						}}
						onExportReport={handleExportPDF}
						onImportCsv={() => setIsProductImportOpen(true)}
						inventoryRows={filteredInventoryRows}
						restockRequests={restockRequests}
						transactions={transactions}
						loading={loading}
						restockLoading={restockLoading}
						inventorySearchQuery={inventorySearchQuery}
						setInventorySearchQuery={setInventorySearchQuery}
						warehouseSearchQuery={warehouseSearchQuery}
						setWarehouseSearchQuery={setWarehouseSearchQuery}
						statusFilter={statusFilter}
						setStatusFilter={setStatusFilter}
						showArchived={showArchived}
						setShowArchived={setShowArchived}
						historyPage={historyPage}
						onHistoryPageChange={setHistoryPage}
						historyPageSize={historyPageSize}
						onHistoryPageSizeChange={setHistoryPageSize}
						historyPagination={historyPagination}
						healthPage={healthPage}
						onHealthPageChange={setHealthPage}
						healthPageSize={healthPageSize}
						onHealthPageSizeChange={setHealthPageSize}
						healthPagination={healthPagination}
						openAddProduct={openAddModal}
						openEditProduct={openEditModal}
						openRestockModal={openRestockModal}
						handleArchiveProduct={handleArchiveProduct}
						handleRestoreProduct={handleRestoreProduct}
						handleApproveProduct={handleApproveProduct}
						handleRejectProduct={handleRejectProduct}
						handleApproveRestock={handleApproveRestock}
						handleRejectRestock={handleRejectRestock}
						handleDeliverRestock={handleDeliverRestock}
						onSelectProduct={setSelectedProduct}
						onSelectAuditLog={setSelectedAuditLog}
						restockSort={restockSort}
						onRestockSort={(key, direction) =>
							setRestockSort({ sortBy: key, sortDirection: direction })
						}
						onVerifyStock={handleVerifyStock}
						startDate={startDate}
						setStartDate={setStartDate}
						endDate={endDate}
						setEndDate={setEndDate}
						openAddInventory={openAddInventoryModal}
						auditLogs={[]}
						auditLoading={false}
						stockThresholdPercent={stockThresholdPercent}
					/>
				),
			},
			{
				id: "products",
				label: "Products",
				icon: faBox,
				content: (
					<ProductManager
						products={catalogProducts}
						isAdmin={isAdmin}
						isInventoryManager={isInventoryManager}
						onOpenAddProduct={() => openAddModal()}
						onImportProducts={() => setIsProductImportOpen(true)}
						onOpenEditProduct={openEditModal}
						handleArchiveProduct={handleArchiveProduct}
						handleRestoreProduct={handleRestoreProduct}
						onSelectProduct={setSelectedProduct}
						loading={loading}
						searchQuery={inventorySearchQuery}
						setSearchQuery={setInventorySearchQuery}
						statusFilter={statusFilter}
						setStatusFilter={setStatusFilter}
						currentPage={productPage}
						onPageChange={setProductPage}
						pageSize={productPageSize}
						onPageSizeChange={setProductPageSize}
						totalPages={productPagination.total_pages}
					/>
				),
			},
			...(isAdmin
				? [
						{
							id: "reconciliation",
							label: "Reconciliation",
							icon: faScaleBalanced,
							content: <ReconciliationManager />,
						},
					]
				: []),
		],
		[
			inventoryHealth,
			warehouseValuations,
			warehouses,
			isAdmin,
			loading,
			searchParams,
			isInventoryManager,
			deliveriesLoading,
			deliveryRows,
			staffMembers,
			filteredInventoryRows,
			restockRequests,
			transactions,
			restockLoading,
			inventorySearchQuery,
			statusFilter,
			showArchived,
			historyPage,
			historyPageSize,
			historyPagination,
			healthPage,
			healthPageSize,
			healthPagination,
			restockSort,
			startDate,
			endDate,
			catalogProducts,
			productPage,
			productPageSize,
			productPagination,
		],
	);

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
			{/* Product Details Drawer */}
			<RightDrawer
				isOpen={!!selectedProduct}
				onClose={() => setSelectedProduct(null)}
				title="Details"
				description={`${selectedProduct?.product_name || "Entity"}`}
			>
				{selectedProduct && (
					<div className="space-y-8">
						<div className="flex flex-col items-center text-center p-8 bg-background/20 rounded-3xl border border-border">
							<div className="h-24 w-24 rounded-2xl bg-card border border-border flex items-center justify-center text-mutedForeground/40 mb-6 shadow-sm">
								<FontAwesomeIcon icon={faBox} className="text-4xl" />
							</div>
							<h3 className="text-xl font-black text-foreground uppercase tracking-tight">
								{selectedProduct.product_name}
							</h3>
							<p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mt-2">
								REGISTRY_ID: #{selectedProduct.product_id}
							</p>
							<div className="mt-4 flex flex-wrap items-center justify-center gap-2">
								{(() => {
									const inventory = selectedProduct.inventory;
									if (!inventory) return null;
									return (
										<span className="rounded-full bg-slate-100 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-600">
											Inv #{inventory.inventory_id} | WH #
											{inventory.warehouse_id}
										</span>
									);
								})()}
							</div>
						</div>

						{/* Primary Action Suite */}
						<div className="grid grid-cols-1 gap-4">
							{(isAdmin || isInventoryManager) &&
								!selectedProduct.is_deleted && (
									<B.Button
										variant="primary"
										disabled={
											selectedProduct.stocks >= selectedProduct.capacity &&
											selectedProduct.capacity > 0
										}
										onClick={() => {
											openRestockModal(
												getRestockCandidate(
													selectedProduct,
													selectedProduct.inventory,
												),
											);
											setSelectedProduct(null);
										}}
										title={
											selectedProduct.stocks >= selectedProduct.capacity
												? "Resource is at maximum capacity."
												: "Initiate procurement"
										}
										className="w-full py-5 text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary/10 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
									>
										<FontAwesomeIcon
											icon={faShoppingBag}
											className="mr-3 text-sm"
										/>
										Restock
									</B.Button>
								)}

							{!selectedProduct.is_deleted && (
								<B.Button
									variant="secondary"
									onClick={() => {
										openEditModal(selectedProduct);
										setSelectedProduct(null);
									}}
									className="w-full py-5 text-[10px] font-black uppercase tracking-[0.2em]"
								>
									<FontAwesomeIcon
										icon={faPenToSquare}
										className="mr-3 text-sm"
									/>
									Update
								</B.Button>
							)}

							{isAdmin && (
								<B.Button
									variant={selectedProduct.is_deleted ? "primary" : "danger"}
									onClick={() => {
										if (selectedProduct.is_deleted) {
											handleRestoreProduct(selectedProduct.product_id);
										} else {
											handleArchiveProduct(selectedProduct.product_id);
										}
										setSelectedProduct(null);
									}}
									className="w-full py-5 text-[10px] font-black uppercase tracking-[0.2em]"
								>
									{selectedProduct.is_deleted ? (
										<>
											<FontAwesomeIcon
												icon={faRotateLeft}
												className="mr-3 text-sm"
											/>
											Restore_Resource
										</>
									) : (
										<>
											<FontAwesomeIcon
												icon={faTrashCan}
												className="mr-3 text-sm"
											/>
											Archive_Resource
										</>
									)}
								</B.Button>
							)}
						</div>

						{/* Status Intelligence Section */}
						<div className="space-y-4 pt-4">
							<h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">
								Warehouse Intelligence
							</h4>
							<div className="grid grid-cols-2 gap-4">
								<div className="p-4 bg-muted/20 border border-border rounded-2xl">
									<span className="text-[9px] font-black text-mutedForeground uppercase tracking-widest block mb-2">
										Current Capacity
									</span>
									<span className="text-sm font-black text-foreground">
										{selectedProduct.stocks} / {selectedProduct.capacity}
									</span>
								</div>
								<div className="p-4 bg-muted/20 border border-border rounded-2xl">
									<span className="text-[9px] font-black text-mutedForeground uppercase tracking-widest block mb-2">
										Valuation
									</span>
									<span className="text-sm font-black text-foreground">
										₱{selectedProduct.price?.toLocaleString()}
									</span>
								</div>
							</div>
						</div>
					</div>
				)}
			</RightDrawer>

			<InventoryModals
				isProductModalOpen={isProductModalOpen}
				setIsProductModalOpen={setIsProductModalOpen}
				productForm={productForm}
				setProductForm={setProductForm}
				editingTarget={!!editingTarget}
				handleSaveProduct={handleSaveProduct}
				warehouses={warehouses}
				catalogProducts={catalogProducts}
				isWarehouseModalOpen={isWarehouseModalOpen}
				setIsWarehouseModalOpen={setIsWarehouseModalOpen}
				warehouseForm={warehouseForm}
				setWarehouseForm={setWarehouseForm}
				handleSaveWarehouse={handleSaveWarehouse}
				managerOptions={managerOptions}
				isRestockModalOpen={isRestockModalOpen}
				setIsRestockModalOpen={setIsRestockModalOpen}
				restockTarget={restockTarget}
				suppliers={suppliers}
				handleRestock={handleRestock}
				isProductImportOpen={isProductImportOpen}
				setIsProductImportOpen={setIsProductImportOpen}
				handleProductCsvUpload={handleProductCsvUpload}
				isUploadingProducts={isUploadingProducts}
				isInventoryModalOpen={isInventoryModalOpen}
				setIsInventoryModalOpen={setIsInventoryModalOpen}
				inventoryForm={inventoryForm}
				setInventoryForm={setInventoryForm}
				handleSaveInventory={handleSaveInventory}
				isAdmin={isAdmin}
				isInventoryManager={isInventoryManager}
				existingCategories={existingCategories}
			/>

			<ExportSignerModal
				isOpen={isSignerModalOpen}
				onClose={() => setIsSignerModalOpen(false)}
				onConfirm={confirmSigner}
			/>
		</HubPageLayout>
	);
}
