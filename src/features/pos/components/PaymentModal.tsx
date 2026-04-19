import { X, CheckCircle2 } from "lucide-react";

interface PaymentModalProps {
  orderType: "instore" | "delivery";
  total: number;
  amountReceived: string;
  change: number;
  error: string;
  onAmountChange: (value: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export default function PaymentModal({
  orderType,
  total,
  amountReceived,
  change,
  error,
  onAmountChange,
  onConfirm,
  onClose,
}: PaymentModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-[4px] p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] border border-white/60 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-8 py-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Payment Process</h3>
            <p className="mt-1 text-sm font-medium text-slate-500">Collect cash and finalize transaction.</p>
          </div>
          <button 
            onClick={onClose}
            className="rounded-2xl border border-slate-100 p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-8 space-y-6">
          <div className="rounded-[2rem] border border-slate-100 bg-slate-50/50 p-6 space-y-4">
            <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-slate-500">Processing as</span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-900 shadow-sm border border-slate-100">
                    {orderType}
                </span>
            </div>
            <div className="flex justify-between items-end border-t border-slate-100 pt-4">
                <span className="text-sm font-bold text-slate-900 uppercase tracking-widest">Grand Total</span>
                <span className="text-3xl font-black text-slate-900">₱ {(total / 100).toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-3 px-2">
            <label className="text-xs font-black uppercase tracking-[0.15em] text-slate-400">Amount Received</label>
            <div className="relative">
                <div className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-xl font-black text-slate-300">₱</div>
                <input 
                    type="number"
                    autoFocus
                    value={amountReceived}
                    onChange={(e) => onAmountChange(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-[1.5rem] border-2 border-slate-100 bg-slate-50 px-10 py-5 text-2xl font-black text-slate-900 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-8 focus:ring-blue-400/5 placeholder:text-slate-200"
                />
            </div>
          </div>

          <div className="rounded-[1.5rem] bg-emerald-50 p-5 px-6">
            <div className="flex items-center justify-between text-emerald-900">
                <span className="text-xs font-black uppercase tracking-[0.1em] opacity-60">Change Due</span>
                <span className="text-xl font-black">₱ {(change / 100).toFixed(2)}</span>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 p-4 px-5 text-sm font-bold text-red-600">
                {error}
            </div>
          )}

          <div className="flex gap-4 pt-2">
            <button 
                onClick={onClose}
                className="flex-1 rounded-[1.5rem] border-2 border-slate-100 py-4 text-sm font-bold text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
            >
              Cancel
            </button>
            <button 
                disabled={!amountReceived || Number(amountReceived) < total/100}
                onClick={onConfirm}
                className="flex-[1.5] flex items-center justify-center gap-2 rounded-[1.5rem] bg-blue-600 py-4 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300 disabled:bg-slate-200 disabled:shadow-none disabled:cursor-not-allowed"
            >
              <CheckCircle2 size={18} />
              Finalize Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
