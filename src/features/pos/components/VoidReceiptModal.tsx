import { X, Search, Package, Trash2, Plus, Minus, Printer } from "lucide-react";

interface VoidReceiptModalProps {
  searchId: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  error: string;
  recentReceipts: any[];
  onSelectReceipt: (receipt: any) => void;
  editData: any;
  onSetEditData: (data: any) => void;
  showInsertSearch: boolean;
  onToggleInsertSearch: () => void;
  insertQuery: string;
  onInsertQueryChange: (value: string) => void;
  filteredInsertItems: any[];
  onInsertItem: (product: any) => void;
  onVoid: () => void;
  onPrint: () => void;
  onClose: () => void;
  taxPercentage: number;
}

export default function VoidReceiptModal({
  searchId,
  onSearchChange,
  onSearch,
  error,
  recentReceipts,
  onSelectReceipt,
  editData,
  onSetEditData,
  showInsertSearch,
  onToggleInsertSearch,
  insertQuery,
  onInsertQueryChange,
  filteredInsertItems,
  onInsertItem,
  onVoid,
  onPrint,
  onClose,
  taxPercentage,
}: VoidReceiptModalProps) {
  const subtotal = editData?.items.reduce((sum: number, i: any) => sum + i.price * i.quantity, 0) || 0;
  const tax = Math.round(subtotal * (taxPercentage / 100));
  const total = subtotal + tax + (editData?.delivery_fee || 0);
  const hasChanges = editData ? editData.original_total !== total : false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-4">
      <div className="relative flex h-full w-full max-w-6xl max-h-[calc(100vh-4rem)] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-8 py-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Manage Receipts</h2>
            <p className="mt-1 text-sm font-medium text-slate-500">Search, edit, or void past transactions.</p>
          </div>
          <button onClick={onClose} className="rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-hidden p-8">
          <div className="grid h-full gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <div className="flex h-full flex-col gap-6 overflow-hidden">
              <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4 px-1">Receipt Search</div>
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      value={searchId}
                      onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search receipt number..."
                        className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-sm font-bold outline-none focus:border-blue-400 focus:bg-white"
                    />
                  </div>
                  <button onClick={onSearch} className="w-full rounded-lg bg-[#0b1b33] py-3 text-sm font-bold text-white hover:bg-[#1a4677]">Find Receipt</button>
                </div>
                {error && <div className="mt-3 px-1 text-xs font-bold text-red-500">{error}</div>}
              </div>

              <div className="flex-1 overflow-hidden flex flex-col">
                <div className="flex items-center justify-between mb-4 px-1">
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Recent logs</span>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
                  {recentReceipts.map((receipt) => (
                    (() => {
                      const receiptType = receipt.order_type || receipt.type;
                      const receiptDate = receipt.created_at || receipt.date;
                      return (
                    <button 
                      key={receipt.id}
                      onClick={() => onSelectReceipt(receipt)}
                      className="w-full rounded-xl border border-slate-100 bg-white p-4 text-left transition-all hover:border-blue-400 hover:bg-blue-50/50"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-black text-slate-900">{receipt.id}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${receiptType === 'instore' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          {receiptType}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                        <span>{receipt.cashier_id}</span>
                        <span>{receiptDate ? new Date(receiptDate).toLocaleDateString() : "No date"}</span>
                      </div>
                    </button>
                      );
                    })()
                  ))}
                </div>
              </div>
            </div>

            <div className="flex h-full flex-col overflow-hidden rounded-xl border-2 border-slate-100 bg-slate-50/30 p-8">
              {editData ? (
                <div className="flex h-full flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Receipt Details</h3>
                      <p className="text-sm font-medium text-slate-500">Currently viewing <span className="text-blue-600">#{editData.id}</span></p>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={onToggleInsertSearch}
                            className="flex items-center gap-2 rounded-lg bg-white border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                            <Plus size={14} />
                            Insert Item
                        </button>
                        <button
                            onClick={onPrint}
                            className="flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-[#0b1b33]"
                        >
                            <Printer size={14} />
                            Print Void Receipt
                        </button>
                    </div>
                  </div>

                  {showInsertSearch && (
                    <div className="rounded-xl border-2 border-blue-400 bg-white p-6 shadow-xl shadow-blue-900/5">
                        <div className="relative mb-4">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                                value={insertQuery}
                                onChange={(e) => onInsertQueryChange(e.target.value)}
                                placeholder="Search products to add..."
                                className="w-full rounded-2xl border border-slate-100 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-bold outline-none"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-2">
                            {filteredInsertItems.map(p => (
                                <button key={p.product_id} onClick={() => onInsertItem(p)} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:border-blue-400 hover:bg-blue-50">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><Package size={20} /></div>
                                    <div className="overflow-hidden">
                                        <div className="text-xs font-bold text-slate-900 truncate">{p.product_name}</div>
                                        <div className="text-[10px] font-medium text-slate-400">{(p.price/100).toFixed(2)}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                  )}

                  <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                    {editData.items.map((item: any) => (
                      <div key={item.product_id} className="rounded-xl border border-slate-100 bg-white p-5 flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-50 text-slate-400"><Package size={20} /></div>
                        <div className="flex-1">
                          <div className="text-sm font-bold text-slate-900">{item.product_name}</div>
                          <div className="text-[11px] font-medium text-slate-400">ID: #{item.product_id}</div>
                        </div>
                        <div className="flex items-center gap-1 rounded-xl border border-slate-100 p-1">
                          <button onClick={() => onSetEditData({...editData, items: editData.items.map((i:any) => i.product_id === item.product_id ? {...i, quantity: Math.max(1, i.quantity - 1)} : i)})} className="p-1 hover:bg-slate-50 text-slate-500"><Minus size={14} /></button>
                          <span className="w-6 text-center text-xs font-black">{item.quantity}</span>
                          <button onClick={() => onSetEditData({...editData, items: editData.items.map((i:any) => i.product_id === item.product_id ? {...i, quantity: i.quantity + 1} : i)})} className="p-1 hover:bg-slate-50 text-slate-500"><Plus size={14} /></button>
                        </div>
                        <div className="text-sm font-black text-slate-900 w-16 text-right">
                          {((item.price * item.quantity)/100).toFixed(2)}
                        </div>
                        <button onClick={() => onSetEditData({...editData, items: editData.items.filter((i:any) => i.product_id !== item.product_id)})} className="p-2 text-slate-300 hover:text-red-500"><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-6 items-end mt-auto pt-6 border-t border-slate-100">
                    <div className="space-y-2">
                        <div className="flex justify-between text-xs font-black uppercase tracking-wider text-slate-400 op-50">
                            <span>Original</span>
                            <span>{(editData.original_total/100).toFixed(2)}</span>
                        </div>
                        <div className={`p-4 rounded-xl border-2 ${hasChanges ? 'border-amber-200 bg-amber-50/30' : 'border-slate-100 bg-white'}`}>
                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">New Total Amount</div>
                            <div className="text-2xl font-black text-slate-900">{(total/100).toFixed(2)}</div>
                        </div>
                    </div>
                    <div className="grid gap-3">
                      <button 
                        onClick={onPrint}
                        className="w-full rounded-xl border border-slate-300 bg-white py-4 text-sm font-black text-slate-900 hover:border-[#0b1b33] hover:text-[#0b1b33]"
                      >
                        Print Updated Receipt
                      </button>
                      <button 
                        onClick={onVoid}
                        className="w-full rounded-xl bg-black py-5 text-sm font-black text-white shadow-xl shadow-slate-900/10 hover:bg-[#0b1b33] transition-all hover:-translate-y-1"
                      >
                        Void This Receipt
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center p-12">
                   <div className="w-20 h-20 rounded-[2.5rem] bg-slate-100 flex items-center justify-center text-slate-300 mb-6">
                      <Search size={40} />
                   </div>
                   <h3 className="text-lg font-black text-slate-900">No Receipt Selected</h3>
                   <p className="mt-2 text-sm font-medium text-slate-500 max-w-xs">Use the sidebar to search for a receipt ID or select from the recent logs.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
