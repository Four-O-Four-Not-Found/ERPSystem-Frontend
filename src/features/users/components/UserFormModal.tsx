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
import { User } from "lucide-react";
import { InfoTooltip } from "../../../app/components/ui/tooltip";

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
		<div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/40 backdrop-blur-[4px] p-4">
			<div className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-white/60 bg-white dark:bg-slate-900 dark:border-slate-800 shadow-2xl max-h-[90vh] flex flex-col">
				<div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4 sm:px-8 sm:py-6">
					<div>
						<h2 className="text-xl font-black text-slate-900 dark:text-white">
							{isEditing ? "Update" : "Add"}
						</h2>
						<p className="mt-0.5 text-sm font-medium text-slate-500">
							{isEditing
								? "Update credentials and access levels."
								: "Provision a new secure account."}
						</p>
					</div>
					<button
						onClick={onClose}
						className="rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600"
					>
						<FontAwesomeIcon icon={faXmark} style={{ fontSize: "20px" }} />
					</button>
				</div>

				<form onSubmit={onSubmit} className="space-y-5 p-5 sm:space-y-6 sm:p-8 overflow-y-auto custom-scrollbar flex-1">
					<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
						<div className="space-y-2">
							<InfoTooltip
								content="The legal first name of the employee."
								side="top"
								align="start"
							>
								<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1 cursor-help w-fit">
									First Name
								</div>
							</InfoTooltip>
							<div className="relative">
								<User
									className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
									size={18}
								/>
								<input
									value={formValues.firstname || ""}
									onChange={(e) => onFieldChange("firstname", e.target.value)}
									placeholder="Enter first name..."
									className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.firstname ? "border-rose-200 bg-rose-50 dark:bg-rose-950/20 focus:border-rose-400" : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 focus:border-blue-400 dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white"}`}
								/>
							</div>
							{errors.firstname && (
								<p className="px-1 text-[11px] font-bold text-rose-500">
									{errors.firstname}
								</p>
							)}
						</div>

						<div className="space-y-2">
							<InfoTooltip
								content="The legal last name or family name of the employee."
								side="top"
								align="start"
							>
								<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1 cursor-help w-fit">
									Last Name
								</div>
							</InfoTooltip>
							<div className="relative">
								<User
									className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
									size={18}
								/>
								<input
									value={formValues.lastname || ""}
									onChange={(e) => onFieldChange("lastname", e.target.value)}
									placeholder="Enter last name..."
									className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.lastname ? "border-rose-200 bg-rose-50 dark:bg-rose-950/20 focus:border-rose-400" : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 focus:border-blue-400 dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white"}`}
								/>
							</div>
							{errors.lastname && (
								<p className="px-1 text-[11px] font-bold text-rose-500">
									{errors.lastname}
								</p>
							)}
						</div>
					</div>

					<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
						<div className="space-y-2">
							<InfoTooltip
								content="Used for security verification and emergency contact (PH standard 09XX)."
								side="top"
								align="start"
							>
								<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1 cursor-help w-fit">
									Phone Number
								</div>
							</InfoTooltip>
							<div className="relative">
								<FontAwesomeIcon
									icon={faPhone}
									className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
									style={{ fontSize: "18px" }}
								/>
								<input
									value={formValues.phone || ""}
									onChange={(e) =>
										onFieldChange("phone", formatPhoneNumber(e.target.value))
									}
									placeholder="09## ### ####"
									className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.phone ? "border-rose-200 bg-rose-50 dark:bg-rose-950/20 focus:border-rose-400" : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 focus:border-blue-400 dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white"}`}
								/>
							</div>
							{errors.phone && (
								<p className="px-1 text-[11px] font-bold text-rose-500">
									{errors.phone}
								</p>
							)}
						</div>

						<div className="space-y-2">
							<InfoTooltip
								content="Determines which modules and administrative tools the user can access."
								side="top"
								align="start"
							>
								<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1 cursor-help w-fit">
									Clearance Level
								</div>
							</InfoTooltip>
							<div className="relative">
								<FontAwesomeIcon
									icon={faShieldHalved}
									className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
									style={{ fontSize: "18px" }}
								/>
								<select
									value={formValues.role}
									onChange={(e) => onFieldChange("role", e.target.value)}
									className={`w-full appearance-none rounded-2xl border py-4 pl-12 pr-10 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.role ? "border-rose-200 bg-rose-50 dark:bg-rose-950/20 focus:border-rose-400" : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 focus:border-blue-400 dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white"}`}
								>
									<option value="cashier">Cashier</option>
									<option value="inventory_manager">Inventory Manager</option>
									<option value="logistics">Logistics Driver</option>
									<option value="admin">Admin</option>
								</select>
							</div>
							{errors.role && (
								<p className="px-1 text-[11px] font-bold text-rose-500">
									{errors.role}
								</p>
							)}
						</div>
					</div>

					<div className="space-y-2">
						<InfoTooltip
							content="The primary work email for account recovery and system notifications."
							side="top"
							align="start"
						>
							<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1 cursor-help w-fit">
								Digital Address
							</div>
						</InfoTooltip>
						<div className="relative">
							<FontAwesomeIcon
								icon={faEnvelope}
								className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
								style={{ fontSize: "18px" }}
							/>
							<input
								type="email"
								value={formValues.email}
								onChange={(e) => onFieldChange("email", e.target.value)}
								placeholder="name@company.com"
								className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${errors.email ? "border-rose-200 bg-rose-50 dark:bg-rose-950/20 focus:border-rose-400" : "border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 focus:border-blue-400 dark:focus:border-blue-400 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white"}`}
							/>
						</div>
						{errors.email && (
							<p className="px-1 text-[11px] font-bold text-rose-500">
								{errors.email}
							</p>
						)}
					</div>

					{!isEditing && (
						<div className="rounded-2xl border border-blue-100 dark:border-blue-900/30 bg-blue-50/50 dark:bg-blue-900/10 p-4 sm:p-5">
							<div className="flex items-start gap-4">
								<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
									<FontAwesomeIcon
										icon={faShieldHalved}
										style={{ fontSize: "18px" }}
									/>
								</div>
								<div>
									<h4 className="text-[11px] font-black uppercase tracking-widest text-blue-900 dark:text-blue-300">
										Automated Security Provisioning
									</h4>
									<p className="mt-1 text-[10px] font-bold leading-relaxed text-blue-700/70 dark:text-blue-400/60">
										For enhanced security, system credentials (Username &
										Password) will be automatically generated based on the
										selected clearance level. These details will be included in
										the encrypted welcome dispatch sent to the user's digital
										address.
									</p>
								</div>
							</div>
						</div>
					)}

					<div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-4 sm:pt-6">
						<button
							type="button"
							onClick={onClose}
							className="rounded-2xl border border-slate-200 dark:border-slate-800 px-6 py-3.5 text-sm font-bold text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-white transition-colors sm:px-8 sm:py-4"
						>
							Close
						</button>
						<button
							type="submit"
							disabled={isSaving}
							className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-8 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300 disabled:opacity-50 disabled:cursor-not-allowed sm:px-10 sm:py-4"
						>
							{isSaving ? (
								<FontAwesomeIcon
									icon={faSpinner}
									spin
									style={{ fontSize: "20px" }}
								/>
							) : null}
							{isEditing ? "Update" : "Add"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
