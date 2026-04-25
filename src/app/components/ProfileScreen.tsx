import { useMemo } from "react";
import {
	faBriefcase,
	faIdCard,
	faKey,
	faEnvelope,
	faPhone,
	faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "../auth";
import { useAppSelector } from "../store";
import { Badge, UnifiedCard } from "@/core/styles/Surfaces.styles";
import ResponsiveHeader from "./ui/ResponsiveHeader";

function getRoleLabel(role: string) {
	switch (role) {
		case "inventory_manager":
			return "Inventory Manager";
		case "logistics":
			return "Logistics Driver";
		case "cashier":
			return "Cashier";
		case "admin":
			return "Admin";
		default:
			return role;
	}
}

function getStatusLabel(status?: string) {
	return status === "inactive" ? "Inactive" : "Active";
}

export default function ProfileScreen() {
	const { user } = useAuth();
	const { users, information: staffInformation } = useAppSelector(
		(state) => state.users,
	);

	const staff = users.find((entry) => entry.staff_id === user?.staff_id);
	const info = staffInformation.find(
		(entry) => entry.staff_id === user?.staff_id,
	);
	const fullName = `${user?.firstname ?? ""} ${user?.lastname ?? ""}`.trim();
	const initials =
		`${user?.firstname?.[0] ?? ""}${user?.lastname?.[0] ?? ""}`.trim() || "U";

	const profileRows = useMemo(
		() => [
			{ label: "First Name", value: info?.firstname ?? user?.firstname ?? "N/A" },
			{ label: "Last Name", value: info?.lastname ?? user?.lastname ?? "N/A" },
			{ label: "Phone Number", value: info?.phone_number ?? "N/A" },
			{ label: "Address", value: info?.address ?? "N/A" },
		],
		[info, user?.firstname, user?.lastname],
	);

	return (
		<div className="flex h-full min-h-0 flex-col overflow-hidden bg-background px-3 py-6 sm:px-4 lg:px-6">
			<ResponsiveHeader
				title="Personal Profile"
				subtitle="Read-only account details from the current backup API"
			/>

			<div className="mt-6 min-h-0 flex-1 overflow-y-auto pr-1">
				<div className="grid gap-6 pb-8 lg:grid-cols-2">
					<UnifiedCard className="flex flex-col gap-8">
						<div className="flex items-center gap-6">
							<div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-slate-900 font-black text-2xl text-white shadow-xl">
								{initials}
							</div>
							<div className="min-w-0">
								<h1 className="truncate text-2xl font-black tracking-tight text-slate-900 uppercase">
									{fullName || user?.staff_id}
								</h1>
								<div className="mt-1 flex items-center gap-2">
									<Badge
										variant="secondary"
										className="px-3 py-1 text-[10px] uppercase tracking-widest font-black"
									>
										{getRoleLabel(user?.staff_type ?? "")}
									</Badge>
									<span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
										{getStatusLabel(staff?.status)}
									</span>
								</div>
							</div>
						</div>

						<div className="grid gap-4 border-t border-slate-100 pt-8">
							{profileRows.map((row) => (
								<div
									key={row.label}
									className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4"
								>
									<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
										{row.label}
									</div>
									<div className="mt-2 text-sm font-bold text-slate-900">
										{row.value || "N/A"}
									</div>
								</div>
							))}
							<div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs font-bold text-slate-500">
								Profile editing is disabled because the backup API does not expose profile update endpoints.
							</div>
						</div>
					</UnifiedCard>

					<div className="flex flex-col gap-6">
						<UnifiedCard>
							<div className="flex items-center gap-4 mb-8">
								<div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
									<FontAwesomeIcon icon={faShieldHalved} style={{ fontSize: "20px" }} />
								</div>
								<div>
									<h3 className="text-sm font-black uppercase tracking-widest text-slate-900">
										Account Access
									</h3>
									<p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
										System provisioned credentials
									</p>
								</div>
							</div>
							<div className="grid gap-4">
								<div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
									<div className="flex items-center justify-between">
										<div>
											<div className="text-[9px] font-black uppercase tracking-widest text-slate-400">
												Staff ID
											</div>
											<div className="mt-1 text-xs font-bold text-slate-900">
												{user?.staff_id || "N/A"}
											</div>
										</div>
										<FontAwesomeIcon icon={faIdCard} style={{ fontSize: "14px" }} className="text-slate-300" />
									</div>
								</div>
								<div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
									<div className="flex items-center justify-between">
										<div>
											<div className="text-[9px] font-black uppercase tracking-widest text-slate-400">
												Primary Email
											</div>
											<div className="mt-1 text-xs font-bold text-slate-900">
												{user?.email || staff?.email || "No email linked"}
											</div>
										</div>
										<FontAwesomeIcon icon={faEnvelope} style={{ fontSize: "14px" }} className="text-slate-300" />
									</div>
								</div>
								<div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
									<div className="flex items-center justify-between">
										<div>
											<div className="text-[9px] font-black uppercase tracking-widest text-slate-400">
												Access Tier
											</div>
											<div className="mt-1 text-xs font-bold text-slate-900 uppercase">
												{getRoleLabel(user?.staff_type ?? "")}
											</div>
										</div>
										<FontAwesomeIcon icon={faBriefcase} style={{ fontSize: "14px" }} className="text-slate-300" />
									</div>
								</div>
								<div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
									<div className="flex items-center justify-between">
										<div>
											<div className="text-[9px] font-black uppercase tracking-widest text-slate-400">
												Phone
											</div>
											<div className="mt-1 text-xs font-bold text-slate-900">
												{info?.phone_number || "N/A"}
											</div>
										</div>
										<FontAwesomeIcon icon={faPhone} style={{ fontSize: "14px" }} className="text-slate-300" />
									</div>
								</div>
							</div>
						</UnifiedCard>

						<UnifiedCard>
							<div className="flex items-center gap-4 mb-8">
								<div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
									<FontAwesomeIcon icon={faKey} style={{ fontSize: "20px" }} />
								</div>
								<div>
									<h3 className="text-sm font-black uppercase tracking-widest text-slate-900">
										Security Vault
									</h3>
									<p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
										Password management not exposed by the backup API
									</p>
								</div>
							</div>
							<div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs font-bold text-slate-500">
								Password changes are unavailable until the backend exposes a dedicated password endpoint.
							</div>
						</UnifiedCard>
					</div>
				</div>
			</div>
		</div>
	);
}
