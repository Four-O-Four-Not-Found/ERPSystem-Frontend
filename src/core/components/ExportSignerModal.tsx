import React, { useState } from "react";
import * as B from "../styles/BaseComponents.styles";
import { useGetStaffQuery } from "../../features/users/api/staffApi";
import { useAuth } from "../../app/auth";
import { X, UserCheck } from "lucide-react";

interface ExportSignerModalProps {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: (signer: { name: string; role: string }) => void;
	title?: string;
}

export default function ExportSignerModal({
	isOpen,
	onClose,
	onConfirm,
	title = "Select Authorizing Admin",
}: ExportSignerModalProps) {
	const { user } = useAuth();
	const { data: staffData, isLoading } = useGetStaffQuery({
		pageNumber: 1,
		pageSize: 1000,
	});

	const [selectedAdminId, setSelectedAdminId] = useState<string>("");

	if (!isOpen) return null;

	const admins = (staffData?.data || []).filter(
		(staff: any) =>
			(staff.staff_type || staff.role || "").toLowerCase() === "admin",
	);

	const handleConfirm = () => {
		const admin = admins.find(
			(a: any) => String(a.staff_id || a.id) === String(selectedAdminId),
		);
		if (admin) {
			const firstName = admin.firstname || admin.information?.firstname || "";
			const lastName = admin.lastname || admin.information?.lastname || "";
			onConfirm({
				name:
					`${firstName} ${lastName}`.trim() ||
					admin.username ||
					"Authorized Admin",
				role: "Owner", // As requested by user: "below is the role of owner (for the admin roles)"
			});
		}
	};

	return (
		<div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
			<div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-200">
				{/* Header */}
				<div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
					<div className="flex items-center gap-3">
						<div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
							<UserCheck size={20} />
						</div>
						<div>
							<h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">
								{title}
							</h3>
							<p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
								Compliance & Authorization Required
							</p>
						</div>
					</div>
					<button
						onClick={onClose}
						className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
					>
						<X size={20} />
					</button>
				</div>

				{/* Body */}
				<div className="p-8 space-y-6">
					<div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl flex gap-4">
						<div className="text-blue-600 mt-1">
							<UserCheck size={18} />
						</div>
						<div className="space-y-1">
							<p className="text-[11px] font-bold text-blue-900 leading-tight">
								Authorization Policy
							</p>
							<p className="text-[10px] text-blue-700/80 leading-relaxed">
								You are exporting sensitive system data. Please select an
								administrator to counter-sign this document for official
								registry.
							</p>
						</div>
					</div>

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Select Administrator
						</label>
						<B.Select
							value={selectedAdminId}
							onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
								setSelectedAdminId(e.target.value)
							}
							className="w-full"
						>
							<option value="">Choose an Admin...</option>
							{admins.map((admin: any) => {
								const firstName =
									admin.firstname || admin.information?.firstname || "";
								const lastName =
									admin.lastname || admin.information?.lastname || "";
								const fullName = `${firstName} ${lastName}`.trim();
								const staffId = admin.staff_id || admin.id;
								return (
									<option key={staffId} value={staffId}>
										{fullName || admin.username}
									</option>
								);
							})}
						</B.Select>
					</div>
				</div>

				{/* Footer */}
				<div className="p-6 bg-slate-50/50 border-t border-slate-100 flex gap-3">
					<B.Button
						variant="secondary"
						onClick={onClose}
						className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest"
					>
						Cancel
					</B.Button>
					<B.Button
						variant="primary"
						disabled={!selectedAdminId || isLoading}
						onClick={handleConfirm}
						className="flex-2 py-4 text-[10px] font-black uppercase tracking-widest"
					>
						Authorize Export
					</B.Button>
				</div>
			</div>
		</div>
	);
}
