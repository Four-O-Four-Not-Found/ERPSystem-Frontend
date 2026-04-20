import { useState, useMemo } from "react";
import {
	Box,
	History,
	Activity,
	Bell,
	Check,
	X,
	Warehouse as WarehouseIcon,
	Plus,
	Filter,
	ArrowRight,
	TrendingUp,
	ShieldAlert,
	ArrowUpRight,
	Download,
	Edit,
	Archive,
	RotateCcw,
	Search,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { ProductView, Warehouse } from "../../../core/types/inventory";
import { useAuth } from "../../../app/auth";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import CSVImporter from "../../../app/components/ui/CSVImporter";
import RestockModal from "../components/RestockModal";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import {
	useUploadProductsCsvMutation,
	useUpdateRestockRequestStatusMutation,
	useCreateWarehouseMutation,
	useUpdateWarehouseMutation,
} from "../api/inventoryApi";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn, formatCurrencyValue } from "../../../app/components/ui/utils";
import { toast } from "sonner";
import { Button } from "../../../app/components/ui/button";

export default function GlobalInventoryHub() {
	const { user } = useAuth();
	const [selectedProduct, setSelectedProduct] = useState<ProductView | null>(
		null,
	);
	const [isRegistryFilterOpen, setIsRegistryFilterOpen] = useState(false);
	const [isProductImportOpen, setIsProductImportOpen] = useState(false);

	const [uploadProductsCsv, { isLoading: isUploadingProducts }] =
		useUploadProductsCsvMutation();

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
		suppliers,
		warehouseValuations,
		selectedWarehouseId,
		setSelectedWarehouseId,
		showArchived,
		setShowArchived,
		restockLoading,
		history: transactions,
		restockRequests,
		handleApproveProduct,
		handleRejectProduct,
		editingTarget,
	} = useInventoryPage();

	const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
	const [warehouseForm, setWarehouseForm] = useState<Partial<Warehouse>>({
		warehouse_name: "",
		location_address: "",
		is_active: true,
	});

	const [createWarehouse] = useCreateWarehouseMutation();
	const [updateWarehouse] = useUpdateWarehouseMutation();

	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";

	const [activeTab, setActiveTab] = useState("overview");
	const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "products",
	});

	const [updateRestockStatus] = useUpdateRestockRequestStatusMutation();

	const handleApproveRestock = async (id: string) => {
		try {
			await updateRestockStatus({
				id,
				status: "approved",
				admin_reason: "Approved by Admin",
			}).unwrap();
			toast.success("Restock request approved and PO generated");
		} catch (err) {
			toast.error("Failed to approve restock");
		}
	};

	const handleRejectRestock = async (id: string) => {
		try {
			await updateRestockStatus({
				id,
				status: "rejected",
				admin_reason: "Declined by Admin",
			}).unwrap();
			toast.success("Restock request rejected");
		} catch (err) {
			toast.error("Failed to reject restock");
		}
	};

	const stockSummaryData = useMemo(
		() => [
			{
				category: "In Stock Assets",
				count: inventoryHealth.filter((p: any) => p.health_status === "in_stock")
					.length,
				status: "OPTIMAL",
			},
			{
				category: "Low Stock Criticality",
				count: inventoryHealth.filter((p: any) => p.health_status === "low_stock")
					.length,
				status: "WARNING",
			},
			{
				category: "Stock Outage",
				count: inventoryHealth.filter((p: any) => p.health_status === "out_of_stock")
					.length,
				status: "CRITICAL",
			},
			{
				category: "Total Active SKUs",
				count: inventoryHealth.length,
				status: "SYSTEM",
			},
		],
		[inventoryHealth],
	);

	const [warehouseSubTab, setWarehouseSubTab] = useState("inventory");

	const selectedWarehouse = useMemo(
		() =>
			warehouses.find((w) => w.warehouse_id === Number(selectedWarehouseId)),
		[warehouses, selectedWarehouseId],
	);

	const handleSaveWarehouse = async () => {
		try {
			if (warehouseForm.warehouse_id) {
				await updateWarehouse({
					id: warehouseForm.warehouse_id,
					warehouse: warehouseForm,
				}).unwrap();
				toast.success("Warehouse updated");
			} else {
				await createWarehouse(warehouseForm).unwrap();
				toast.success("Warehouse initialized");
			}
			setIsWarehouseModalOpen(false);
		} catch (err: any) {
			toast.error("Failed to save warehouse");
		}
	};

	const handleProductCsvUpload = async (file: File) => {
		try {
			await uploadProductsCsv(file).unwrap();
			toast.success("Product CSV imported");
			setIsProductImportOpen(false);
		} catch (err: any) {
			toast.error(
				err?.data?.message || err?.message || "Failed to import product CSV",
			);
			throw err;
		}
	};

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: TrendingUp,
			content: (
				<div className="p-8 overflow-auto h-full custom-scrollbar bg-slate-50/20">
					<div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
						{stockSummaryData.map((stat) => (
							<div
								key={stat.category}
								className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm group hover:shadow-md transition-all"
							>
								<div className="flex items-center justify-between mb-4">
									<div
										className={cn(
											"h-10 w-10 rounded-xl flex items-center justify-center transition-colors",
											stat.status === "OPTIMAL"
												? "bg-emerald-50 text-emerald-500"
												: stat.status === "WARNING"
													? "bg-amber-50 text-amber-500"
													: stat.status === "CRITICAL"
														? "bg-rose-50 text-rose-500"
														: "bg-slate-50 text-slate-400",
										)}
									>
										<Box size={18} />
									</div>
									<ArrowUpRight
										size={14}
										className="text-slate-300 group-hover:text-slate-400"
									/>
								</div>
								<p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
									{stat.category}
								</p>
								<p className="text-2xl font-black text-slate-900">
									{stat.count.toLocaleString()}
								</p>
							</div>
						))}
					</div>

					<div className="mb-4 flex items-center justify-between">
						<div>
							<h3 className="text-lg font-black text-slate-900 tracking-tight">
								Active Inventory Nodes
							</h3>
							<p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">
								Cross-Warehouse Valuation & Health
							</p>
						</div>
						{isAdmin && (
							<Button
								variant="utility"
								onClick={() => {
									setWarehouseForm({ is_active: true });
									setIsWarehouseModalOpen(true);
								}}
								icon={Plus}
							>
								Initialize Node
							</Button>
						)}
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{warehouseValuations.map((w: any) => (
							<div
								key={w.warehouse_id}
								onClick={() => {
									setSelectedWarehouseId(w.warehouse_id);
									setActiveTab("warehouses");
								}}
								className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm hover:border-blue-200 transition-all cursor-pointer group relative overflow-hidden"
							>
								<div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
									<ArrowRight size={16} className="text-blue-500" />
								</div>
								<div className="flex items-start gap-4 mb-6">
									<div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
										<WarehouseIcon size={24} />
									</div>
									<div>
										<h5 className="font-black text-slate-900 group-hover:text-blue-600 truncate">
											{w.warehouse_name}
										</h5>
										<p className="text-[10px] font-medium text-slate-400 truncate max-w-[150px]">
											{warehouses.find(
												(wh) => wh.warehouse_id === w.warehouse_id,
											)?.location_address || "Physical Node"}
										</p>
									</div>
								</div>
								<div className="space-y-4">
									<div className="flex items-center justify-between">
										<span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
											Total Valuation
										</span>
										<span className="text-sm font-black text-slate-900">
											₱{w.monetary_value.toLocaleString()}
										</span>
									</div>
									<div className="flex items-center justify-between">
										<span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
											Resource Count
										</span>
										<span className="text-sm font-black text-slate-900">
											{w.total_items} SKU
										</span>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			),
		},
		{
			id: "warehouses",
			label: "Warehouses",
			icon: WarehouseIcon,
			content: (
				<div
					className={cn(
						"flex h-full overflow-hidden transition-all duration-300",
						isSidebarCollapsed ? "gap-0" : "",
					)}
				>
					<div
						className={cn(
							"border-r border-slate-100 flex flex-col bg-slate-50/50 shrink-0 transition-all duration-300",
							isSidebarCollapsed ? "w-20" : "w-72",
						)}
					>
						<div className="p-6 border-b border-slate-100 bg-white relative">
							<div
								className={cn(
									"flex items-center justify-between mb-4",
									isSidebarCollapsed && "justify-center mb-6",
								)}
							>
								{!isSidebarCollapsed && (
									<h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
										Active Nodes
									</h4>
								)}
								<button
									onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
									className={cn(
										"h-6 w-6 rounded-lg bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 hover:text-slate-600 transition-colors",
										isSidebarCollapsed &&
											"absolute -right-3 top-8 z-10 border border-slate-100 shadow-sm bg-white",
									)}
								>
									{isSidebarCollapsed ? (
										<ChevronRight size={14} />
									) : (
										<ChevronLeft size={14} />
									)}
								</button>
								{!isSidebarCollapsed && isAdmin && (
									<button
										onClick={() => {
											setWarehouseForm({ is_active: true });
											setIsWarehouseModalOpen(true);
										}}
										className="hover:text-blue-600 ml-2"
									>
										<Plus size={14} />
									</button>
								)}
							</div>
							{!isSidebarCollapsed && (
								<div className="relative">
									<Search
										className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300"
										size={14}
									/>
									<input
										type="text"
										placeholder="Filter nodes..."
										className="w-full h-10 pl-9 pr-4 rounded-xl border border-slate-100 text-[11px] font-bold outline-none focus:border-blue-400"
									/>
								</div>
							)}
						</div>
						<div className="flex-1 overflow-auto p-3 space-y-2 custom-scrollbar">
							{warehouses.map((w) => (
								<button
									key={w.warehouse_id}
									onClick={() => setSelectedWarehouseId(w.warehouse_id)}
									className={cn(
										"w-full p-4 rounded-2xl flex items-center gap-4 transition-all text-left group",
										Number(selectedWarehouseId) === w.warehouse_id
											? "bg-white shadow-sm border border-slate-100"
											: "hover:bg-slate-100/50",
										isSidebarCollapsed && "justify-center p-2",
									)}
								>
									<div
										className={cn(
											"h-10 w-10 rounded-xl flex items-center justify-center transition-colors shrink-0",
											Number(selectedWarehouseId) === w.warehouse_id
												? "bg-blue-600 text-white shadow-lg shadow-blue-100"
												: "bg-slate-100 text-slate-400",
										)}
									>
										<WarehouseIcon size={18} />
									</div>
									{!isSidebarCollapsed && (
										<div className="min-w-0">
											<p
												className={cn(
													"text-xs font-black truncate uppercase tracking-tight",
													Number(selectedWarehouseId) === w.warehouse_id
														? "text-slate-900"
														: "text-slate-600",
												)}
											>
												{w.warehouse_name}
											</p>
											<p className="text-[9px] font-bold text-slate-400 truncate tracking-tight">
												{w.location_address}
											</p>
										</div>
									)}
								</button>
							))}
						</div>
					</div>

					<div className="flex-1 flex flex-col min-w-0 bg-white shadow-inner">
						{!selectedWarehouseId ? (
							<div className="h-full flex flex-col items-center justify-center text-center p-12 bg-slate-50/20">
								<div className="h-32 w-32 rounded-3xl bg-white border border-slate-100 flex items-center justify-center text-slate-100 mb-8 shadow-sm">
									<WarehouseIcon size={64} strokeWidth={1} />
								</div>
								<h3 className="text-xl font-black text-slate-900 tracking-tight uppercase mb-2">
									Select Operations Node
								</h3>
								<p className="text-sm font-medium text-slate-400 max-w-xs">
									Access centralized stock control, restock workflows, and
									transaction ledgers for a specific hub.
								</p>
							</div>
						) : (
							<div className="h-full flex flex-col overflow-hidden">
								<div className="px-8 border-b border-slate-50 flex items-center justify-between h-14 bg-white shrink-0">
									<div className="flex h-full">
										{["inventory", "restock", "movement", "audit"].map(
											(tab) => (
												<button
													key={tab}
													onClick={() => setWarehouseSubTab(tab)}
													className={cn(
														"px-6 h-full text-[10px] font-black uppercase tracking-widest transition-all relative",
														warehouseSubTab === tab
															? "text-blue-600"
															: "text-slate-400 hover:text-slate-600",
													)}
												>
													{tab}
													{warehouseSubTab === tab && (
														<div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
													)}
												</button>
											),
										)}
									</div>
									<div className="flex gap-2 pr-2">
										{(isAdmin ||
											(isInventoryManager &&
												selectedWarehouse?.manager_id === user?.staff_id)) && (
											<Button
												variant="utility"
												className="h-9 px-4 text-[10px]"
												onClick={() => {
													if (selectedWarehouse)
														setWarehouseForm(selectedWarehouse);
													setIsWarehouseModalOpen(true);
												}}
												icon={Edit}
											>
												Node Config
											</Button>
										)}
										<Button
											variant="utility"
											className="h-9 px-4 text-[10px]"
											onClick={handleExportPDF}
											icon={Download}
										>
											Sync Report
										</Button>
									</div>
								</div>

								<div className="flex-1 overflow-hidden bg-white">
									{warehouseSubTab === "inventory" && (
										<div className="h-full flex flex-col">
											<div className="px-8 py-4 border-b border-slate-50 flex items-center justify-between shrink-0">
												<UniversalTableHeader
													searchTerm={searchQuery}
													onSearchChange={setSearchQuery}
													onFilterClick={() =>
														setIsRegistryFilterOpen(!isRegistryFilterOpen)
													}
													onExportClick={handleExportPDF}
													onImportClick={() => setIsProductImportOpen(true)}
													onAddClick={openAddModal}
													searchPlaceholder="Filter node resources..."
												/>
												<div className="flex items-center gap-4 ml-6 pl-6 border-l border-slate-100">
													<label className="flex items-center gap-2 cursor-pointer group">
														<div
															className={cn(
																"h-4 w-4 rounded border transition-all flex items-center justify-center",
																showArchived
																	? "bg-slate-900 border-slate-900"
																	: "border-slate-200 group-hover:border-slate-300",
															)}
															onClick={() => setShowArchived(!showArchived)}
														>
															{showArchived && (
																<Check size={10} className="text-white" />
															)}
														</div>
														<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-600">
															Show Archived
														</span>
													</label>
												</div>
											</div>
											{isRegistryFilterOpen && (
												<div className="px-8 py-4 border-b border-slate-100 bg-slate-50/50 shrink-0">
													<div className="flex flex-wrap items-end gap-4">
														<div className="min-w-[220px]">
															<label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-400">
																Stock Status
															</label>
															<select
																value={statusFilter}
																onChange={(e) =>
																	setStatusFilter(e.target.value)
																}
																className="w-full h-11 rounded-2xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase outline-none transition-colors focus:border-blue-400"
															>
																<option value="all">All Status</option>
																<option value="in_stock">In Stock</option>
																<option value="low">Low Stock</option>
																<option value="out">Out of Stock</option>
															</select>
														</div>
														<B.Button
															variant="secondary"
															onClick={() => {
																setStatusFilter("all");
																setSearchQuery("");
																setIsRegistryFilterOpen(false);
															}}
														>
															<RotateCcw size={14} className="mr-2" />
															Reset
														</B.Button>
													</div>
												</div>
											)}
											<div className="flex-1 min-h-0 overflow-auto custom-scrollbar">
												<InventoryTable
													products={filteredProducts}
													isAdmin={isAdmin}
													isInventoryManager={isInventoryManager}
													onOpenEditModal={openEditModal}
													onOpenRestockModal={openRestockModal}
													onDeleteProduct={handleArchiveProduct}
													onRestoreProduct={handleRestoreProduct}
													onApproveProduct={handleApproveProduct}
													onRejectProduct={handleRejectProduct}
													onOpenAddModal={openAddModal}
													onSelect={setSelectedProduct}
													loading={loading}
												/>
											</div>
										</div>
									)}

									{warehouseSubTab === "restock" && (
										<div className="h-full p-8 bg-slate-50/20 overflow-auto custom-scrollbar">
											<DataTable
												data={restockRequests}
												isLoading={restockLoading}
												columns={[
													{
														header: "ID",
														accessorKey: "request_id",
														cell: ({ row }: any) => (
															<span className="font-mono text-[10px] font-black text-slate-400 tracking-tight">
																#{row.request_id.slice(0, 8)}
															</span>
														),
													},
													{
														header: "Resource Mapping",
														accessorKey: "product.product_name",
														cell: ({ row }: any) => (
															<div className="flex flex-col">
																<span className="text-[11px] font-black text-slate-900 uppercase">
																	{row.product?.product_name || "Syncing..."}
																</span>
																<span className="text-[9px] font-bold text-slate-400 font-mono tracking-tight">
																	{row.product?.sku}
																</span>
															</div>
														),
													},
													{
														header: "Net Units",
														accessorKey: "quantity",
														cell: ({ row }: any) => (
															<span className="font-black font-mono">
																{row.quantity}
															</span>
														),
													},
													{
														header: "Asset Value",
														accessorKey: "amount",
														cell: ({ row }: any) => (
															<span className="font-black text-slate-900">
																₱{row.amount?.toLocaleString()}
															</span>
														),
													},
													{
														header: "Current State",
														accessorKey: "status",
														cell: ({ row }: any) => (
															<span
																className={cn(
																	"px-2.5 py-1 text-[9px] font-black uppercase tracking-widest rounded-md border",
																	row.status === "approved"
																		? "bg-emerald-50 text-emerald-600 border-emerald-100"
																		: row.status === "rejected"
																			? "bg-rose-50 text-rose-600 border-rose-100"
																			: "bg-amber-50 text-amber-600 border-amber-100",
																)}
															>
																{row.status}
															</span>
														),
													},
													{
														header: "Operations",
														accessorKey: "actions",
														cell: ({ row }: any) => (
															<div className="flex items-center gap-2">
																{isAdmin && row.status === "pending" && (
																	<>
																		<button
																			onClick={() =>
																				handleApproveRestock(row.request_id)
																			}
																			className="h-8 w-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-100"
																		>
																			<Check size={14} />
																		</button>
																		<button
																			onClick={() =>
																				handleRejectRestock(row.request_id)
																			}
																			className="h-8 w-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-100"
																		>
																			<X size={14} />
																		</button>
																	</>
																)}
															</div>
														),
													},
												]}
												className="bg-white rounded-2xl shadow-sm border border-slate-100"
											/>
										</div>
									)}

									{warehouseSubTab === "movement" && (
										<div className="h-full p-8 bg-slate-50/20 overflow-auto custom-scrollbar">
											<DataTable
												data={transactions}
												isLoading={loading || restockLoading}
												columns={[
													{
														header: "Flux ID",
														accessorKey: "transaction_id",
														cell: ({ row }: any) => (
															<span className="font-mono text-[10px] font-black text-slate-400">
																#{row.transaction_id}
															</span>
														),
													},
													{
														header: "Resource Mapping",
														accessorKey: "product.product_name",
														cell: ({ row }: any) => (
															<div className="flex flex-col text-slate-900">
																<span className="text-[11px] font-black uppercase">
																	{row.product?.product_name}
																</span>
																<span className="text-[9px] font-bold text-slate-400 font-mono">
																	#{row.product?.sku}
																</span>
															</div>
														),
													},
													{
														header: "Delta Flux",
														accessorKey: "transaction_type",
														cell: ({ row }: any) => (
															<span
																className={cn(
																	"px-2 py-0.5 text-[9px] font-black uppercase tracking-widest rounded bg-slate-50 border border-slate-100",
																	row.transaction_type === "restock"
																		? "text-emerald-500"
																		: row.transaction_type === "sale"
																			? "text-blue-500"
																			: "text-orange-500",
																)}
															>
																{row.transaction_type}
															</span>
														),
													},
													{
														header: "Net Units",
														accessorKey: "quantity_change",
														cell: ({ row }: any) => (
															<span
																className={cn(
																	"font-mono font-black",
																	row.quantity_change > 0
																		? "text-emerald-500"
																		: "text-rose-500",
																)}
															>
																{row.quantity_change > 0
																	? `+${row.quantity_change}`
																	: row.quantity_change}
															</span>
														),
													},
													{
														header: "Sync Timestamp",
														accessorKey: "created_at",
														cell: ({ row }: any) => (
															<span className="text-[10px] font-bold text-slate-400 uppercase">
																{new Date(
																	row.created_at || row.transaction_date,
																).toLocaleString()}
															</span>
														),
													},
												]}
												className="bg-white rounded-2xl shadow-sm border border-slate-100"
											/>
										</div>
									)}

									{warehouseSubTab === "audit" && (
										<div className="h-full p-8 bg-slate-50/20 overflow-auto custom-scrollbar">
											<DataTable
												data={auditLogs || []}
												isLoading={auditLoading}
												columns={[
													{
														header: "Log Protocol",
														accessorKey: "created_at",
														cell: ({ row }: any) => (
															<span className="text-[10px] font-bold text-slate-400 uppercase">
																{new Date(row.created_at).toLocaleString()}
															</span>
														),
													},
													{
														header: "Operation",
														accessorKey: "action",
														cell: ({ row }: any) => (
															<span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest">
																{row.action}
															</span>
														),
													},
													{
														header: "Operator Core",
														accessorKey: "performed_by",
														cell: ({ row }: any) => (
															<span className="text-[11px] font-black text-slate-900 uppercase">
																{row.performed_by || "SYSTEM_DAEMON"}
															</span>
														),
													},
													{
														header: "Entitiy Ref",
														accessorKey: "record_id",
														cell: ({ row }: any) => (
															<span className="font-mono text-[10px] font-black text-blue-500">
																#{row.record_id}
															</span>
														),
													},
												]}
												onRowClick={setSelectedAuditLog}
												className="bg-white rounded-2xl shadow-sm border border-slate-100"
											/>
										</div>
									)}
								</div>
							</div>
						)}
					</div>
				</div>
			),
		},
	];

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
			<RightDrawer
				isOpen={!!selectedProduct}
				onClose={() => setSelectedProduct(null)}
				title="Resource Telemetry"
				description={`${selectedProduct?.product_name || "Entity"} SKU: ${selectedProduct?.sku || "SYNC_NULL"}`}
			>
				{selectedProduct && (
					<div className="space-y-8">
						<div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-3xl border border-slate-100 shadow-inner">
							<div className="h-24 w-24 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-300 mb-6 shadow-sm">
								<Box size={40} />
							</div>
							<h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
								{selectedProduct.product_name}
							</h3>
							<p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mt-2">
								REGISTRY_SKU: {selectedProduct.sku}
							</p>
						</div>

						<div className="grid grid-cols-1 gap-4">
							<div className="p-6 bg-white border border-slate-100 rounded-2xl flex items-center justify-between shadow-sm">
								<span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
									Flux Capacitance
								</span>
								<span className="text-sm font-black text-slate-900">
									{selectedProduct.stocks} Units
								</span>
							</div>
							<div className="p-6 bg-white border border-slate-100 rounded-2xl flex items-center justify-between shadow-sm">
								<span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
									Liveness State
								</span>
								<div
									className={cn(
										"flex items-center gap-2 font-black uppercase text-[10px]",
										selectedProduct.stock_status === "in_stock"
											? "text-emerald-500"
											: "text-rose-500",
									)}
								>
									<div
										className={cn(
											"h-1.5 w-1.5 rounded-full pulse",
											selectedProduct.stock_status === "in_stock"
												? "bg-emerald-500"
												: "bg-rose-500",
										)}
									/>
									{selectedProduct.stock_status === "in_stock" ? "Live Node" : "Low Link"}
								</div>
							</div>
						</div>
					</div>
				)}
			</RightDrawer>

			<RightDrawer
				isOpen={isProductModalOpen}
				onClose={() => setIsProductModalOpen(false)}
				title={
					productForm.product_id
						? "Sync Resource Registry"
						: "Initialize Resource SKU"
				}
				description="Register or modify high-priority assets in the global distributed ledger."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsProductModalOpen(false)}
							className="flex-1"
						>
							Abort Sync
						</B.Button>
						<B.Button
							variant="primary"
							onClick={handleSaveProduct}
							className="flex-1"
						>
							Commit Specs
						</B.Button>
					</div>
				}
			>
				<div className="space-y-6">
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Resource Label
						</label>
						<B.Input
							placeholder="e.g. Industrial Polymer A-12"
							value={productForm.product_name}
							onChange={(e) =>
								setProductForm({ ...productForm, product_name: e.target.value })
							}
						/>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Registry SKU
							</label>
							<B.Input
								placeholder={editingTarget ? "SKU-XXXXXX" : "AUTO-GENERATED"}
								value={productForm.sku}
								readOnly={!editingTarget}
								onChange={(e) =>
									setProductForm({ ...productForm, sku: e.target.value })
								}
								className={!editingTarget ? "bg-slate-100/50 cursor-not-allowed opacity-60" : ""}
							/>
						</div>
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Init Quantity
							</label>
							<B.Input
								type="number"
								placeholder="0"
								value={productForm.stocks}
								onChange={(e) =>
									setProductForm({ ...productForm, stocks: e.target.value })
								}
							/>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Node Affinity
							</label>
							<select
								className="w-full h-12 px-4 border border-slate-100 rounded-2xl bg-slate-50 text-[11px] font-black uppercase outline-none focus:border-blue-400 transition-colors"
								value={productForm.warehouse_id}
								onChange={(e) =>
									setProductForm({
										...productForm,
										warehouse_id: e.target.value,
									})
								}
							>
								<option value="" disabled>
									Select Hub
								</option>
								{warehouses.map((w) => (
									<option key={w.warehouse_id} value={w.warehouse_id}>
										{w.warehouse_name}
									</option>
								))}
							</select>
						</div>
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Unit Appraisal
							</label>
							<B.Input
								type="text"
								placeholder="₱0.00"
								value={productForm.price || ""}
								onChange={(e) =>
									setProductForm({
										...productForm,
										price: formatCurrencyValue(e.target.value),
									})
								}
							/>
						</div>
					</div>
				</div>
			</RightDrawer>

			<RightDrawer
				isOpen={isWarehouseModalOpen}
				onClose={() => setIsWarehouseModalOpen(false)}
				title={
					warehouseForm.warehouse_id
						? "Config Operations Node"
						: "Initialize New Node"
				}
				description="Configure localized warehouse metadata and operational status."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsWarehouseModalOpen(false)}
							className="flex-1"
						>
							Discard
						</B.Button>
						<B.Button
							variant="primary"
							onClick={handleSaveWarehouse}
							className="flex-1"
						>
							Sync Hub
						</B.Button>
					</div>
				}
			>
				<div className="space-y-6">
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Node Name
						</label>
						<B.Input
							placeholder="e.g. Cebu Central Distribution"
							value={warehouseForm.warehouse_name}
							onChange={(e) =>
								setWarehouseForm({
									...warehouseForm,
									warehouse_name: e.target.value,
								})
							}
						/>
					</div>
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Physical Location
						</label>
						<B.Input
							placeholder="Complete address/coordinates"
							value={warehouseForm.location_address}
							onChange={(e) =>
								setWarehouseForm({
									...warehouseForm,
									location_address: e.target.value,
								})
							}
						/>
					</div>
					<div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between">
						<div>
							<p className="text-[10px] font-black uppercase tracking-widest text-slate-900">
								Operational Status
							</p>
							<p className="text-[9px] font-bold text-slate-400">
								Enable/Disable resource flux for this node.
							</p>
						</div>
						<div
							onClick={() =>
								setWarehouseForm({
									...warehouseForm,
									is_active: !warehouseForm.is_active,
								})
							}
							className={cn(
								"h-6 w-11 rounded-full p-1 cursor-pointer transition-colors",
								warehouseForm.is_active ? "bg-blue-600" : "bg-slate-300",
							)}
						>
							<div
								className={cn(
									"h-4 w-4 rounded-full bg-white transition-transform",
									warehouseForm.is_active ? "translate-x-5" : "translate-x-0",
								)}
							/>
						</div>
					</div>
				</div>
			</RightDrawer>

			{isRestockModalOpen && restockTarget && (
				<RestockModal
					product={restockTarget}
					suppliers={suppliers}
					onClose={() => setIsRestockModalOpen(false)}
					onSubmit={handleRestock}
				/>
			)}

			<CSVImporter
				isOpen={isProductImportOpen}
				onClose={() => setIsProductImportOpen(false)}
				onUpload={handleProductCsvUpload}
				title="Import Warehouse Inventory CSV"
				isUploading={isUploadingProducts}
			/>

			<AuditLogDrawer
				log={selectedAuditLog}
				onClose={() => setSelectedAuditLog(null)}
			/>
		</HubPageLayout>
	);
}
