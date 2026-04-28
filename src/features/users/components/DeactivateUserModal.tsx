import {
	faXmark,
	faBan,
	faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface DeactivateUserModalProps {
  target: {
    id: string;
    name: string;
  } | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeactivateUserModal({ target, onConfirm, onCancel }: DeactivateUserModalProps) {
  if (!target) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] border border-white/60 bg-white shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <FontAwesomeIcon icon={faBan} style={{ fontSize: "20px" }} />
            </div>
            <div>
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Deactivate User</h2>
                <p className="mt-0.5 text-sm font-medium text-slate-500">Access suspension sequence.</p>
            </div>
          </div>
          <button onClick={onCancel} className="rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600">
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: "20px" }} />
          </button>
        </div>

        <div className="p-8 space-y-6 overflow-y-auto custom-scrollbar flex-1">
          <div className="rounded-[1.5rem] bg-amber-50 p-6 flex items-start gap-4">
            <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <FontAwesomeIcon icon={faTriangleExclamation} style={{ fontSize: "14px" }} />
            </div>
            <div className="text-sm font-bold text-amber-900 leading-relaxed">
                You are about to deactivate <span className="font-black underline">{target.name}</span>. This will suspend login access and audit trails but preserve all historical transaction data.
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-slate-100 bg-slate-50 p-5">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Target Personnel ID</div>
            <div className="font-mono text-sm font-black text-slate-900">{target.id}</div>
          </div>

          <div className="flex gap-4">
            <button 
                onClick={onCancel}
                className="flex-1 rounded-[1.5rem] border border-slate-200 py-4 text-sm font-bold text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
            >
              Abort
            </button>
            <button 
                onClick={onConfirm}
                className="flex-[1.5] rounded-[1.5rem] bg-amber-600 py-4 text-sm font-black text-white shadow-lg shadow-amber-200 hover:bg-amber-700 transition-all active:scale-95"
            >
              Suspend Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
