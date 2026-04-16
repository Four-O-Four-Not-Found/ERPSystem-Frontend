import { Plus, Search } from "lucide-react";
import SupplierSidebar from "../components/SupplierSidebar";
import SupplierDetails from "../components/SupplierDetails";
import SupplierPurchaseOrders from "../components/SupplierPurchaseOrders";
import { useSuppliersPage } from "../hooks/useSuppliersPage";

export default function SupplierPage() {
  const {
    suppliers,
    selectedSupplier,
    selectedPerformance,
    linkedProductsCount,
    purchaseOrders,
    selectedSupplierId,
    setSelectedSupplierId,
    searchQuery,
    setSearchQuery,
    getLeadTime,
  } = useSuppliersPage();

  return (
    <div className="flex h-full flex-col bg-slate-50">
      <div className="border-b border-slate-200 bg-white/95 p-8 shadow-sm backdrop-blur-md">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">Procurement Control</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Supply Chain Governance</h1>
            <p className="max-w-xl text-sm font-medium text-slate-500">Coordinate with global vendors, monitor transit times, and manage purchase volumes.</p>
          </div>

          <button className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-slate-900 px-8 py-4 text-sm font-black text-white shadow-lg shadow-slate-200 transition-all hover:bg-black active:scale-95">
            <Plus size={18} />
            Onboard New Partner
            <div className="absolute inset-x-0 -bottom-1 h-1 w-0 bg-white/20 transition-all group-hover:w-full" />
          </button>
        </div>
      </div>

      <div className="grid flex-1 overflow-hidden lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)]">
        <aside className="border-r border-slate-200 bg-white p-6 md:p-8">
          <SupplierSidebar 
            suppliers={suppliers}
            selectedSupplierId={selectedSupplierId}
            onSelectSupplier={setSelectedSupplierId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            getLeadTime={getLeadTime}
          />
        </aside>

        <main className="overflow-y-auto p-8 md:p-10 space-y-10 custom-scrollbar">
          {selectedSupplier ? (
            <>
              <SupplierDetails 
                supplier={selectedSupplier}
                performance={selectedPerformance}
                linkedProductsCount={linkedProductsCount}
              />
              <SupplierPurchaseOrders 
                orders={purchaseOrders}
              />
            </>
          ) : (
            <div className="flex h-[60vh] flex-col items-center justify-center p-12 text-center">
              <div className="relative mb-8">
                <div className="absolute inset-0 scale-150 animate-pulse bg-blue-100 rounded-full blur-3xl opacity-20" />
                <div className="relative flex h-24 w-24 items-center justify-center rounded-[2.5rem] bg-white border border-slate-100 shadow-xl shadow-slate-900/5">
                  <Search size={40} className="text-slate-300" />
                </div>
              </div>
              <h3 className="text-xl font-black text-slate-900">Partner Vault</h3>
              <p className="mt-2 text-sm font-medium text-slate-500 max-w-sm">Select a strategic partner from the directory to review performance metrics and voucher history.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
