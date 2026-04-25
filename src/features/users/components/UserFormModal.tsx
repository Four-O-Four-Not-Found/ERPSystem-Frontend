import {
	faXmark,
	faSpinner,
	faUser,
	faPhone,
	faEnvelope,
	faShieldHalved,
	faLock,
	faFingerprint,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { formatPhoneNumber } from "../../../app/components/ui/utils";

interface UserFormModalProps {
  isOpen: boolean;
  isEditing: boolean;
  formValues: any;
  errors: any;
  isSaving: boolean;
  onClose: () => void;
  onFieldChange: (field: string, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function UserFormModal({
  isOpen,
  isEditing,
  formValues,
  errors,
  isSaving,
  onClose,
  onFieldChange,
  onSubmit,
}: UserFormModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-[4px] p-4">
      <div className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-white/60 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">{isEditing ? "Update" : "Add"}</h2>
            <p className="mt-0.5 text-sm font-medium text-slate-500">
                {isEditing ? "Update credentials and access levels." : "Provision a new secure account."}
            </p>
          </div>
          <button onClick={onClose} className="rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600">
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: "20px" }} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 p-5 sm:space-y-6 sm:p-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            <div className="space-y-2">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">First Name</div>
              <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                      value={formValues.firstname || ""}
                      onChange={(e) => onFieldChange("firstname", e.target.value)}
                      placeholder="Enter first name..."
                      className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.firstname ? 'border-rose-200 bg-rose-50 focus:border-rose-400' : 'border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white'}`}
                  />
              </div>
              {errors.firstname && <p className="px-1 text-[11px] font-bold text-rose-500">{errors.firstname}</p>}
            </div>

            <div className="space-y-2">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Last Name</div>
              <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                      value={formValues.lastname || ""}
                      onChange={(e) => onFieldChange("lastname", e.target.value)}
                      placeholder="Enter last name..."
                      className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.lastname ? 'border-rose-200 bg-rose-50 focus:border-rose-400' : 'border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white'}`}
                  />
              </div>
              {errors.lastname && <p className="px-1 text-[11px] font-bold text-rose-500">{errors.lastname}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            <div className="space-y-2">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Phone Number</div>
                 <div className="relative">
                    <FontAwesomeIcon icon={faPhone} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: "18px" }} />
                    <input
                        value={formValues.phone || ""}
                        onChange={(e) => onFieldChange("phone", formatPhoneNumber(e.target.value))}
                        placeholder="+63 900 000 0000"
                        className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.phone ? 'border-rose-200 bg-rose-50 focus:border-rose-400' : 'border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white'}`}
                    />
                </div>
                {errors.phone && <p className="px-1 text-[11px] font-bold text-rose-500">{errors.phone}</p>}
            </div>

            <div className="space-y-2">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Clearance Level</div>
                 <div className="relative">
                    <FontAwesomeIcon icon={faShieldHalved} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: "18px" }} />
                    <select
                        value={formValues.role}
                        onChange={(e) => onFieldChange("role", e.target.value)}
                        className={`w-full appearance-none rounded-2xl border py-4 pl-12 pr-10 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.role ? 'border-rose-200 bg-rose-50 focus:border-rose-400' : 'border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white'}`}
                    >
                        <option value="cashier">Cashier</option>
                        <option value="inventory_manager">Inventory Manager</option>
                        <option value="logistics">Logistics Driver</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
                {errors.role && <p className="px-1 text-[11px] font-bold text-rose-500">{errors.role}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Digital Address</div>
             <div className="relative">
                <FontAwesomeIcon icon={faEnvelope} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: "18px" }} />
                <input
                    type="email"
                    value={formValues.email}
                    onChange={(e) => onFieldChange("email", e.target.value)}
                    placeholder="name@company.com"
                    className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.email ? 'border-rose-200 bg-rose-50 focus:border-rose-400' : 'border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white'}`}
                />
            </div>
            {errors.email && <p className="px-1 text-[11px] font-bold text-rose-500">{errors.email}</p>}
          </div>

          {!isEditing && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
              <div className="space-y-2">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Security Username</div>
                 <div className="relative">
                    <FontAwesomeIcon icon={faFingerprint} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: "18px" }} />
                    <input
                        value={formValues.username || ""}
                        onChange={(e) => onFieldChange("username", e.target.value)}
                        placeholder="Choose a username..."
                        className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.username ? 'border-rose-200 bg-rose-50 focus:border-rose-400' : 'border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white'}`}
                    />
                </div>
                {errors.username && <p className="px-1 text-[11px] font-bold text-rose-500">{errors.username}</p>}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Access Password</div>
                 <div className="relative">
                    <FontAwesomeIcon icon={faLock} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" style={{ fontSize: "18px" }} />
                    <input
                        type="password"
                        value={formValues.password || ""}
                        onChange={(e) => onFieldChange("password", e.target.value)}
                        placeholder="Min. 6 characters"
                        className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.password ? 'border-rose-200 bg-rose-50 focus:border-rose-400' : 'border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white'}`}
                    />
                </div>
                {errors.password && <p className="px-1 text-[11px] font-bold text-rose-500">{errors.password}</p>}
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-4 sm:pt-6">
            <button 
                type="button" 
                onClick={onClose} 
                className="rounded-2xl border border-slate-200 px-6 py-3.5 text-sm font-bold text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors sm:px-8 sm:py-4"
            >
                Close
            </button>
            <button 
                type="submit" 
                disabled={isSaving} 
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-8 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300 disabled:opacity-50 disabled:cursor-not-allowed sm:px-10 sm:py-4"
            >
                {isSaving ? <FontAwesomeIcon icon={faSpinner} spin style={{ fontSize: "20px" }} /> : null}
                {isEditing ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
