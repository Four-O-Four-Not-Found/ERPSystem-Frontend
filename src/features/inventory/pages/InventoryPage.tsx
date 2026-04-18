import { useState, useMemo } from "react";
import {
	Search,
	Filter,
	Download,
	Box,
	ClipboardList,
	Building2,
	ChevronRight,
	History,
	Warehouse as WarehouseIcon,
} from "lucide-react";
import { MapPin } from "lucide-react";
import InventoryTable from "../components/InventoryTable";
import InventoryHistoryTable from "../components/InventoryHistoryTable";
import WarehouseTable from "../components/WarehouseTable";
import WarehouseNodes from "../components/WarehouseNodes";
import { useInventoryPage } from "../hooks/useInventoryPage";
import { Warehouse } from "../../../core/types/inventory";
import { useAuth } from "../../../app/auth";
import * as S from "./InventoryPage.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../../app/components/ui/tabs";

export default function GlobalInventoryHub() {
	const { user } = useAuth();
	const [activeWarehouse, setActiveWarehouse] = useState<string>("all");
	const {
		filteredProducts,
		history,
		historyPagination,
		searchQuery,
		setSearchQuery,
		statusFilter,
		setStatusFilter,
		openRestockModal,
		handleExportPDF,
		setHistoryPage,
		warehouses,
		loading,
	} = useInventoryPage();

	const isAdmin = user?.staff_type === "admin";
	const isInventoryManager = user?.staff_type === "inventory_manager";

	return (
		<B.PageContainer className="overflow-hidden">
			{/* Cluster Oversight Row */}
			<div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 shrink-0">
				{loading
					? [1, 2, 3].map((i) => (
							<div
								key={i}
								className="h-28 w-64 bg-slate-100 rounded-3xl animate-pulse"
							/>
						))
					: warehouses.map((w: Warehouse) => (
							<div
								key={w.warehouse_id}
								className="h-28 flex flex-col justify-between p-6 bg-white border border-slate-100 rounded-[2rem] min-w-[280px] shadow-sm relative overflow-hidden group"
							>
								<div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
									<MapPin size={48} />
								</div>
								<div>
									<h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
										Warehouse Node
									</h3>
									<p className="text-sm font-black text-slate-900 mt-1 uppercase tracking-tight">
										{w.warehouse_name}
									</p>
								</div>
								<div className="flex items-center gap-2">
									<div
										className={`h-1.5 w-1.5 rounded-full ${w.is_active ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300"}`}
									/>
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-500">
										{w.is_active ? "Live Sync" : "Offline"}
									</span>
								</div>
							</div>
						))}
			</div>

			<div className="flex items-center justify-between mt-4 mb-2 shrink-0">
				<B.PageHeader>
					<h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3 uppercase">
						<Box className="text-emerald-600" size={32} />
						Global Inventory Hub
					</h1>
					<p className="text-slate-500 font-medium mt-1">
						Institutional oversight of asset levels across all nodes.
					</p>
				</B.PageHeader>

				<div className="flex items-center gap-3">
					<div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
						<button
							onClick={() => setActiveWarehouse("all")}
							className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
								activeWarehouse === "all"
									? "bg-white text-slate-900 shadow-sm"
									: "text-slate-400 hover:text-slate-600"
							}`}
						>
							Universal
						</button>
						<button
							onClick={() => setActiveWarehouse("Main")}
							className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
								activeWarehouse === "Main"
									? "bg-white text-slate-900 shadow-sm"
									: "text-slate-400 hover:text-slate-600"
							}`}
						>
							Storefront
						</button>
						<button
							onClick={() => setActiveWarehouse("Depot")}
							className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
								activeWarehouse === "Depot"
									? "bg-white text-slate-900 shadow-sm"
									: "text-slate-400 hover:text-slate-600"
							}`}
						>
							Depot
						</button>
					</div>
					<B.Button
						variant="outline"
						size="sm"
						onClick={handleExportPDF}
						className="gap-2"
					>
						<Download size={16} />
						Audit Export
					</B.Button>
				</div>
			</div>

			<Tabs defaultValue="stocks" className="flex flex-col h-[700px]">
				<TabsList className="bg-transparent border-b border-slate-200 w-full justify-start rounded-none h-auto p-0 mb-8 gap-8">
					<TabsTrigger
						value="stocks"
						className="bg-transparent border-none p-0 pb-4 rounded-none text-xs font-black uppercase tracking-widest data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none text-slate-400"
					>
						Master Stock Levels
					</TabsTrigger>
					<TabsTrigger
						value="history"
						className="bg-transparent border-none p-0 pb-4 rounded-none text-xs font-black uppercase tracking-widest data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none text-slate-400"
					>
						Audit Ledger
					</TabsTrigger>
					<TabsTrigger
						value="warehouses"
						className="bg-transparent border-none p-0 pb-4 rounded-none text-xs font-black uppercase tracking-widest data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none text-slate-400"
					>
						Warehouse Nodes
					</TabsTrigger>
				</TabsList>

				<TabsContent
					value="stocks"
					className="flex-1 min-h-0 flex flex-col gap-6 m-0"
				>
					<div className="flex items-center justify-between mb-4">
						<div className="relative w-96">
							<Search
								className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
								size={18}
							/>
							<B.Input
								placeholder="Quick filter SKU or Item Name..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="pl-10 h-11 border-slate-200 rounded-xl bg-slate-50/50"
							/>
						</div>
						<div className="flex items-center gap-4">
							<S.FilterWrapper className="h-11">
								<Filter size={18} />
								<select
									value={statusFilter}
									onChange={(e) => setStatusFilter(e.target.value)}
								>
									<option value="all">All Pulse Status</option>
									<option value="in_stock">Healthy (In Stock)</option>
									<option value="low">Warning (Low)</option>
									<option value="out">Critical (Out)</option>
								</select>
							</S.FilterWrapper>
						</div>
					</div>

					<InventoryTable
						products={filteredProducts}
						isAdmin={isAdmin}
						isInventoryManager={isInventoryManager}
						onOpenRestockModal={openRestockModal}
						onOpenEditModal={(p) => console.log("Edit via catalog node", p)}
						onDeleteProduct={() => {}}
						onOpenAddModal={() => console.log("Add Product")}
						loading={loading}
					/>
				</TabsContent>

				<TabsContent value="history" className="flex-1 min-h-0 m-0">
					<div className="h-full">
						<InventoryHistoryTable
							data={history}
							page_number={historyPagination.page_number}
							total_pages={historyPagination.total_pages}
							total_records={historyPagination.total_records}
							onPageChange={setHistoryPage}
							loading={loading}
						/>
					</div>
				</TabsContent>

				<TabsContent
					value="warehouses"
					className="flex-1 min-h-0 m-0 overflow-auto scrollbar-thin scrollbar-thumb-slate-200"
				>
					<div className="flex flex-col gap-8 pb-10">
						<div>
							<h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
								Network Visualization
							</h3>
							<WarehouseNodes warehouses={warehouses} loading={loading} />
						</div>

						<div>
							<h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
								Registry Metadata
							</h3>
							<WarehouseTable warehouses={warehouses} loading={loading} />
						</div>
					</div>
				</TabsContent>
			</Tabs>
		</B.PageContainer>
	);
}
