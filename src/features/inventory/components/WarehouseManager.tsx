import { useState, useEffect } from "react";
import {
	faWarehouse,
	faChevronLeft,
	faChevronRight,
	faPlus,
	faMagnifyingGlass,
	faPencil,
	faDownload,
	faRotateLeft,
	faCheck,
	faBox,
	faClipboardList,
	faChartLine,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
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
	onOpenAddWarehouse: () => void;
	onOpenEditWarehouse: (warehouse: any) => void;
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
	inventorySearchQuery: string;
	setInventorySearchQuery: (q: string) => void;
	warehouseSearchQuery: string;
	setWarehouseSearchQuery: (q: string) => void;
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
	handleApproveRestock: (
		id: string,
		paymentMethod?: number,
		scheduledDate?: string,
		adminNotes?: string,
	) => void;
	handleRejectRestock: (id: string, adminNotes?: string) => void;
	handleDeliverRestock: (request: any) => void;
	onSelectProduct: (p: any) => void;
	onSelectAuditLog: (l: any) => void;
	onVerifyStock?: (id: string) => void;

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
	stockThresholdPercent?: number;
}

export default function WarehouseManager({
	initialSubTab = "inventory",
	warehouses,
	selectedWarehouseId,
	setSelectedWarehouseId,
	isAdmin,
	isInventoryManager,
	user,
	onOpenAddWarehouse,
	onOpenEditWarehouse,
	onExportReport,
	onImportCsv,
	inventoryRows,
	restockRequests,
	transactions,
	auditLogs,
	loading,
	restockLoading,
	auditLoading,
	inventorySearchQuery,
	setInventorySearchQuery,
	warehouseSearchQuery,
	setWarehouseSearchQuery,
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
	onVerifyStock,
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
	stockThresholdPercent = 0.15,
}: WarehouseManagerProps) {
	const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
	const [warehouseSubTab, setWarehouseSubTab] = useState(initialSubTab);
	const [isRegistryFilterOpen, setIsRegistryFilterOpen] = useState(false);
	const [selectedRestock, setSelectedRestock] = useState<any>(null);
	const [selectedPaymentMethod, setSelectedPaymentMethod] =
		useState<string>("0");
	const [selectedScheduledDate, setSelectedScheduledDate] =
		useState<string>("");
	const [adminNotes, setAdminNotes] = useState<string>("");

	useEffect(() => {
		if (selectedRestock) {
			setSelectedScheduledDate(
				selectedRestock.scheduled_date || selectedRestock.target_date || "",
			);
			setAdminNotes(selectedRestock.admin_notes || "");
		}
	}, [selectedRestock]);

	useEffect(() => {
		setWarehouseSubTab(initialSubTab);
	}, [initialSubTab]);

	const selectedWarehouse = warehouses.find(
		(w) => w.warehouse_id === selectedWarehouseId,
	);
	const currentManagerId = user?.staff_id;

	const filteredWarehouses = warehouses.filter((w) => {
		const term = warehouseSearchQuery.toLowerCase().trim();
		if (!term) return true;
		return (
			w.warehouse_name?.toLowerCase().includes(term) ||
			w.location_address?.toLowerCase().includes(term)
		);
	});

	return (
		<div
			className={cn(
				"flex flex-col lg:flex-row h-full overflow-hidden transition-all duration-300",
				isSidebarCollapsed ? "gap-0" : "",
			)}
		>
			{/* Warehouse Sidebar */}
			<div
				className={cn(
					"border-r border-border flex-col bg-background/40 shrink-0 transition-all duration-300",
					!selectedWarehouseId ? "flex" : "hidden lg:flex",
					isSidebarCollapsed ? "w-20" : "w-full lg:w-72",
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
								Active Warehouses
							</h4>
						)}
						<button
							onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
							className={cn(
								"h-8 w-8 rounded-lg bg-muted text-mutedForeground flex items-center justify-center hover:bg-border transition-colors",
								isSidebarCollapsed &&
									"z-10 border border-border shadow-sm bg-card",
							)}
						>
							{isSidebarCollapsed ? (
								<FontAwesomeIcon
									icon={faChevronRight}
									style={{ fontSize: "14px" }}
								/>
							) : (
								<FontAwesomeIcon
									icon={faChevronLeft}
									style={{ fontSize: "14px" }}
								/>
							)}
						</button>
						{!isSidebarCollapsed && isAdmin && (
							<button
								onClick={onOpenAddWarehouse}
								className="hover:text-primary ml-2"
							>
								<FontAwesomeIcon icon={faPlus} style={{ fontSize: "14px" }} />
							</button>
						)}
					</div>
					{!isSidebarCollapsed && (
						<div className="relative">
							<FontAwesomeIcon
								icon={faMagnifyingGlass}
								style={{ fontSize: "14px" }}
								className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedForeground/60"
							/>
							<input
								type="text"
								placeholder="Filter warehouses..."
								className="w-full h-10 pl-9 pr-4 rounded-xl border border-border bg-background/50 text-[11px] font-bold outline-none focus:border-primary"
								value={warehouseSearchQuery}
								onChange={(e) => setWarehouseSearchQuery(e.target.value)}
							/>
						</div>
					)}
				</div>
				<div className="flex-1 overflow-auto p-2.5 space-y-2 custom-scrollbar">
					{filteredWarehouses.map((w) => (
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
								<FontAwesomeIcon
									icon={faWarehouse}
									style={{ fontSize: "18px" }}
								/>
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
							<FontAwesomeIcon
								icon={faWarehouse}
								style={{ fontSize: "64px" }}
							/>
						</div>
						<h3 className="text-xl font-black text-foreground tracking-tight uppercase mb-2">
							Select Hub
						</h3>
						<p className="text-sm font-medium text-mutedForeground max-w-xs">
							Access centralized stock control, restock workflows, and
							transaction ledgers for a specific hub.
						</p>
					</div>
				) : (
					<div className="h-full flex flex-col overflow-hidden">
						<div className="px-2 sm:px-4 border-b border-border flex flex-wrap items-center justify-between min-h-[2.5rem] h-auto py-1 sm:py-0 bg-card shrink-0">
							<div className="flex flex-wrap h-full items-center">
								<button
									onClick={() => setSelectedWarehouseId(null)}
									className="lg:hidden p-2 mr-2 text-slate-500 hover:text-primary transition-colors"
									title="Back to Hubs"
								>
									<FontAwesomeIcon icon={faChevronLeft} />
								</button>
								{["inventory", "request_orders", "movement"].map((tab) => (
									<button
										key={tab}
										onClick={() => setWarehouseSubTab(tab)}
										className={cn(
											"px-4 h-full transition-all relative flex items-center justify-center",
											warehouseSubTab === tab
												? "text-primary"
												: "text-slate-500 hover:text-slate-900",
										)}
										title={
											tab === "request_orders"
												? "Restock"
												: tab === "inventory"
													? "Stock"
													: "Movement"
										}
									>
										{tab === "request_orders" ? (
											<FontAwesomeIcon
												icon={faClipboardList}
												style={{ fontSize: "18px" }}
											/>
										) : tab === "inventory" ? (
											<FontAwesomeIcon
												icon={faBox}
												style={{ fontSize: "18px" }}
											/>
										) : (
											<FontAwesomeIcon
												icon={faChartLine}
												style={{ fontSize: "18px" }}
											/>
										)}
										{warehouseSubTab === tab && (
											<div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
										)}
									</button>
								))}
							</div>
							<div className="flex gap-2 pr-2">
								{(isAdmin ||
									(isInventoryManager &&
										selectedWarehouse?.manager_id === currentManagerId)) && (
									<B.IconButton
										className="h-9 w-9"
										onClick={() => onOpenEditWarehouse(selectedWarehouse)}
										title="Configure Hub"
									>
										<FontAwesomeIcon
											icon={faPencil}
											style={{ fontSize: "16px" }}
										/>
									</B.IconButton>
								)}
							</div>
						</div>

						<div className="flex-1 overflow-hidden bg-background/5">
							{warehouseSubTab === "inventory" && (
								<div className="h-full flex flex-col">
									<div className="px-6 sm:px-9 py-4 border-b border-border flex items-center justify-between shrink-0">
										<UniversalTableHeader
											searchTerm={inventorySearchQuery}
											onSearchChange={setInventorySearchQuery}
											onFilterClick={() =>
												setIsRegistryFilterOpen(!isRegistryFilterOpen)
											}
											onExportClick={onExportReport}
											onImportClick={onImportCsv}
											onAddClick={() => openAddInventory(selectedWarehouseId!)}
											searchPlaceholder="Search product, qty, or status..."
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
														<FontAwesomeIcon
															icon={faCheck}
															style={{ fontSize: "10px" }}
															className="text-background"
														/>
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
												<B.IconButton
													onClick={() => {
														setStatusFilter("all");
														setInventorySearchQuery("");
														setStartDate("");
														setEndDate("");
														setIsRegistryFilterOpen(false);
													}}
													title="Reset Filters"
												>
													<FontAwesomeIcon
														icon={faRotateLeft}
														style={{ fontSize: "16px" }}
													/>
												</B.IconButton>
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
											onVerifyStock={onVerifyStock}
											loading={loading}
											currentPage={healthPage}
											onPageChange={onHealthPageChange}
											pageSize={healthPageSize}
											onPageSizeChange={onHealthPageSizeChange}
											totalPages={healthPagination?.total_pages}
											stockThresholdPercent={stockThresholdPercent}
										/>
									</div>
								</div>
							)}

							{warehouseSubTab === "request_orders" && (
								<div className="h-full flex flex-col">
									<div className="px-6 sm:px-9 py-4 border-b border-border flex items-center justify-between shrink-0">
										<UniversalTableHeader
											searchTerm={inventorySearchQuery}
											onSearchChange={setInventorySearchQuery}
											onFilterClick={() =>
												setIsRegistryFilterOpen(!isRegistryFilterOpen)
											}
											onExportClick={onExportReport}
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
														setInventorySearchQuery("");
														setStartDate("");
														setEndDate("");
														setIsRegistryFilterOpen(false);
													}}
												>
													<FontAwesomeIcon
														icon={faRotateLeft}
														style={{ fontSize: "14px" }}
														className="mr-2"
													/>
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
													header: "Requested Resource",
													accessorKey: "product.product_name",
													sortable: true,
													cell: ({ row }: any) => (
														<div className="flex flex-col">
															<span className="text-[11px] font-black text-foreground uppercase">
																{row.product?.product_name || "Syncing..."}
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
													header: "Scheduled Date",
													accessorKey: "scheduled_date",
													sortable: true,
													cell: ({ row }: any) => {
														const scheduledDate =
															row.scheduled_date || row.target_date;
														const isDelayed =
															scheduledDate &&
															new Date(scheduledDate) < new Date() &&
															row.status !== "received" &&
															row.status !== "rejected";

														return (
															<div className="flex flex-col gap-1">
																<span
																	className={cn(
																		"text-[10px] font-black uppercase",
																		isDelayed
																			? "text-rose-600"
																			: "text-blue-600",
																	)}
																>
																	{scheduledDate
																		? new Date(
																				scheduledDate,
																			).toLocaleDateString()
																		: "TBD"}
																</span>
																{isDelayed && (
																	<span className="text-[8px] font-black text-rose-500 uppercase tracking-tighter animate-pulse">
																		Delayed / Late
																	</span>
																)}
															</div>
														);
													},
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
											searchTerm={inventorySearchQuery}
											onSearchChange={setInventorySearchQuery}
											onFilterClick={() =>
												setIsRegistryFilterOpen(!isRegistryFilterOpen)
											}
											onExportClick={onExportReport}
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
														setInventorySearchQuery("");
														setStartDate("");
														setEndDate("");
														setIsRegistryFilterOpen(false);
													}}
												>
													<FontAwesomeIcon
														icon={faRotateLeft}
														style={{ fontSize: "14px" }}
														className="mr-2"
													/>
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
													header: "Ref ID",
													accessorKey: "reference_id",
													cell: ({ row }: any) => (
														<span className="font-mono text-[10px] font-black text-slate-400">
															#
															{row.reference_id ||
																row.transaction_id?.slice(0, 8)}
														</span>
													),
												},
												{
													header: "Inventory ID",
													accessorKey: "inventory_id",
													cell: ({ row }: any) => (
														<span className="font-mono text-[10px] font-black text-blue-500/60">
															{row.inventory_id || "N/A"}
														</span>
													),
												},
												{
													header: "Resource",
													accessorKey: "product.product_name",
													cell: ({ row }: any) => (
														<div className="flex flex-col text-slate-900">
															<span className="text-[11px] font-black uppercase">
																{row.product?.product_name || "Unknown"}
															</span>
														</div>
													),
												},
												{
													header: "Movement",
													accessorKey: "transaction_type",
													cell: ({ row }: any) => {
														const isVoided =
															row.is_deleted ||
															row.is_archived ||
															row.isArchived;
														return (
															<span
																className={cn(
																	"px-2 py-0.5 text-[9px] font-black uppercase tracking-widest rounded border",
																	isVoided
																		? "bg-slate-100 text-slate-400 border-slate-200"
																		: row.transaction_type === "restock" ||
																			  row.transaction_type === "return"
																			? "bg-emerald-50 text-emerald-600 border-emerald-100"
																			: row.transaction_type === "sale"
																				? "bg-blue-50 text-blue-600 border-blue-100"
																				: row.transaction_type === "adjustment"
																					? "bg-amber-50 text-amber-600 border-amber-100"
																					: "bg-orange-50 text-orange-600 border-orange-100",
																)}
															>
																{isVoided ? "VOIDED" : row.transaction_type}
															</span>
														);
													},
												},
												{
													header: "In",
													accessorKey: "in",
													cell: ({ row }: any) => (
														<span className="font-mono font-black text-emerald-500">
															{row.quantity_change > 0
																? `+${row.quantity_change}`
																: "-"}
														</span>
													),
												},
												{
													header: "Out",
													accessorKey: "out",
													cell: ({ row }: any) => (
														<span className="font-mono font-black text-rose-500">
															{row.quantity_change < 0
																? Math.abs(row.quantity_change)
																: "-"}
														</span>
													),
												},
												{
													header: "Timestamp",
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
								<FontAwesomeIcon icon={faPlus} style={{ fontSize: "32px" }} />
							</div>
							<h4 className="text-lg font-black text-foreground uppercase tracking-tight">
								{selectedRestock.product?.product_name ||
									"Refining Resource..."}
							</h4>
							<p className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground mt-1">
								Request_ID: #{selectedRestock.request_id?.slice(0, 8)}
							</p>
							{selectedRestock.target_date && (
								<div className="mt-3 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
									<p className="text-[9px] font-black uppercase tracking-widest text-blue-600">
										Target:{" "}
										{new Date(selectedRestock.target_date).toLocaleDateString()}
									</p>
								</div>
							)}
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
								{selectedRestock.target_date && (
									<div className="flex justify-between items-center text-[11px]">
										<span className="font-bold text-mutedForeground uppercase">
											Target Date
										</span>
										<span className="font-black text-blue-600 uppercase text-right">
											{new Date(
												selectedRestock.target_date,
											).toLocaleDateString()}
										</span>
									</div>
								)}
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

						{selectedRestock.admin_notes && (
							<div className="p-4 bg-muted/30 border border-border rounded-xl space-y-2">
								<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground">
									Admin Notes
								</span>
								<p className="text-xs font-bold text-foreground leading-relaxed">
									{selectedRestock.admin_notes}
								</p>
							</div>
						)}

						{isAdmin && selectedRestock.status === "pending" && (
							<div className="space-y-4 pt-6 border-t border-border">
								<h5 className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
									Financial Configuration
								</h5>
								<div className="space-y-2">
									<label className="ml-1 block text-[10px] font-black uppercase tracking-widest text-slate-400">
										Payment Method for PO
									</label>
									<select
										value={selectedPaymentMethod}
										onChange={(e) => setSelectedPaymentMethod(e.target.value)}
										className="w-full h-12 px-4 border border-border rounded-2xl bg-card text-[11px] font-black uppercase outline-none focus:border-primary transition-colors"
									>
										<option value="0">Cash</option>
										<option value="3">Credit</option>
										<option value="1">Card</option>
										<option value="2">Online</option>
									</select>
								</div>
								<div className="space-y-2">
									<label className="ml-1 block text-[10px] font-black uppercase tracking-widest text-slate-400">
										Scheduled Delivery Date
									</label>
									<input
										type="date"
										value={selectedScheduledDate}
										onChange={(e) => setSelectedScheduledDate(e.target.value)}
										className="w-full h-12 px-4 border border-border rounded-2xl bg-card text-[11px] font-black uppercase outline-none focus:border-primary transition-colors"
									/>
								</div>
								<div className="space-y-2">
									<label className="ml-1 block text-[10px] font-black uppercase tracking-widest text-slate-400">
										Admin Notes / Rejection Reason
									</label>
									<textarea
										value={adminNotes}
										onChange={(e) => setAdminNotes(e.target.value)}
										placeholder="Add a reason for approval/rejection..."
										className="w-full h-32 px-4 py-3 border border-border rounded-2xl bg-card text-[11px] font-bold outline-none focus:border-primary transition-colors resize-none"
									/>
								</div>
							</div>
						)}

						<div className="pt-6 border-t border-border flex flex-col gap-3">
							{isAdmin && selectedRestock.status === "pending" && (
								<div className="flex gap-3">
									<B.Button
										variant="primary"
										className="flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] bg-emerald-600 hover:bg-emerald-700 border-none"
										onClick={() => {
											handleApproveRestock(
												selectedRestock.request_id,
												Number(selectedPaymentMethod),
												selectedScheduledDate,
												adminNotes,
											);
											setSelectedRestock(null);
										}}
									>
										Approve Replenishment
									</B.Button>
									<B.Button
										variant="danger"
										className="flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em]"
										onClick={() => {
											handleRejectRestock(
												selectedRestock.request_id,
												adminNotes,
											);
											setSelectedRestock(null);
										}}
									>
										Reject Request
									</B.Button>
								</div>
							)}

							{(isAdmin || isInventoryManager) &&
								selectedRestock.status === "approved" &&
								!(
									selectedRestock.status === "received" ||
									selectedRestock.purchase_order_status === "received"
								) && (
									<B.Button
										variant="primary"
										onClick={() => {
											handleDeliverRestock(selectedRestock);
											setSelectedRestock(null);
										}}
										className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]"
									>
										Mark As Received
									</B.Button>
								)}

							<B.Button
								variant="secondary"
								onClick={() => setSelectedRestock(null)}
								className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em]"
							>
								Close Panel
							</B.Button>
						</div>
					</div>
				)}
			</RightDrawer>
		</div>
	);
}
