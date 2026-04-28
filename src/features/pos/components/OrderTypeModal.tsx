import { X, Store, Truck } from "lucide-react";

interface OrderTypeModalProps {
  onSelect: (type: "instore" | "delivery") => void;
  onClose: () => void;
}

export default function OrderTypeModal({ onSelect, onClose }: OrderTypeModalProps) {
  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px] p-4">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/60 bg-white/95 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 sm:px-8 sm:py-5">
          <div className="min-w-0 pr-4">
            <h3 className="text-xl font-bold text-slate-900 truncate">Choose Order Type</h3>
            <p className="mt-1 text-sm font-medium text-slate-500 truncate">Select how you want to process this transaction.</p>
          </div>
          <button 
            onClick={onClose}
            className="rounded-2xl border border-slate-100 p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:gap-6 sm:p-6">
          <button 
            onClick={() => onSelect("instore")}
            className="group flex flex-col items-center gap-3 rounded-[1.5rem] border-2 border-slate-100 bg-white p-5 text-center transition-all hover:border-blue-500 hover:bg-blue-50/50 hover:shadow-lg hover:shadow-blue-900/5 sm:p-6"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-[1rem] bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white sm:h-14 sm:w-14 sm:rounded-[1.25rem]">
              <Store size={28} />
            </div>
            <div className="min-w-0 w-full px-2">
              <div className="text-base font-bold text-slate-900 truncate">In-store</div>
              <p className="mt-1 text-xs font-medium text-slate-500 truncate">Direct walk-in payment</p>
            </div>
          </button>
          <button 
            onClick={() => onSelect("delivery")}
            className="group flex flex-col items-center gap-3 rounded-[1.5rem] border-2 border-slate-100 bg-white p-5 text-center transition-all hover:border-blue-500 hover:bg-blue-50/50 hover:shadow-lg hover:shadow-blue-900/5 sm:p-6"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-[1rem] bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white sm:h-14 sm:w-14 sm:rounded-[1.25rem]">
              <Truck size={28} />
            </div>
            <div className="min-w-0 w-full px-2">
              <div className="text-base font-bold text-slate-900 truncate">Delivery</div>
              <p className="mt-1 text-xs font-medium text-slate-500 truncate">Dispatch with logistics</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
