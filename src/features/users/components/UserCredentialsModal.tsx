import {
	faCheck,
	faCopy,
	faEnvelope,
	faEnvelopeCircleCheck,
	faTriangleExclamation,
	faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import { toast } from "sonner";

interface UserCredentialsModalProps {
	credentials: {
		staffId: string;
		name: string;
		email: string;
		username: string;
		password: string;
		role: string;
		emailSent?: boolean;
	};
	onClose: () => void;
	onResendEmail?: () => void;
}

export default function UserCredentialsModal({
	credentials,
	onClose,
	onResendEmail,
}: UserCredentialsModalProps) {
	const [copiedField, setCopiedField] = useState<string | null>(null);

	const handleCopy = (text: string, field: string) => {
		navigator.clipboard.writeText(text);
		setCopiedField(field);
		toast.success(`${field} copied to clipboard`);
		setTimeout(() => setCopiedField(null), 2000);
	};

	return (
		<div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[4px]">
			<div className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/60 bg-white dark:bg-slate-900 dark:border-slate-800 shadow-2xl max-h-[90vh] flex flex-col">
				<div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4 sm:px-8 sm:py-6">
					<div>
						<h2 className="text-xl font-black text-slate-900 dark:text-white">
							Account Credentials
						</h2>
						<p className="mt-0.5 text-sm font-medium text-slate-500">
							Please save these credentials for {credentials.name}
						</p>
					</div>
					<button
						onClick={onClose}
						className="rounded-2xl border border-slate-100 dark:border-slate-800 p-2 text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-white"
					>
						<FontAwesomeIcon icon={faXmark} style={{ fontSize: "20px" }} />
					</button>
				</div>

				<div className="space-y-5 p-5 sm:p-8 overflow-y-auto custom-scrollbar flex-1">
					{credentials.emailSent === false && (
						<div className="rounded-2xl border border-yellow-200 dark:border-yellow-900/30 bg-yellow-50 dark:bg-yellow-900/10 p-4">
							<div className="flex items-start gap-3">
								<FontAwesomeIcon
									icon={faTriangleExclamation}
									className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600"
									style={{ fontSize: "20px" }}
								/>
								<div className="flex-1">
									<p className="text-sm font-bold text-yellow-800 dark:text-yellow-400">
										Email Not Sent
									</p>
									<p className="mt-1 text-xs text-yellow-700 dark:text-yellow-500">
										The welcome email could not be sent automatically. Please
										save these credentials and share them with the staff member.
									</p>
									{onResendEmail && (
										<button
											onClick={onResendEmail}
											className="mt-3 text-xs font-bold text-yellow-800 underline hover:text-yellow-900"
										>
											Try to resend email
										</button>
									)}
								</div>
							</div>
						</div>
					)}

					{credentials.emailSent === true && (
						<div className="rounded-2xl border border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-900/10 p-4">
							<div className="flex items-center gap-3">
								<FontAwesomeIcon
									icon={faEnvelopeCircleCheck}
									className="h-5 w-5 text-green-600"
									style={{ fontSize: "20px" }}
								/>
								<p className="text-sm font-medium text-green-800 dark:text-green-400">
									Welcome email sent to {credentials.email}
								</p>
							</div>
						</div>
					)}

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
							Staff ID
						</label>
						<div className="relative">
							<input
								readOnly
								value={credentials.staffId}
								className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-4 py-4 pr-12 text-sm font-mono font-bold text-slate-700 dark:text-slate-300"
							/>
							<button
								onClick={() => handleCopy(credentials.staffId, "Staff ID")}
								className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600"
							>
								{copiedField === "Staff ID" ? (
									<FontAwesomeIcon
										icon={faCheck}
										style={{ fontSize: "16px" }}
									/>
								) : (
									<FontAwesomeIcon icon={faCopy} style={{ fontSize: "16px" }} />
								)}
							</button>
						</div>
					</div>

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
							Username
						</label>
						<div className="relative">
							<input
								readOnly
								value={credentials.username}
								className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-4 py-4 pr-12 text-sm font-mono font-bold text-slate-700 dark:text-slate-300"
							/>
							<button
								onClick={() => handleCopy(credentials.username, "Username")}
								className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600"
							>
								{copiedField === "Username" ? (
									<FontAwesomeIcon
										icon={faCheck}
										style={{ fontSize: "16px" }}
									/>
								) : (
									<FontAwesomeIcon icon={faCopy} style={{ fontSize: "16px" }} />
								)}
							</button>
						</div>
					</div>

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
							Temporary Password
						</label>
						<div className="relative">
							<input
								readOnly
								type="text"
								value={credentials.password}
								className="w-full rounded-2xl border border-blue-200 dark:border-blue-900/30 bg-blue-50/30 dark:bg-blue-900/10 px-4 py-4 pr-12 text-sm font-mono font-bold text-blue-700 dark:text-blue-400"
							/>
							<button
								onClick={() => handleCopy(credentials.password, "Password")}
								className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-blue-400 hover:text-blue-600"
							>
								{copiedField === "Password" ? (
									<FontAwesomeIcon
										icon={faCheck}
										style={{ fontSize: "16px" }}
									/>
								) : (
									<FontAwesomeIcon icon={faCopy} style={{ fontSize: "16px" }} />
								)}
							</button>
						</div>
					</div>

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
							Role
						</label>
						<div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-4 py-4">
							<span className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
								{credentials.role}
							</span>
						</div>
					</div>

					{/* Professional Email Preview Section */}
					<div className="mt-8 space-y-4">
						<div className="flex items-center justify-between">
							<h3 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-2">
								<FontAwesomeIcon icon={faEnvelope} className="text-blue-600" />
								Email Invitation Format
							</h3>
							<button
								onClick={() => {
									const emailText = `Subject: Welcome to WareSense - Your Account Credentials\n\nDear ${credentials.name},\n\nWelcome to the WareSense Operations Team. Your professional account has been provisioned.\n\nACCESS CREDENTIALS:\n----------------------------------------\nStaff ID: ${credentials.staffId}\nUsername: ${credentials.username}\nTemporary Password: ${credentials.password}\nRole: ${credentials.role}\n----------------------------------------\n\nGETTING STARTED:\n1. Access the portal using the link provided by your supervisor.\n2. Login with the temporary credentials above.\n3. You will be prompted to update your password immediately for security.\n\nSECURITY NOTICE:\nThis is a private corporate system. Do not share these credentials. If you suspect unauthorized access, contact the system administrator immediately.\n\nBest Regards,\nWareSense Management`;
									handleCopy(emailText, "Email Template");
								}}
								className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-700 underline"
							>
								Copy Full Email
							</button>
						</div>

						<div className="rounded-[1.5rem] border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-6 font-serif text-slate-600 dark:text-slate-400 shadow-inner">
							<div className="space-y-4 text-[13px] leading-relaxed">
								<div className="flex items-center gap-3 mb-4">
									<img
										src="/others/favicon.ico"
										alt="Logo"
										className="h-6 w-6"
									/>
									<span className="text-sm font-black uppercase tracking-tighter text-slate-900 dark:text-white">
										WareSense
									</span>
								</div>
								<p className="font-bold text-slate-900 dark:text-slate-200 italic">
									Subject: Welcome to WareSense - Your Account Credentials
								</p>
								<div className="h-px bg-slate-200 dark:bg-slate-800 w-full my-4" />
								<p>Dear {credentials.name},</p>
								<p>
									Welcome to the WareSense Operations Team. Your professional
									account has been provisioned.
								</p>

								<div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 font-mono text-[12px] space-y-1 shadow-sm">
									<p>
										<span className="text-slate-400">Staff ID:</span>{" "}
										{credentials.staffId}
									</p>
									<p>
										<span className="text-slate-400">Username:</span>{" "}
										{credentials.username}
									</p>
									<p>
										<span className="text-slate-400">Password:</span>{" "}
										{credentials.password}
									</p>
								</div>

								<div className="space-y-2">
									<p className="font-bold text-slate-800 dark:text-slate-300">
										Getting Started:
									</p>
									<ul className="list-disc list-inside space-y-1 ml-2">
										<li>Access the portal via the management link.</li>
										<li>Login with your temporary credentials.</li>
										<li>Update your password upon first entry.</li>
									</ul>
								</div>

								<div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400">
									<p>Best Regards,</p>
									<p className="font-black uppercase tracking-tighter text-slate-900 dark:text-white">
										WareSense Management
									</p>
								</div>
							</div>
						</div>
					</div>

					<div className="rounded-2xl border border-blue-100 dark:border-blue-900/30 bg-blue-50 dark:bg-blue-900/10 p-4">
						<div className="flex gap-3">
							<FontAwesomeIcon
								icon={faTriangleExclamation}
								className="h-5 w-5 flex-shrink-0 text-blue-600"
								style={{ fontSize: "20px" }}
							/>
							<div>
								<p className="text-xs font-bold uppercase tracking-wide text-blue-800 dark:text-blue-400">
									Security Notice
								</p>
								<p className="mt-1 text-xs text-blue-700 dark:text-blue-500">
									Staff members should change their password upon first login.
									Never share credentials via unsecured channels.
								</p>
							</div>
						</div>
					</div>
				</div>

				<div className="flex flex-col-reverse gap-3 border-t border-slate-100 dark:border-slate-800 p-5 sm:flex-row sm:justify-end sm:p-8">
					<button
						onClick={onClose}
						className="rounded-2xl bg-blue-600 px-8 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700"
					>
						I've Saved the Credentials
					</button>
				</div>
			</div>
		</div>
	);
}
