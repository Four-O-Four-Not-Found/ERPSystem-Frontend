import { useMemo, useState } from "react";
import { Search, Plus, TrendingUp, Clock } from "lucide-react";
import { useProductsData, useSupplierPerformanceData, useSupplierPurchaseOrdersData, useSuppliersData } from "../data/erpStore";

const SupplierScreen = () => {
  const [suppliers] = useSuppliersData();
  const [supplierPerformance] = useSupplierPerformanceData();
  const [purchaseOrders] = useSupplierPurchaseOrdersData();
  const [products] = useProductsData();
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(suppliers[0]?.supplier_id ?? null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSuppliers = useMemo(() => suppliers.filter((supplier) => supplier.supplier_name.toLowerCase().includes(searchQuery.toLowerCase()) || String(supplier.supplier_id).includes(searchQuery)), [searchQuery, suppliers]);
  const selectedSupplier = suppliers.find((supplier) => supplier.supplier_id === selectedSupplierId) ?? null;
  const selectedPerformance = supplierPerformance.find((item) => item.supplier_id === selectedSupplierId) ?? null;

  return (
    <div className="px-3 py-6 space-y-6 sm:px-4 lg:px-6">
      <div className="flex items-start justify-end"><button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2"><Plus size={16} />Add Supplier</button></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} /><input type="text" placeholder="Search supplier_name or supplier_id..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" /></div>
          <div className="space-y-2">{filteredSuppliers.map((supplier) => <button key={supplier.supplier_id} onClick={() => setSelectedSupplierId(supplier.supplier_id)} className={`w-full text-left p-4 rounded-lg border transition-all ${selectedSupplierId === supplier.supplier_id ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white hover:border-gray-300"}`}><div className="flex items-start justify-between mb-2"><div className="flex-1"><div className="font-medium text-gray-900">{supplier.supplier_name}</div><div className="text-xs text-gray-500 mt-0.5">supplier_id {supplier.supplier_id}</div></div><span className={`px-2 py-0.5 text-xs font-medium rounded ${supplier.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{supplier.status}</span></div><div className="flex items-center gap-4 text-xs text-gray-600"><div className="flex items-center gap-1"><Clock size={12} /><span>{supplierPerformance.find((item) => item.supplier_id === supplier.supplier_id)?.lead_time ?? 0} days</span></div></div></button>)}</div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {selectedSupplier ? <>
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-6"><div><h2 className="text-xl font-semibold text-gray-900">{selectedSupplier.supplier_name}</h2><div className="mt-2 text-sm text-gray-600">supplier_id {selectedSupplier.supplier_id}</div></div><span className={`px-3 py-1 text-sm font-medium rounded ${selectedSupplier.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>{selectedSupplier.status}</span></div>
              <div className="grid grid-cols-2 gap-6 mb-6"><div><div className="text-sm text-gray-600 mb-1">email</div><div className="text-sm font-medium text-gray-900">{selectedSupplier.email}</div></div><div><div className="text-sm text-gray-600 mb-1">phone_number</div><div className="text-sm font-medium text-gray-900">{selectedSupplier.phone_number}</div></div><div><div className="text-sm text-gray-600 mb-1">categories</div><div className="text-sm font-medium text-gray-900">{selectedSupplier.categories}</div></div><div><div className="text-sm text-gray-600 mb-1">linked products</div><div className="text-sm font-medium text-gray-900">{products.filter((product) => product.supplier_id === selectedSupplier.supplier_id).length}</div></div></div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-5"><div className="flex items-start justify-between"><div><div className="text-sm text-gray-600">lead_time</div><div className="text-2xl font-semibold text-gray-900 mt-2">{selectedPerformance?.lead_time ?? 0} days</div></div><div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Clock size={20} className="text-blue-600" /></div></div></div>
              <div className="bg-white rounded-lg border border-gray-200 p-5"><div className="flex items-start justify-between"><div><div className="text-sm text-gray-600">on_time_delivery</div><div className="text-2xl font-semibold text-gray-900 mt-2">{selectedPerformance?.on_time_delivery ?? 0}%</div><div className="flex items-center gap-1 mt-2 text-xs text-green-600"><TrendingUp size={14} /><span>Supplier performance</span></div></div><div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center"><TrendingUp size={20} className="text-green-600" /></div></div></div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200"><h3 className="font-medium text-gray-900">supplier_purchase_orders</h3></div>
              <div className="overflow-x-auto"><table className="w-full"><thead className="bg-gray-50 border-b border-gray-200"><tr><th className="px-5 py-3 text-left text-xs font-medium text-gray-600">po_id</th><th className="px-5 py-3 text-left text-xs font-medium text-gray-600">product_id</th><th className="px-5 py-3 text-left text-xs font-medium text-gray-600">quantity</th><th className="px-5 py-3 text-left text-xs font-medium text-gray-600">date_to_deliver</th><th className="px-5 py-3 text-left text-xs font-medium text-gray-600">amount</th><th className="px-5 py-3 text-left text-xs font-medium text-gray-600">status</th></tr></thead><tbody className="divide-y divide-gray-200">{purchaseOrders.filter((po) => po.supplier_id === selectedSupplier.supplier_id).map((po) => <tr key={po.po_id} className="hover:bg-gray-50"><td className="px-5 py-3 text-sm font-mono text-gray-900">{po.po_id}</td><td className="px-5 py-3 text-sm text-gray-600">{po.product_id}</td><td className="px-5 py-3 text-sm text-gray-600">{po.quantity}</td><td className="px-5 py-3 text-sm text-gray-600">{new Date(po.date_to_deliver).toLocaleDateString()}</td><td className="px-5 py-3 text-sm font-medium text-gray-900">{(po.amount / 100).toFixed(2)}</td><td className="px-5 py-3"><span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${po.status === "delivered" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700"}`}>{po.status}</span></td></tr>)}</tbody></table></div>
            </div>
          </> : <div className="bg-white rounded-lg border border-gray-200 p-12 text-center"><div className="text-gray-500">Select a supplier to view details</div></div>}
        </div>
      </div>
    </div>
  );
};

export default SupplierScreen;
