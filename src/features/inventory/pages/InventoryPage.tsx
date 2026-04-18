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
      <div className="flex items-center justify-between shrink-0">
        <B.PageHeader>
          <h1>Global Inventory Hub</h1>
        </B.PageHeader>

        <div className="flex items-center gap-3">
          <B.Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            className="gap-2 h-9 text-[10px] font-black uppercase tracking-widest bg-white"
          >
            <Download size={14} />
            Audit Export
          </B.Button>
        </div>
      </div>

      <Tabs defaultValue="stocks" className="flex-1 min-h-0 flex flex-col mt-4">
        <TabsList className="bg-transparent border-b border-slate-200 w-full justify-start rounded-none h-auto p-0 mb-6 gap-8 shrink-0">
          <TabsTrigger
            value="stocks"
            className="bg-transparent border-none p-0 pb-3 rounded-none text-[11px] font-black uppercase tracking-widest data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none text-slate-400"
          >
            Master Stock Levels
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="bg-transparent border-none p-0 pb-3 rounded-none text-[11px] font-black uppercase tracking-widest data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 data-[state=active]:shadow-none text-slate-400"
          >
            Audit Ledger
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
