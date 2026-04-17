interface PurchaseOrder {
  po_id: string;
  product_id: number;
  quantity: number;
  date_to_deliver: string;
  amount: number;
  status: string;
}

interface SupplierPurchaseOrdersProps {
  orders: PurchaseOrder[];
}

export default function SupplierPurchaseOrders({ orders }: SupplierPurchaseOrdersProps) {
  return (
    <div className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-400">
      <div className="border-b border-slate-100 p-8 flex items-center justify-between bg-slate-50/30">
        <div>
          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Voucher History</h3>
          <p className="text-sm font-medium text-slate-500">Scheduled procurement and delivery pipeline.</p>
        </div>
        <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[10px] font-black text-blue-600">
                {orders.length}
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Records</span>
        </div>
      </div>
      <div className="max-h-[40vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200">
        <table className="w-full border-separate border-spacing-0">
          <thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm shadow-[0_1px_0_0_rgba(226,232,240,1)]">
            <tr className="text-left">
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">PO Voucher</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Target</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Volume</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Deadline</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Valuation</th>
              <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Pipeline</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((po) => {
              const isDelivered = po.status === "delivered";
              
              return (
                <tr key={po.po_id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <span className="font-mono text-xs font-black text-slate-900 group-hover:text-blue-600 transition-colors">{po.po_id}</span>
                  </td>
                  <td className="px-8 py-5 text-sm font-bold text-slate-500">PROD-{po.product_id}</td>
                  <td className="px-8 py-5 font-black text-slate-900">{po.quantity} UNITS</td>
                  <td className="px-8 py-5 text-sm font-black text-slate-700">{new Date(po.date_to_deliver).toLocaleDateString()}</td>
                  <td className="px-8 py-5 text-sm font-black text-slate-900">{(po.amount / 100).toFixed(2)}</td>
                  <td className="px-8 py-5">
                    <span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest ${
                        isDelivered ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-blue-50 text-blue-600 border border-blue-100 animate-pulse"
                    }`}>
                      {po.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
