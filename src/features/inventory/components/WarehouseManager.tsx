import { useState, useEffect } from "react";
import {
	Warehouse as WarehouseIcon,
	ChevronLeft,
	ChevronRight,
	Plus,
	Search as SearchIcon,
	Edit,
	Download,
	RotateCcw,
	Check,
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import InventoryTable from "../components/InventoryTable";
import { DataTable } from "../../../app/components/ui/DataTable";
import RightDrawer from "../../../app/components/ui/RightDrawer";

interface WarehouseManagerProps {
	initialSubTab?: string;
	warehouses: any[];
	selectedWarehouseId: string | null;
	setSelectedWarehouseId: (id: string | null) => void;
	isAdmin: boolean;
	isInventoryManager: boolean;
	user: any;
	onOpenAddNode: () => void;
	onOpenEditNode: (warehouse: any) => void;
	onExportReport: () => void;
	onImportCsv: () => void;

	// Data
	inventoryRows: any[];
	restockRequests: any[];
	transactions: any[];
	auditLogs: any[];
	loading: boolean;
	restockLoading: boolean;
	auditLoading: boolean;

	// Filters
	searchQuery: string;
	setSearchQuery: (q: string) => void;
	statusFilter: string;
	setStatusFilter: (s: string) => void;
	showArchived: boolean;
	setShowArchived: (b: boolean) => void;
	restockSort: { sortBy: string; sortDirection: "asc" | "desc" };
	onRestockSort: (key: string, direction: "asc" | "desc") => void;

	// Handlers
	openAddProduct: (warehouseId?: string) => void;
	openEditProduct: (p: any) => void;
	openRestockModal: (p: any) => void;
	handleArchiveProduct: (id: string) => void;
	handleRestoreProduct: (id: string) => void;
	handleApproveProduct: (id: string) => void;
	handleRejectProduct: (id: string) => void;
	handleApproveRestock: (id: string) => void;
	handleRejectRestock: (id: string) => void;
	handleDeliverRestock: (request: any) => void;
	onSelectProduct: (p: any) => void;
	onSelectAuditLog: (l: any) => void;

	// Date Filters
	startDate: string;
	setStartDate: (s: string) => void;
	endDate: string;
	setEndDate: (s: string) => void;
	openAddInventory: (warehouseId: string) => void;
	historyPage?: number;
	onHistoryPageChange?: (page: number) => void;
	historyPageSize?: number;
	onHistoryPageSizeChange?: (size: number) => void;
	historyPagination?: {
		page_number: number;
		total_pages: number;
		total_records: number;
		page_size: number;
	};
	healthPage?: number;
	onHealthPageChange?: (page: number) => void;
	healthPageSize?: number;
	onHealthPageSizeChange?: (size: number) => void;
	healthPagination?: {
		page_number: number;
		total_pages: number;
		total_records: number;
		page_size: number;
	};
}

export default function WarehouseManager({
	initialSubTab = "inventory",
	warehouses,
	selectedWarehouseId,
	setSelectedWarehouseId,
	isAdmin,
	isInventoryManager,
	user,
	onOpenAddNode,
	onOpenEditNode,
	onExportReport,
	onImportCsv,
	inventoryRows,
	restockRequests,
	transactions,
	auditLogs,
	loading,
	restockLoading,
	auditLoading,
	searchQuery,
	setSearchQuery,
	statusFilter,
	setStatusFilter,
	showArchived,
	setShowArchived,
	openAddProduct,
	openEditProduct,
	openRestockModal,
	handleArchiveProduct,
	handleRestoreProduct,
	handleApproveProduct,
	handleRejectProduct,
	handleApproveRestock,
	handleRejectRestock,
	handleDeliverRestock,
	onSelectProduct,
	onSelectAuditLog,
	restockSort,
	onRestockSort,
	startDate,
	setStartDate,
	endDate,
	setEndDate,
	openAddInventory,
	historyPage,
	onHistoryPageChange,
	historyPageSize,
	onHistoryPageSizeChange,
	historyPagination,
	healthPage,
	onHealthPageChange,
	healthPageSize,
	onHealthPageSizeChange,
	healthPagination,
}: WarehouseManagerProps) {
	const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
	const [warehouseSubTab, setWarehouseSubTab] = useState(initialSubTab);
	const [isRegistryFilterOpen, setIsRegistryFilterOpen] = useState(false);
	const [selectedRestock, setSelectedRestock] = useState<any>(null);

	useEffect(() => {
		setWarehouseSubTab(initialSubTab);
	}, [initialSubTab]);

	const selectedWarehouse = warehouses.find(
		(w) => w.warehouse_id === selectedWarehouseId,
	);
	const currentManagerId = user?.staff_id;

	return (
		<div
			className={cn(
				"flex h-full overflow-hidden transition-all duration-300",
				isSidebarCollapsed ? "gap-0" : "",
			)}
		>
			{/* Node Sidebar */}
			<div
				className={cn(
					"border-r border-border flex flex-col bg-background/40 shrink-0 transition-all duration-300",
					isSidebarCollapsed ? "w-20" : "w-72",
				)}
			>
				<div className="p-4 sm:p-5 border-b border-border bg-card relative">
					<div
						className={cn(
							"flex items-center justify-between mb-3",
							isSidebarCollapsed && "justify-center mb-4",
						)}
					>
						{!isSidebarCollapsed && (
							<h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">
								Active Nodes
							</h4>
						)}
						<button
							onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
							className={cn(
								"h-6 w-6 rounded-lg bg-muted text-mutedForeground flex items-center justify-center hover:bg-border transition-colors",
								isSidebarCollapsed &&
									"absolute -right-3 top-6 z-10 border border-border shadow-sm bg-card",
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
								onClick={onOpenAddNode}
								className="hover:text-primary ml-2"
							>
								<Plus size={14} />
							</button>
						)}
					</div>
					{!isSidebarCollapsed && (
						<div className="relative">
							<SearchIcon
								className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedForeground/60"
								size={14}
							/>
							<input
								type="text"
								placeholder="Filter nodes..."
								className="w-full h-10 pl-9 pr-4 rounded-xl border border-border bg-background/50 text-[11px] font-bold outline-none focus:border-primary"
							/>
						</div>
					)}
				</div>
				<div className="flex-1 overflow-auto p-2.5 space-y-2 custom-scrollbar">
					{warehouses.map((w) => (
						<button
							key={w.warehouse_id}
							onClick={() => setSelectedWarehouseId(w.warehouse_id)}
							className={cn(
								"w-full p-3 rounded-xl flex items-center gap-3 transition-all text-left group",
								selectedWarehouseId === w.warehouse_id
									? "bg-card shadow-sm border border-border"
									: "hover:bg-muted/50",
								isSidebarCollapsed && "justify-center p-2",
							)}
						>
							<div
								className={cn(
									"h-9 w-9 rounded-lg flex items-center justify-center transition-colors shrink-0",
									selectedWarehouseId === w.warehouse_id
										? "bg-primary text-white shadow-lg shadow-primary/10"
										: "bg-muted text-mutedForeground",
								)}
							>
								<WarehouseIcon size={18} />
							</div>
							{!isSidebarCollapsed && (
								<div className="min-w-0">
									<p
										className={cn(
											"text-xs font-black truncate uppercase tracking-tight",
											selectedWarehouseId === w.warehouse_id
												? "text-foreground"
												: "text-foreground/70",
										)}
									>
										{w.warehouse_name}
									</p>
									<p className="text-[9px] font-bold text-mutedForeground truncate tracking-tight">
										{w.location_address}
									</p>
								</div>
							)}
						</button>
					))}
				</div>
			</div>

			{/* Main Operations Area */}
			<div className="flex-1 flex flex-col min-w-0 bg-background/5">
				{!selectedWarehouseId ? (
					<div className="h-full flex flex-col items-center justify-center text-center p-12 bg-background/20">
						<div className="h-32 w-32 rounded-3xl bg-card border border-border flex items-center justify-center text-mutedForeground/20 mb-8 shadow-sm">
							<WarehouseIcon size={64} strokeWidth={1} />
						</div>
						<h3 className="text-xl font-black text-foreground tracking-tight uppercase mb-2">
							Select Operations Node
						</h3>
						<p className="text-sm font-medium text-mutedForeground max-w-xs">
							Access centralized stock control, restock workflows, and
							transaction ledgers for a specific hub.
						</p>
					</div>
				) : (
					<div className="h-full flex flex-col overflow-hidden">
						<div className="px-4 sm:px-6 border-b border-border flex items-center justify-between h-12 bg-card shrink-0">
							<div className="flex h-full">
								{["inventory", "request_orders", "movement", "audit"].map(
									(tab) => (
										<button
											key={tab}
											onClick={() => setWarehouseSubTab(tab)}
											className={cn(
												"px-4 h-full text-[10px] font-black uppercase tracking-widest transition-all relative",
												warehouseSubTab === tab
													? "text-primary"
													: "text-mutedForeground hover:text-foreground",
											)}
										>
											{tab === "request_orders" ? "Restock Requests" : tab}
											{warehouseSubTab === tab && (
												<div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
											)}
										</button>
									),
								)}
							</div>
							<div className="flex gap-2 pr-2">
								{(isAdmin ||
									(isInventoryManager &&
										selectedWarehouse?.manager_id === currentManagerId)) && (
									<B.Button
										variant="secondary"
										className="h-9 px-4 text-[10px]"
										onClick={() => onOpenEditNode(selectedWarehouse)}
									>
										<Edit size={14} className="mr-2" />
										Node Config
									</B.Button>
								)}
								<B.Button
									variant="secondary"
									className="h-9 px-4 text-[10px]"
									onClick={onExportReport}
								>
									<Download size={14} className="mr-2" />
									Sync Report
								</B.Button>
							</div>
						</div>

						<div className="flex-1 overflow-hidden bg-background/5">
							{warehouseSubTab === "inventory" && (
								<div className="h-full flex flex-col">
									<div className="px-6 sm:px-9 py-4 border-b border-border flex items-center justify-between shrink-0">
										<UniversalTableHeader
											searchTerm={searchQuery}
											onSearchChange={setSearchQuery}
											onFilterClick={() =>
												setIsRegistryFilterOpen(!isRegistryFilterOpen)
											}
											onExportClick={onExportReport}
											onImportClick={onImportCsv}
											onAddClick={() =>
												openAddInventory(selectedWarehouseId!)
											}
											searchPlaceholder="Filter node resources..."
										/>
										<div className="flex items-center gap-4 ml-6 pl-6 border-l border-border">
											<label className="flex items-center gap-2 cursor-pointer group">
												<div
													className={cn(
														"h-4 w-4 rounded border transition-all flex items-center justify-center",
														showArchived
															? "bg-foreground border-foreground"
															: "border-border group-hover:border-mutedForeground",
													)}
													onClick={() => setShowArchived(!showArchived)}
												>
													{showArchived && (
														<Check size={10} className="text-background" />
													)}
												</div>
												<span className="text-[10px] font-black uppercase tracking-widest text-mutedForeground group-hover:text-foreground">
													Show Archived
												</span>
											</label>
										</div>
									</div>
									{isRegistryFilterOpen && (
										<div className="px-6 sm:px-9 py-4 border-b border-border bg-muted/20 shrink-0">
											<div className="flex flex-wrap items-end gap-4">
												<div className="min-w-[220px]">
													<label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-mutedForeground">
														Stock Status
													</label>
													<select
														value={statusFilter}
														onChange={(e) => setStatusFilter(e.target.value)}
														className="h-11 w-full rounded-2xl border border-border bg-card px-4 text-[11px] font-black uppercase text-foreground outline-none transition-colors focus:border-primary"
													>
														<option value="all">All Status</option>
														<option value="in_stock">In Stock</option>
														<option value="low">Low Stock</option>
														<option value="out">Out of Stock</option>
													</select>
												</div>
												<div className="min-w-[200px]">
													<label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-mutedForeground">
														Date Range
													</label>
													<div className="flex gap-2">
														<input
															type="date"
															value={startDate}
															onChange={(e) => setStartDate(e.target.value)}
															className="h-11 w-full rounded-2xl border border-border bg-card px-4 text-[11px] font-black uppercase text-foreground outline-none transition-colors focus:border-primary"
														/>
														<input
															type="date"
															value={endDate}
															onChange={(e) => setEndDate(e.target.value)}
															className="h-11 w-full rounded-2xl border border-border bg-card px-4 text-[11px] font-black uppercase text-foreground outline-none transition-colors focus:border-primary"
														/>
													</div>
												</div>
												<B.Button
													variant="secondary"
													onClick={() => {
														setStatusFilter("all");
														setSearchQuery("");
														setStartDate("");
														setEndDate("");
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
											inventoryRows={inventoryRows}
											selectedWarehouseId={selectedWarehouseId}
											isAdmin={isAdmin}
											isInventoryManager={isInventoryManager}
											onOpenEditModal={openEditProduct}
											onOpenRestockModal={openRestockModal}
											onDeleteProduct={handleArchiveProduct}
											onRestoreProduct={handleRestoreProduct}
											onApproveProduct={handleApproveProduct}
											onRejectProduct={handleRejectProduct}
											onOpenAddModal={() =>
												openAddProduct(selectedWarehouseId || undefined)
											}
											onSelect={onSelectProduct}
											loading={loading}
											currentPage={healthPage}
											onPageChange={onHealthPageChange}
											pageSize={healthPageSize}
											onPageSizeChange={onHealthPageSizeChange}
											totalPages={healthPagination?.total_pages}
										/>
									</div>
								</div>
							)}

							{warehouseSubTab === "request_orders" && (
								<div className="h-full flex flex-col">
									<div className="px-6 sm:px-9 py-4 border-b border-border flex items-center justify-between shrink-0">
										<UniversalTableHeader
											searchTerm={searchQuery}
											onSearchChange={setSearchQuery}
											onFilterClick={() =>
												setIsRegistryFilterOpen(!isRegistryFilterOpen)
											}
											searchPlaceholder="Filter requests..."
										/>
									</div>
									{isRegistryFilterOpen && (
										<div className="px-6 sm:px-9 py-4 border-b border-border bg-muted/20 shrink-0">
											<div className="flex flex-wrap items-end gap-4">
												<div className="min-w-[200px]">
													<label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-mutedForeground">
														Date Range
													</label>
													<div className="flex gap-2">
														<input
															type="date"
															value={startDate}
															onChange={(e) => setStartDate(e.target.value)}
															className="h-11 w-full rounded-2xl border border-border bg-card px-4 text-[11px] font-black uppercase text-foreground outline-none transition-colors focus:border-primary"
														/>
														<input
															type="date"
															value={endDate}
															onChange={(e) => setEndDate(e.target.value)}
															className="h-11 w-full rounded-2xl border border-border bg-card px-4 text-[11px] font-black uppercase text-foreground outline-none transition-colors focus:border-primary"
														/>
													</div>
												</div>
												<B.Button
													variant="secondary"
													onClick={() => {
														setSearchQuery("");
														setStartDate("");
														setEndDate("");
														setIsRegistryFilterOpen(false);
													}}
												>
													<RotateCcw size={14} className="mr-2" />
													Reset
												</B.Button>
											</div>
										</div>
									)}
									<div className="flex-1 p-6 sm:p-9 bg-background/5 overflow-auto custom-scrollbar">
									<DataTable
										data={restockRequests}
										isLoading={restockLoading}
										columns={[
											{
												header: "Request ID",
												accessorKey: "request_id",
												sortable: true,
												cell: ({ row }: any) => (
													<button
														type="button"
														className="font-mono text-[10px] font-black text-slate-400 tracking-tight hover:text-foreground"
														onClick={(e) => {
															e.stopPropagation();
															setSelectedRestock(row);
														}}
													>
														#{row.request_id?.slice(0, 8) || "N/A"}
													</button>
												),
											},
											{
												header: "Supplier",
												accessorKey: "supplier.supplier_name",
												sortable: true,
												cell: ({ row }: any) => (
													<span className="text-[10px] font-black text-slate-500 uppercase">
														{row.supplier?.supplier_name || "N/A"}
													</span>
												),
											},
											{
												header: "Warehouse",
												accessorKey: "warehouse_name",
												sortable: true,
												cell: ({ row }: any) => (
													<div className="flex flex-col">
														<span className="text-[10px] font-black text-foreground uppercase">
															{row.warehouse_name || "N/A"}
														</span>
														<span className="text-[9px] font-bold text-mutedForeground font-mono tracking-tight">
															ID: #{row.warehouse_id ?? "N/A"}
														</span>
													</div>
												),
											},
											{
												header: "Requested Resource",
												accessorKey: "product.product_name",
												sortable: true,
												cell: ({ row }: any) => (
													<div className="flex flex-col">
														<span className="text-[11px] font-black text-foreground uppercase">
															{row.product?.product_name || "Syncing..."}
														</span>
														<span className="text-[9px] font-bold text-mutedForeground font-mono tracking-tight">
															ID: #{row.product?.product_id}
														</span>
														<span className="text-[9px] font-bold text-mutedForeground font-mono tracking-tight">
															Inventory: #{row.inventory_id ?? "N/A"}
														</span>
													</div>
												),
											},
											{
												header: "Requested Units",
												accessorKey: "quantity",
												sortable: true,
												cell: ({ row }: any) => (
													<span className="font-black font-mono">
														{row.quantity}
													</span>
												),
											},
											{
												header: "Procurement Value",
												accessorKey: "amount",
												sortable: true,
												cell: ({ row }: any) => (
													<span className="font-black text-foreground">
														₱{row.amount?.toLocaleString()}
													</span>
												),
											},
											{
												header: "Requested By",
												accessorKey: "requested_by",
												sortable: true,
												cell: ({ row }: any) => (
													<span className="text-[10px] font-black text-foreground uppercase truncate max-w-[100px]">
														{row.requested_by}
													</span>
												),
											},
											{
												header: "Approval State",
												accessorKey: "status",
												sortable: true,
												cell: ({ row }: any) => (
													<span
														className={cn(
															"px-2.5 py-1 text-[9px] font-black uppercase tracking-widest rounded-md border",
															row.status === "approved"
																? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
																: row.status === "received"
																	? "bg-blue-500/10 text-blue-600 border-blue-500/20"
																	: row.status === "rejected"
																		? "bg-rose-500/10 text-rose-600 border-rose-500/20"
																		: "bg-amber-500/10 text-amber-600 border-amber-500/20",
														)}
													>
														{row.status}
													</span>
												),
											},
											{
												header: "Sync Timestamp",
												accessorKey: "created_at",
												sortable: true,
												cell: ({ row }: any) => (
													<span className="text-[10px] font-bold text-mutedForeground uppercase">
														{new Date(row.created_at).toLocaleDateString()}
													</span>
												),
											},
										]}
										onRowClick={(row) => setSelectedRestock(row)}
										renderExpandableRow={(row: any) => (
											<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 p-4">
												<div className="space-y-2">
													<p className="text-[9px] font-black text-mutedForeground uppercase tracking-widest">
														Operation Notes
													</p>
													<p className="text-xs font-medium text-foreground bg-background/50 p-3 rounded-xl border border-border/50">
														{row.notes || "No operational notes provided."}
													</p>
												</div>
												<div className="space-y-2">
													<p className="text-[9px] font-black text-mutedForeground uppercase tracking-widest">
														Admin Logic
													</p>
													<p className="text-xs font-medium text-foreground bg-background/50 p-3 rounded-xl border border-border/50">
														{row.admin_reason ||
															"Awaiting administrative review."}
													</p>
												</div>
												<div className="space-y-4">
													<div>
														<p className="text-[9px] font-black text-mutedForeground uppercase tracking-widest">
															Logistics Schedule
														</p>
														<p className="text-xs font-bold text-primary mt-1">
															{row.date_to_deliver
																? new Date(row.date_to_deliver).toLocaleString()
																: "TBD"}
														</p>
													</div>
													<div>
														<p className="text-[9px] font-black text-mutedForeground uppercase tracking-widest">
															Requestor Identity
														</p>
														<p className="text-[10px] font-mono font-bold text-foreground mt-1">
															{row.requestor_staff_id || "SYSTEM_DAEMON"}
														</p>
													</div>
												</div>
												<div className="space-y-4">
													<div>
														<p className="text-[9px] font-black text-mutedForeground uppercase tracking-widest">
															Last Sync Point
														</p>
														<p className="text-[10px] font-bold text-mutedForeground mt-1">
															{row.updated_at
																? new Date(row.updated_at).toLocaleString()
																: "INITIAL_SYNC"}
														</p>
													</div>
													{row.is_deleted && (
														<div className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
															<p className="text-[8px] font-black text-red-500 uppercase tracking-widest">
																Archived State
															</p>
															<p className="text-[10px] font-bold text-red-600 mt-0.5">
																By: {row.deleted_by || "System"} at{" "}
																{new Date(row.deleted_at).toLocaleString()}
															</p>
														</div>
													)}
												</div>
											</div>
										)}
										onRowIdCallback={(row) => row.request_id}
										externalSortConfig={{
											key: restockSort.sortBy,
											direction: restockSort.sortDirection,
										}}
										onSort={onRestockSort}
										className="bg-card rounded-2xl shadow-sm border border-border"
									/>
									</div>
								</div>
							)}

							{warehouseSubTab === "movement" && (
								<div className="h-full flex flex-col">
									<div className="px-6 sm:px-9 py-4 border-b border-border flex items-center justify-between shrink-0">
										<UniversalTableHeader
											searchTerm={searchQuery}
											onSearchChange={setSearchQuery}
											onFilterClick={() =>
												setIsRegistryFilterOpen(!isRegistryFilterOpen)
											}
											searchPlaceholder="Filter flux events..."
										/>
									</div>
									{isRegistryFilterOpen && (
										<div className="px-6 sm:px-9 py-4 border-b border-border bg-muted/20 shrink-0">
											<div className="flex flex-wrap items-end gap-4">
												<div className="min-w-[200px]">
													<label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-mutedForeground">
														Date Range
													</label>
													<div className="flex gap-2">
														<input
															type="date"
															value={startDate}
															onChange={(e) => setStartDate(e.target.value)}
															className="h-11 w-full rounded-2xl border border-border bg-card px-4 text-[11px] font-black uppercase text-foreground outline-none transition-colors focus:border-primary"
														/>
														<input
															type="date"
															value={endDate}
															onChange={(e) => setEndDate(e.target.value)}
															className="h-11 w-full rounded-2xl border border-border bg-card px-4 text-[11px] font-black uppercase text-foreground outline-none transition-colors focus:border-primary"
														/>
													</div>
												</div>
												<B.Button
													variant="secondary"
													onClick={() => {
														setSearchQuery("");
														setStartDate("");
														setEndDate("");
														setIsRegistryFilterOpen(false);
													}}
												>
													<RotateCcw size={14} className="mr-2" />
													Reset
												</B.Button>
											</div>
										</div>
									)}
									<div className="flex-1 p-6 sm:p-9 bg-background/5 overflow-auto custom-scrollbar">
									<DataTable
										data={transactions}
										isLoading={loading || restockLoading}
										currentPage={historyPage}
										onPageChange={onHistoryPageChange}
										pageSize={historyPageSize}
										onPageSizeChange={onHistoryPageSizeChange}
										totalPages={historyPagination?.total_pages}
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
															ID: #{row.product?.product_id}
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
								</div>
							)}

							{warehouseSubTab === "audit" && (
								<div className="h-full p-6 sm:p-9 bg-background/5 overflow-auto custom-scrollbar">
									<DataTable
										data={auditLogs}
										isLoading={auditLoading}
										columns={[
											{
												header: "TIMEDATE",
												accessorKey: "created_at",
												cell: ({ row }: any) => (
													<span className="text-[10px] font-bold text-slate-500 uppercase">
														{new Date(row.created_at).toLocaleString()}
													</span>
												),
											},
											{
												header: "RECORD ID",
												accessorKey: "record_id",
												cell: ({ row }: any) => (
													<span className="font-mono text-[10px] font-black text-blue-500 uppercase tracking-tight">
														#{row.record_id}
													</span>
												),
											},
											{
												header: "ACTION",
												accessorKey: "action",
												cell: ({ row }: any) => (
													<span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest">
														{row.action}
													</span>
												),
											},
											{
												header: "PERFORMED_BY",
												accessorKey: "performed_by",
												cell: ({ row }: any) => (
													<span className="text-[11px] font-black text-slate-900 uppercase">
														{row.performed_by || "SYSTEM_DAEMON"}
													</span>
												),
											},
										]}
										onRowClick={onSelectAuditLog}
										className="bg-white rounded-2xl shadow-sm border border-slate-100"
									/>
								</div>
							)}
						</div>
					</div>
				)}
			</div>

			<RightDrawer
				isOpen={!!selectedRestock}
				onClose={() => setSelectedRestock(null)}
				title="Procurement Detail"
				description="Administrative oversight for resource replenishment."
			>
				{selectedRestock && (
					<div className="space-y-8">
						<div className="p-6 bg-muted/20 border border-border rounded-2xl flex flex-col items-center text-center">
							<div className="h-16 w-16 rounded-2xl bg-card border border-border flex items-center justify-center text-primary mb-4 shadow-sm">
								<Plus size={32} />
							</div>
							<h4 className="text-lg font-black text-foreground uppercase tracking-tight">
								{selectedRestock.product?.product_name ||
									"Refining Resource..."}
							</h4>
							<p className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground mt-1">
								Request_ID: #{selectedRestock.request_id?.slice(0, 8)}
							</p>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="p-4 bg-card border border-border rounded-xl">
								<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-1">
									Target Units
								</span>
								<span className="text-sm font-black text-foreground font-mono">
									{selectedRestock.quantity} UNITS
								</span>
							</div>
							<div className="p-4 bg-card border border-border rounded-xl">
								<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-1">
									Settlement Value
								</span>
								<span className="text-sm font-black text-foreground">
									₱{selectedRestock.amount?.toLocaleString()}
								</span>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="p-4 bg-card border border-border rounded-xl">
								<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-1">
									Inventory Ref
								</span>
								<span className="text-sm font-black text-foreground font-mono">
									#
									{selectedRestock.inventory_id ??
										selectedRestock.inventoryId ??
										"N/A"}
								</span>
							</div>
							<div className="p-4 bg-card border border-border rounded-xl">
								<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-1">
									Warehouse Ref
								</span>
								<span className="text-sm font-black text-foreground font-mono">
									#
									{selectedRestock.warehouse_id ??
										selectedRestock.warehouseId ??
										"N/A"}
								</span>
							</div>
						</div>

						<div className="space-y-4">
							<h5 className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
								Logistics Context
							</h5>
							<div className="space-y-3">
								<div className="flex justify-between items-center text-[11px]">
									<span className="font-bold text-mutedForeground uppercase">
										Supplier
									</span>
									<span className="font-black text-foreground uppercase text-right">
										{selectedRestock.supplier?.supplier_name}
									</span>
								</div>
								<div className="flex justify-between items-center text-[11px]">
									<span className="font-bold text-mutedForeground uppercase">
										Product
									</span>
									<span className="font-black text-foreground uppercase text-right">
										{selectedRestock.product?.product_name ?? "Unknown Product"}
									</span>
								</div>
								<div className="flex justify-between items-center text-[11px]">
									<span className="font-bold text-mutedForeground uppercase">
										Inventory ID
									</span>
									<span className="font-black text-foreground uppercase text-right font-mono">
										#
										{selectedRestock.inventory_id ??
											selectedRestock.inventoryId ??
											"N/A"}
									</span>
								</div>
								<div className="flex justify-between items-center text-[11px]">
									<span className="font-bold text-mutedForeground uppercase">
										Warehouse ID
									</span>
									<span className="font-black text-foreground uppercase text-right font-mono">
										#
										{selectedRestock.warehouse_id ??
											selectedRestock.warehouseId ??
											"N/A"}
									</span>
								</div>
								<div className="flex justify-between items-center text-[11px]">
									<span className="font-bold text-mutedForeground uppercase">
										Status
									</span>
									<span
										className={cn(
											"px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest",
											selectedRestock.status === "approved"
												? "bg-emerald-500 text-white"
												: selectedRestock.status === "received"
													? "bg-blue-500 text-white"
													: selectedRestock.status === "rejected"
														? "bg-rose-500 text-white"
														: "bg-amber-500 text-white",
										)}
									>
										{selectedRestock.status}
									</span>
								</div>
							</div>
						</div>

						<div className="pt-6 border-t border-border flex flex-col gap-3">
							{isAdmin && selectedRestock.status === "pending" && (
								<>
									<B.Button
										variant="primary"
										onClick={() => {
											handleApproveRestock(selectedRestock.request_id);
											setSelectedRestock(null);
										}}
										className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]"
									>
										Approve_ replenishment
									</B.Button>
									<B.Button
										variant="danger"
										onClick={() => {
											handleRejectRestock(selectedRestock.request_id);
											setSelectedRestock(null);
										}}
										className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]"
									>
										Reject_ Request
									</B.Button>
								</>
							)}

							{(isAdmin || isInventoryManager) &&
								selectedRestock.status === "approved" && (
									<B.Button
										variant="primary"
										onClick={() => {
											handleDeliverRestock(selectedRestock);
											setSelectedRestock(null);
										}}
										disabled={
											selectedRestock.status === "received" ||
											selectedRestock.purchase_order_status === "Received" ||
											selectedRestock.purchaseOrderStatus === "Received" ||
											selectedRestock.purchase_order_status === 2 ||
											selectedRestock.purchaseOrderStatus === 2 ||
											selectedRestock.purchase_order_status === "2" ||
											selectedRestock.purchaseOrderStatus === "2"
										}
										className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]"
									>
										{selectedRestock.status === "received" ||
										selectedRestock.purchase_order_status === "Received" ||
										selectedRestock.purchaseOrderStatus === "Received" ||
										selectedRestock.purchase_order_status === 2 ||
										selectedRestock.purchaseOrderStatus === 2 ||
										selectedRestock.purchase_order_status === "2" ||
										selectedRestock.purchaseOrderStatus === "2"
											? "Already_ Received"
											: "Mark_ As_ Received"}
									</B.Button>
								)}

							{isAdmin && selectedRestock.status !== "received" && (
								<B.Button
									variant="secondary"
									onClick={() => {
										handleApproveRestock(selectedRestock.request_id);
										setSelectedRestock(null);
									}}
									className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]"
								>
									Admin_ Approve Now
								</B.Button>
							)}

							<B.Button
								variant="secondary"
								onClick={() => setSelectedRestock(null)}
								className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]"
							>
								Close_ Panel
							</B.Button>
						</div>
					</div>
				)}
			</RightDrawer>
		</div>
	);
}
