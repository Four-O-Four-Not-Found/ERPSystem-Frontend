import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { Box, ShoppingBag, TrendingUp, Warehouse as WarehouseIcon, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { Warehouse } from "../../../core/types/inventory";
import { useAuth } from "../../../app/auth";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import {
	useUpdateRestockRequestStatusMutation,
	useCreateWarehouseMutation,
	useUpdateWarehouseMutation,
    useUpdateProductMutation,
    useBulkUploadProductsMutation,
} from "../api/inventoryApi";
import { useGetStaffQuery } from "../../users/api/staffApi";
import { toast } from "sonner";

// Decoupled Components
import InventoryOverview from "../components/InventoryOverview";
import WarehouseManager from "../components/WarehouseManager";
import InventoryModals from "../components/InventoryModals";

export default function GlobalInventoryHub() {
	const { user } = useAuth();
	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";
	const [searchParams] = useSearchParams();

	const {
		filteredProducts,
		searchQuery,
		setSearchQuery,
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
		suppliers,
		warehouseValuations,
		selectedWarehouseId,
		setSelectedWarehouseId,
		showArchived,
		setShowArchived,
		restockLoading,
		history: transactions,
		restockRequests,
		editingTarget,
		catalogProducts,
		restockSort,
		setRestockSort,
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
	const getRestockCandidate = (product: any, inventoryLevel?: any) => ({
		...product,
		selected_inventory_level_id: inventoryLevel?.inventory_level_id
			? String(inventoryLevel.inventory_level_id)
			: product.selected_inventory_level_id || "",
		selected_warehouse_id: inventoryLevel?.warehouse_id
			? String(inventoryLevel.warehouse_id)
			: product.selected_warehouse_id || "",
		inventory_levels: inventoryLevel
			? [inventoryLevel]
			: product.inventory_levels || [],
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
	const staffMembers = staffData?.data || [];

	// API Mutations
	const [createWarehouse] = useCreateWarehouseMutation();
	const [updateWarehouse] = useUpdateWarehouseMutation();
	const [updateRestockStatus] = useUpdateRestockRequestStatusMutation();

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "products",
	});

	const managerOptions = (staffData?.data || [])
		.filter((staff: any) => {
			const type = (staff.staff_type || staff.role || "").toLowerCase();
			return type === "inventory_manager" || type === "inventorymanager";
		})
		.map((staff: any) => {
			const firstName = staff.firstname || staff.information?.firstname || "";
			const lastName = staff.lastname || staff.information?.lastname || "";
			const fullName = `${firstName} ${lastName}`.trim();
			const staffId = staff.staff_id || staff.id;
			return {
				id: staffId,
				name: fullName ? `${fullName} (ID: ${staffId})` : `Manager ${staffId}`,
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

	const [bulkUpload, { isLoading: isUploadingProducts }] = useBulkUploadProductsMutation();

	const handleProductCsvUpload = async (file: File) => {
		try {
            const result = await bulkUpload(file).unwrap();
            toast.success(`Success! Processed ${result.processed_count} products across warehouses.`);
            if (result.error_count > 0) {
                toast.warning(`${result.error_count} rows had errors. Check the console for details.`);
                console.warn("Bulk Upload Errors:", result.errors);
            }
            setIsProductImportOpen(false);
        } catch (err: any) {
            toast.error(err?.data?.message || "Failed to upload CSV");
        }
	};

	const handleApproveRestock = async (id: string) => {
		try {
			await updateRestockStatus({
				id,
				status: "approved",
				admin_reason: "Approved by Admin",
			}).unwrap();
			toast.success("Request Order approved");
		} catch (err) {
			toast.error("Failed to approve Request Order");
		}
	};

	const handleRejectRestock = async (id: string) => {
		try {
			await updateRestockStatus({
				id,
				status: "rejected",
				admin_reason: "Declined by Admin",
			}).unwrap();
			toast.success("Request Order rejected");
		} catch (err) {
			toast.error("Failed to reject Request Order");
		}
	};

	const handleDeliverRestock = async (id: string) => {
		try {
			await updateRestockStatus({
				id,
				status: "received",
			}).unwrap();
			toast.success("Shipment received and stock updated");
		} catch (err) {
			toast.error("Failed to confirm delivery");
		}
	};

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: TrendingUp,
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
				/>
			),
		},
		{
			id: "warehouses",
			label: "Warehouses",
			icon: WarehouseIcon,
			content: (
				<WarehouseManager
					initialSubTab={searchParams.get("subtab") || "inventory"}
					warehouses={warehouses}
					selectedWarehouseId={selectedWarehouseId}
					setSelectedWarehouseId={setSelectedWarehouseId}
					isAdmin={isAdmin}
					isInventoryManager={isInventoryManager}
					user={user}
					onOpenAddNode={() => {
						setWarehouseForm({
							warehouse_name: "",
							location_address: "",
							manager_id: null,
							is_active: true,
						});
						setIsWarehouseModalOpen(true);
					}}
					onOpenEditNode={(w) => {
						setWarehouseForm(w);
						setIsWarehouseModalOpen(true);
					}}
					onExportReport={handleExportPDF}
					onImportCsv={() =>
						setIsProductImportOpen(true)
					}
					filteredProducts={filteredProducts}
					restockRequests={restockRequests}
					transactions={transactions}
					auditLogs={auditLogs || []}
					loading={loading}
					restockLoading={restockLoading}
					auditLoading={auditLoading}
					searchQuery={searchQuery}
					setSearchQuery={setSearchQuery}
					statusFilter={statusFilter}
					setStatusFilter={setStatusFilter}
					showArchived={showArchived}
					setShowArchived={setShowArchived}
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
				/>
			),
		},
	];

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
			{/* Product Details Drawer */}
			<RightDrawer
				isOpen={!!selectedProduct}
				onClose={() => setSelectedProduct(null)}
				title="Resource Telemetry"
				description={`${selectedProduct?.product_name || "Entity"}`}
			>
				{selectedProduct && (
					<div className="space-y-8">
						<div className="flex flex-col items-center text-center p-8 bg-background/20 rounded-3xl border border-border">
							<div className="h-24 w-24 rounded-2xl bg-card border border-border flex items-center justify-center text-mutedForeground/40 mb-6 shadow-sm">
								<Box size={40} />
							</div>
							<h3 className="text-xl font-black text-foreground uppercase tracking-tight">
								{selectedProduct.product_name}
							</h3>
							<p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mt-2">
								REGISTRY_ID: #{selectedProduct.product_id}
							</p>
							<div className="mt-4 flex flex-wrap items-center justify-center gap-2">
								{(selectedProduct.inventory_levels || []).map((level: any) => (
									<span
										key={level.inventory_level_id}
										className="rounded-full bg-slate-100 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-slate-600"
									>
										Inv #{level.inventory_level_id} | WH #{level.warehouse_id}
									</span>
								))}
							</div>
						</div>

						{/* Primary Action Suite */}
						<div className="grid grid-cols-1 gap-4">
							{selectedProduct.inventory_levels?.length > 1 && (
								<div className="rounded-2xl border border-border bg-card p-4">
									<div className="mb-3 flex items-center justify-between">
										<h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">
											Choose Inventory Row
										</h4>
										<span className="text-[9px] font-bold text-mutedForeground">
											{selectedProduct.inventory_levels.length} locations
										</span>
									</div>
									<div className="space-y-2">
										{selectedProduct.inventory_levels.map((level: any) => (
											<button
												key={level.inventory_level_id}
												onClick={() => {
													openRestockModal(getRestockCandidate(selectedProduct, level));
													setSelectedProduct(null);
												}}
												className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition-colors hover:border-primary hover:bg-primary/5"
											>
												<div className="flex flex-col">
													<span className="text-xs font-black uppercase text-foreground">
														Inventory #{level.inventory_level_id}
													</span>
													<span className="text-[9px] font-bold uppercase tracking-widest text-mutedForeground">
														Warehouse #{level.warehouse_id}
													</span>
												</div>
												<span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
													{level.quantity} in stock
												</span>
											</button>
										))}
									</div>
								</div>
							)}
							{(isAdmin || isInventoryManager) && !selectedProduct.is_deleted && (
								<B.Button
									variant="primary"
									onClick={() => {
										openRestockModal(
											getRestockCandidate(
												selectedProduct,
												selectedProduct.inventory_levels?.[0],
											),
										);
										setSelectedProduct(null);
									}}
									className="w-full py-5 text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary/10"
								>
									<ShoppingBag size={16} className="mr-3" />
									Initiate_Restock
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
									<Pencil size={16} className="mr-3" />
									Modify_Config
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
											<RotateCcw size={16} className="mr-3" />
											Restore_Resource
										</>
									) : (
										<>
											<Trash2 size={16} className="mr-3" />
											Archive_Resource
										</>
									)}
								</B.Button>
							)}
						</div>

						{/* Status Intelligence Section */}
						<div className="space-y-4 pt-4">
							<h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">
								Node Intelligence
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
			/>

			<AuditLogDrawer
				log={selectedAuditLog}
				onClose={() => setSelectedAuditLog(null)}
			/>
		</HubPageLayout>
	);
}
