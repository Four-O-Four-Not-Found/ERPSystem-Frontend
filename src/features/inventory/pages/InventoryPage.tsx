import { useState, useMemo } from "react";
import { Box, History, Activity, Bell, Check, X } from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { ProductView } from "../../../core/types/inventory";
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
	useUploadWarehousesCsvMutation,
	useGetInventoryHistoryQuery,
	useGetRestockRequestsQuery,
	useUpdateRestockRequestStatusMutation,
} from "../api/inventoryApi";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn, formatCurrencyValue } from "../../../app/components/ui/utils";

export default function GlobalInventoryHub() {
	const { user } = useAuth();
	const [selectedProduct, setSelectedProduct] = useState<ProductView | null>(
		null,
	);
	const [isRegistryFilterOpen, setIsRegistryFilterOpen] = useState(false);
	const [isProductImportOpen, setIsProductImportOpen] = useState(false);
	const [isWarehouseImportOpen, setIsWarehouseImportOpen] = useState(false);

	const [uploadProductsCsv, { isLoading: isUploadingProducts }] =
		useUploadProductsCsvMutation();
	const [uploadWarehousesCsv, { isLoading: isUploadingWarehouses }] =
		useUploadWarehousesCsvMutation();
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
		suppliers,
		warehouseValuations,
	} = useInventoryPage();

	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";

	const [activeTab, setActiveTab] = useState("overview");
	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "products",
	});

	// Real inventory transactions from DB
	const { data: transactionsPaged, isLoading: transactionsLoading } =
		useGetInventoryHistoryQuery({ pageNumber: 1, pageSize: 50 });
	const transactions = transactionsPaged?.data ?? [];

	// Real restock requests from DB
	const { data: restockPaged, isLoading: restockLoading } =
		useGetRestockRequestsQuery({ pageNumber: 1, pageSize: 50 });
	const restockRequests = restockPaged?.data ?? [];
	const [updateRestockStatus] = useUpdateRestockRequestStatusMutation();

	const handleApproveRestock = async (id: string) => {
		await updateRestockStatus({
			id,
			status: "approved",
			adminReason: "Approved by Admin",
		});
	};

	const handleRejectRestock = async (id: string) => {
		await updateRestockStatus({
			id,
			status: "rejected",
			adminReason: "Declined by Admin",
		});
	};

	const stockSummaryData = useMemo(
		() => [
			{
				category: "In Stock Assets",
				count: inventoryHealth.filter((p) => p.health_status === "in_stock")
					.length,
				status: "OPTIMAL",
			},
			{
				category: "Low Stock Criticality",
				count: inventoryHealth.filter((p) => p.health_status === "low_stock")
					.length,
				status: "WARNING",
			},
			{
				category: "Stock Outage",
				count: inventoryHealth.filter((p) => p.health_status === "out_of_stock")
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

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: Box,
			content: (
				<div className="p-5 overflow-auto h-full custom-scrollbar bg-slate-50/20">
					<DataTable
						data={stockSummaryData}
						columns={[
							{ header: "Resource Category", accessorKey: "category" },
							{
								header: "Node Count",
								accessorKey: "count",
								cell: ({ row }: any) => (
									<span className="font-black text-slate-900">{row.count}</span>
								),
							},
							{
								header: "System Status",
								accessorKey: "status",
								cell: ({ row }: any) => (
									<span
										className={cn(
											"text-[10px] font-black uppercase tracking-widest",
											row.status === "OPTIMAL"
												? "text-emerald-500"
												: row.status === "WARNING"
													? "text-amber-500"
													: row.status === "CRITICAL"
														? "text-rose-500"
														: "text-slate-400",
										)}
									>
										{row.status}
									</span>
								),
							},
						]}
						className="border-none shadow-none"
					/>

					{/* Warehouse Strategic Assets Section */}
					<div className="mt-8 mb-4 px-1">
						<h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4 flex items-center gap-2">
							Warehouse Node Valuations
							<div className="h-px flex-1 bg-slate-100" />
						</h4>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{warehouseValuations.map((w: any) => (
								<div
									key={w.warehouse_id}
									className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all group"
								>
									<div className="flex items-center justify-between mb-4">
										<div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
											<Box size={20} />
										</div>
										<div className="text-right">
											<p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">
												Total Assets
											</p>
											<p className="text-sm font-black text-slate-900">
												₱{w.monetary_value.toLocaleString()}
											</p>
										</div>
									</div>
									<h5 className="text-xs font-black uppercase tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
										{w.warehouse_name}
									</h5>
									<div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-4">
										<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
											Items Cataloged
										</span>
										<span className="text-xs font-black text-slate-600">
											{w.total_items} (Units)
										</span>
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			),
		},
		{
			id: "stocks",
			label: "Master Registry",
			icon: History,
			content: (
				<div className="flex flex-col h-full">
					<div className="px-8 py-4 border-b border-slate-50">
						<UniversalTableHeader
							searchTerm={searchQuery}
							onSearchChange={setSearchQuery}
							onFilterClick={() =>
								setIsRegistryFilterOpen((current) => !current)
							}
							onExportClick={handleExportPDF}
							onImportClick={() => setIsProductImportOpen(true)}
							onAddClick={openAddModal}
							searchPlaceholder="Filter SKU or Item Name..."
						/>
						{isRegistryFilterOpen && (
							<div className="mt-3 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
								<div className="min-w-[200px]">
									<label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
										Stock Status
									</label>
									<select
										value={statusFilter}
										onChange={(e) => setStatusFilter(e.target.value)}
										className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-xs font-black uppercase tracking-widest text-slate-700 outline-none transition-colors focus:border-blue-400"
									>
										<option value="all">All Statuses</option>
										<option value="in_stock">In Stock</option>
										<option value="low">Low Stock</option>
										<option value="out">Out of Stock</option>
									</select>
								</div>
								<button
									type="button"
									onClick={() => setStatusFilter("all")}
									className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-[11px] font-black uppercase tracking-widest text-slate-500 transition-colors hover:border-slate-300 hover:text-slate-700"
								>
									Reset Filter
								</button>
							</div>
						)}
					</div>
					<div className="flex-1 min-h-0">
						<InventoryTable
							products={filteredProducts}
							isAdmin={isAdmin}
							isInventoryManager={isInventoryManager}
							onOpenEditModal={(p) => {
								setSelectedProduct(p);
								openEditModal(p);
							}}
							onOpenRestockModal={(p) => openRestockModal(p)}
							onDeleteProduct={() => {}}
							onOpenAddModal={openAddModal}
							onSelect={(p) => setSelectedProduct(p)}
							loading={loading}
						/>
					</div>
				</div>
			),
		},
		{
			id: "transactions",
			label: "Movement Pipeline",
			icon: Activity,
			content: (
				<div className="h-full p-8 bg-slate-50/20">
					<DataTable
						data={transactions}
						isLoading={transactionsLoading}
						columns={[
							{
								header: "Txn ID",
								accessorKey: "transaction_id",
								cell: ({ row }: any) => (
									<span className="font-mono text-xs font-black text-slate-400">
										#{row.transaction_id}
									</span>
								),
							},
							{
								header: "Product ID",
								accessorKey: "product_id",
								cell: ({ row }: any) => (
									<span className="font-bold text-slate-900">
										{row.product_id}
									</span>
								),
							},
							{ header: "Warehouse", accessorKey: "warehouse_id" },
							{
								header: "Type",
								accessorKey: "transaction_type",
								cell: ({ row }: any) => (
									<span
										className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-widest rounded border ${
											row.transaction_type === "restock"
												? "bg-emerald-50 text-emerald-600 border-emerald-100"
												: row.transaction_type === "sale"
													? "bg-blue-50 text-blue-600 border-blue-100"
													: "bg-orange-50 text-orange-600 border-orange-100"
										}`}
									>
										{row.transaction_type}
									</span>
								),
							},
							{
								header: "Qty Change",
								accessorKey: "quantity_change",
								cell: ({ row }: any) => (
									<span
										className={`font-mono text-xs font-black ${row.quantity_change > 0 ? "text-emerald-500" : "text-rose-500"}`}
									>
										{row.quantity_change > 0
											? `+${row.quantity_change}`
											: row.quantity_change}
									</span>
								),
							},
							{ header: "Ref ID", accessorKey: "reference_id" },
							{
								header: "Date",
								accessorKey: "created_at",
								cell: ({ row }: any) => (
									<span className="text-xs text-slate-500">
										{new Date(
											row.created_at || row.transaction_date,
										).toLocaleString()}
									</span>
								),
							},
						]}
						className="bg-white rounded-xl shadow-sm border border-slate-100"
					/>
				</div>
			),
		},
		{
			id: "restock",
			label: "Restock Queue",
			icon: Bell,
			content: (
				<div className="h-full p-8 bg-slate-50/20">
					<DataTable
						data={restockRequests}
						isLoading={restockLoading}
						columns={[
							{
								header: "Req ID",
								accessorKey: "request_id",
								cell: ({ row }: any) => (
									<span className="font-mono text-xs font-black text-slate-900">
										{row.request_id}
									</span>
								),
							},
							{ header: "Product", accessorKey: "product_id" },
							{
								header: "Qty",
								accessorKey: "quantity",
								cell: ({ row }: any) => (
									<span className="font-bold font-mono">{row.quantity}</span>
								),
							},
							{
								header: "Amount",
								accessorKey: "amount",
								cell: ({ row }: any) => (
									<span className="font-black text-slate-900">
										₱{row.amount.toLocaleString()}
									</span>
								),
							},
							{
								header: "Notes",
								accessorKey: "notes",
								cell: ({ row }: any) => (
									<span className="text-xs text-slate-500 italic max-w-[150px] truncate block">
										{row.notes}
									</span>
								),
							},
							{ header: "Requested By", accessorKey: "requested_by" },
							{
								header: "Status",
								accessorKey: "status",
								cell: ({ row }: any) => (
									<span
										className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-widest rounded-full border ${
											row.status === "approved"
												? "bg-emerald-50 text-emerald-600 border-emerald-100"
												: row.status === "rejected"
													? "bg-rose-50 text-rose-600 border-rose-100"
													: "bg-amber-50 text-amber-600 border-amber-100"
										}`}
									>
										{row.status}
									</span>
								),
							},
							{
								header: "Actions",
								accessorKey: "actions",
								cell: ({ row }: any) => (
									<div className="flex items-center gap-2">
										{isAdmin && row.status === "pending" && (
											<>
												<button
													onClick={() => handleApproveRestock(row.request_id)}
													className="h-7 w-7 rounded border border-emerald-200 text-emerald-500 hover:bg-emerald-50 flex items-center justify-center transition-colors"
												>
													<Check size={14} />
												</button>
												<button
													onClick={() => handleRejectRestock(row.request_id)}
													className="h-7 w-7 rounded border border-rose-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors"
												>
													<X size={14} />
												</button>
											</>
										)}
									</div>
								),
							},
						]}
						className="bg-white rounded-xl shadow-sm border border-slate-100"
					/>
				</div>
			),
		},
		{
			id: "audit",
			label: "Audit Stream",
			icon: History,
			content: (
				<div className="h-full">
					<DataTable
						data={auditLogs || []}
						isLoading={auditLoading}
						columns={[
							{
								header: "Timestamp",
								accessorKey: "created_at",
								cell: ({ row }: any) => (
									<span>{new Date(row.created_at).toLocaleString()}</span>
								),
							},
							{
								header: "Action",
								accessorKey: "action",
								cell: ({ row }: any) => (
									<span className="font-black uppercase text-blue-600">
										{row.action}
									</span>
								),
							},
							{ header: "Operator", accessorKey: "performed_by" },
							{ header: "Entity ID", accessorKey: "record_id" },
						]}
						onRowClick={(row) => setSelectedAuditLog(row)}
						className="border-none shadow-none"
					/>
				</div>
			),
		},
	];

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
			<RightDrawer
				isOpen={!!selectedProduct}
				onClose={() => setSelectedProduct(null)}
				title="Inventory Item Detail"
				description={`${selectedProduct?.product_name || "Item"} SKU: ${selectedProduct?.sku || "N/A"}`}
			>
				{selectedProduct && (
					<div className="space-y-8">
						<div className="flex flex-col items-center text-center p-8 bg-slate-50 rounded-xl border border-slate-100">
							<div className="h-24 w-24 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center text-slate-500 mb-6 shadow-sm">
								<Box size={40} />
							</div>
							<h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">
								{selectedProduct.product_name}
							</h3>
							<p className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-600 mt-2">
								SKU: {selectedProduct.sku}
							</p>
						</div>

						<div className="grid grid-cols-1 gap-3">
							<div className="p-5 bg-white border border-slate-100 rounded-lg flex items-center justify-between">
								<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
									Available Stock
								</span>
								<span className="text-sm font-black text-slate-900">
									{selectedProduct.stocks} (Units)
								</span>
							</div>
							<div className="p-5 bg-white border border-slate-100 rounded-lg flex items-center justify-between">
								<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
									Health State
								</span>
								<div
									className={`flex items-center gap-2 font-black uppercase text-[10px] ${
										selectedProduct.status === "in_stock"
											? "text-emerald-500"
											: "text-rose-500"
									}`}
								>
									<div
										className={`h-1.5 w-1.5 rounded-full ${
											selectedProduct.status === "in_stock"
												? "bg-emerald-500"
												: "bg-rose-500"
										}`}
									/>
									{selectedProduct.status}
								</div>
							</div>
						</div>

						<div className="space-y-4">
							<h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Audit Pulse
							</h4>
							<div className="flex items-center gap-4 pl-2 text-slate-400 italic text-[10px] border-l-2 border-slate-100">
								<History size={14} />
								SKU movement cycles are being synchronized with centralized
								audit logs.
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
						? "Edit Inventory Item"
						: "Add New Inventory Item"
				}
				description="Register or modify a SKU in the global catalog"
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsProductModalOpen(false)}
							className="flex-1"
						>
							Cancel
						</B.Button>
						<B.Button
							variant="primary"
							onClick={handleSaveProduct}
							className="flex-1"
						>
							Confirm Details
						</B.Button>
					</div>
				}
			>
				<div className="space-y-6">
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Product Name
						</label>
						<B.Input
							placeholder="e.g. Premium Cement 40kg"
							value={productForm.product_name}
							onChange={(e) =>
								setProductForm({ ...productForm, product_name: e.target.value })
							}
						/>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								SKU Code
							</label>
							<B.Input
								placeholder="SKU-XXX-000"
								value={productForm.sku}
								onChange={(e) =>
									setProductForm({ ...productForm, sku: e.target.value })
								}
							/>
						</div>
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Initial Stock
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
					<div className="grid grid-cols-2 gap-4 mt-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Target Warehouse
							</label>
							<select
								className="w-full p-4 border border-slate-100 rounded-2xl bg-slate-50 text-xs font-bold uppercase"
								value={productForm.warehouse_id}
								onChange={(e) =>
									setProductForm({
										...productForm,
										warehouse_id: e.target.value,
									})
								}
							>
								<option value="" disabled>
									Select Warehouse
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
								Price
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

			<CSVImporter
				isOpen={isProductImportOpen}
				onClose={() => setIsProductImportOpen(false)}
				title="Import Products"
				templateUrl="/templates/products_template.csv"
				isUploading={isUploadingProducts}
				onUpload={async (file) => {
					await uploadProductsCsv(file).unwrap();
				}}
			/>

			<CSVImporter
				isOpen={isWarehouseImportOpen}
				onClose={() => setIsWarehouseImportOpen(false)}
				title="Import Warehouses"
				templateUrl="/templates/warehouses_template.csv"
				isUploading={isUploadingWarehouses}
				onUpload={async (file) => {
					await uploadWarehousesCsv(file).unwrap();
				}}
			/>

			{isRestockModalOpen && restockTarget && (
				<RestockModal
					product={restockTarget}
					suppliers={suppliers}
					onClose={() => setIsRestockModalOpen(false)}
					onSubmit={handleRestock}
				/>
			)}

			<AuditLogDrawer
				log={selectedAuditLog}
				onClose={() => setSelectedAuditLog(null)}
			/>
		</HubPageLayout>
	);
}
