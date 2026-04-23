import { X, CheckCircle2 } from "lucide-react";
import { cn } from "../../../app/components/ui/utils";

interface PaymentModalProps {
  orderType: "instore" | "delivery";
  total: number;
  amountReceived: string;
  change: number;
  paymentMethod: number; // 0: Cash, 1: Card, 2: Online
  error: string;
  onAmountChange: (value: string) => void;
  onMethodChange: (method: number) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export default function PaymentModal({
  orderType,
  total,
  amountReceived,
  change,
  paymentMethod,
  error,
  onAmountChange,
  onMethodChange,
  onConfirm,
  onClose,
}: PaymentModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-[4px] p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/60 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Payment Process</h3>
            <p className="mt-1 text-sm font-medium text-slate-500">
              {paymentMethod === 0 ? "Collect cash and finalize transaction." : "Verify payment and finalize transaction."}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="rounded-2xl border border-slate-100 p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>
        <div className="space-y-5 p-5 sm:space-y-6 sm:p-8">
          <div className="rounded-[1.5rem] border border-slate-100 bg-slate-50/50 p-5 space-y-4 sm:rounded-[2rem] sm:p-6">
            <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-slate-500">Processing as</span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-900 shadow-sm border border-slate-100">
                    {orderType}
                </span>
            </div>
            <div className="flex justify-between items-end border-t border-slate-100 pt-4">
                <span className="text-sm font-bold text-slate-900 uppercase tracking-widest">Grand Total</span>
                <span className="text-2xl font-black text-slate-900 sm:text-3xl">₱ {(total / 100).toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-3 px-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-black uppercase tracking-[0.15em] text-slate-400">Payment Method</label>
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-md">
                {["CASH", "CARD", "ONLINE"][paymentMethod]} Selected
              </span>
            </div>
            
            {paymentMethod === 0 ? (
              <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl border border-slate-100">
                {["CASH", "CARD", "ONLINE"].map((m, idx) => (
                  <button
                    key={m}
                    onClick={() => onMethodChange(idx)}
                    className={cn(
                      "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
                      paymentMethod === idx
                        ? "bg-blue-600 text-white shadow-lg"
                        : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            ) : (
              <button 
                onClick={() => onMethodChange(0)}
                className="w-full py-3 text-[10px] font-black uppercase tracking-widest rounded-xl border border-dashed border-slate-200 text-slate-400 hover:bg-slate-50 transition-all"
              >
                Change Payment Method
              </button>
            )}
          </div>

          {paymentMethod === 0 ? (
            <>
              <div className="space-y-3 px-2">
                <label className="text-xs font-black uppercase tracking-[0.15em] text-slate-400">Amount Received</label>
                <div className="relative">
                    <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-slate-300 sm:left-5 sm:text-xl">₱</div>
                    <input 
                        type="number"
                        autoFocus
                        value={amountReceived}
                        onChange={(e) => onAmountChange(e.target.value)}
                        placeholder="0.00"
                        className="w-full rounded-[1.25rem] border-2 border-slate-100 bg-slate-50 px-9 py-4 text-xl font-black text-slate-900 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-8 focus:ring-blue-400/5 placeholder:text-slate-200 sm:rounded-[1.5rem] sm:px-10 sm:py-5 sm:text-2xl"
                    />
                </div>
              </div>

              <div className="rounded-[1.25rem] bg-emerald-50 p-4 px-5 sm:rounded-[1.5rem] sm:p-5 sm:px-6">
                <div className="flex items-center justify-between text-emerald-900">
                    <span className="text-xs font-black uppercase tracking-[0.1em] opacity-60">Change Due</span>
                    <span className="text-xl font-black">₱ {(change / 100).toFixed(2)}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-[1.5rem] border border-slate-100 bg-slate-50/30 p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">Tendered</span>
                <span className="text-lg font-black text-slate-900">PHP 0.00</span>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">Change to Return</span>
                <span className="text-lg font-black text-slate-400 italic">PHP NaN</span>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-2xl bg-red-50 p-4 px-5 text-sm font-bold text-red-600">
                {error}
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:gap-4">
            <button 
                onClick={onClose}
                className="flex-1 rounded-[1.25rem] border-2 border-slate-100 py-3.5 text-sm font-bold text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600 sm:rounded-[1.5rem] sm:py-4"
            >
              Cancel
            </button>
            <button 
                disabled={paymentMethod === 0 && (!amountReceived || Number(amountReceived) < total/100)}
                onClick={onConfirm}
                className="flex-[1.5] flex items-center justify-center gap-2 rounded-[1.25rem] bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300 disabled:bg-slate-200 disabled:shadow-none disabled:cursor-not-allowed sm:rounded-[1.5rem] sm:py-4"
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
