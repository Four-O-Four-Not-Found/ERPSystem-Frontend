import { X, Mail, Shield, Key, IdCard } from "lucide-react";

interface UserCredentialsModalProps {
  credentials: {
    staffId?: string;
    name: string;
    email: string;
    password: string;
    role: string;
    emailSent: boolean;
  } | null;
  onClose: () => void;
}

export default function UserCredentialsModal({ credentials, onClose }: UserCredentialsModalProps) {
  if (!credentials) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-4">
      <div className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-white/60 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-6">
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Access Credentials</h2>
            <p className="mt-0.5 text-sm font-medium text-slate-500">Provisioning success. Please secure these details.</p>
          </div>
          <button onClick={onClose} className="rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:space-y-6 sm:p-8">
          <div className="rounded-[2rem] border-2 border-emerald-100 bg-emerald-50 px-6 py-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-emerald-600 text-white shadow-lg shadow-emerald-200">
                <Shield size={24} />
            </div>
            <div>
                <div className="text-base font-black text-emerald-900">{credentials.name}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600/60">{credentials.role}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-[1.5rem] border border-slate-100 bg-slate-50/50 p-5 space-y-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <IdCard size={12} />
                Staff ID
              </div>
              <div className="text-sm font-black text-slate-900">{credentials.staffId || "Assigned by API"}</div>
            </div>
            <div className="rounded-[1.5rem] border border-slate-100 bg-slate-50/50 p-5 space-y-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <Key size={12} />
                Temp Pass
              </div>
              <div className="font-mono text-sm font-black text-blue-600">{credentials.password}</div>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-slate-100 bg-white p-5 space-y-1">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <Mail size={12} />
                Corporate Email
            </div>
            <div className="text-sm font-black text-slate-900">{credentials.email}</div>
          </div>

          <div className={`p-4 rounded-2xl text-center text-[11px] font-black uppercase tracking-widest ${credentials.emailSent ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
            {credentials.emailSent ? "Welcome email dispatched" : "Awaiting manual notification"}
          </div>

          <button 
            onClick={onClose}
            className="w-full rounded-[1.5rem] bg-slate-900 py-3.5 text-sm font-black text-white shadow-xl shadow-slate-200 transition-all hover:bg-slate-800 sm:py-4"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
}
