import { useMemo, useState } from "react";
import {
	faBriefcase,
	faIdCard,
	faKey,
	faEnvelope,
	faPhone,
	faShieldHalved,
	faUserPen,
	faCheck,
	faXmark,
	faLock,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "../auth";
import { useAppSelector } from "../store";
import { Badge, UnifiedCard } from "@/core/styles/Surfaces.styles";
import ResponsiveHeader from "./ui/ResponsiveHeader";
import { staffApi } from "@/features/users/api/staffApi";
import { toast } from "sonner";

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

export default function ProfileScreen() {
	const { user, updateUserProfile } = useAuth();
	const { users } = useAppSelector((state) => state.users);

	const [isEditing, setIsEditing] = useState(false);
	const [showPasswordModal, setShowPasswordModal] = useState(false);
	
	const [editForm, setEditForm] = useState({
		firstname: user?.firstname || "",
		lastname: user?.lastname || "",
		email: user?.email || "",
		phone_number: user?.phone_number || "",
	});

	const [passwordForm, setPasswordForm] = useState({
		oldPassword: "",
		newPassword: "",
		confirmPassword: "",
	});

	const [updateProfileMutation, { isLoading: isUpdatingProfile }] = staffApi.useUpdateProfileMutation();
	const [changePasswordMutation, { isLoading: isChangingPassword }] = staffApi.useChangePasswordMutation();

	const staff = users.find((entry) => entry.staff_id === user?.staff_id);
	const fullName = `${user?.firstname ?? ""} ${user?.lastname ?? ""}`.trim();
	const initials = `${user?.firstname?.[0] ?? ""}${user?.lastname?.[0] ?? ""}`.trim() || "U";

	const handleUpdateProfile = async () => {
		try {
			await updateProfileMutation(editForm).unwrap();
			updateUserProfile(editForm);
			setIsEditing(false);
			toast.success("Profile updated successfully");
		} catch (err: any) {
			toast.error(err?.data?.message || "Failed to update profile");
		}
	};

	const handleChangePassword = async () => {
		if (!passwordForm.oldPassword || !passwordForm.newPassword) {
			toast.error("Please fill in all password fields");
			return;
		}
		if (passwordForm.newPassword !== passwordForm.confirmPassword) {
			toast.error("New passwords do not match");
			return;
		}

		try {
			await changePasswordMutation({
				oldPassword: passwordForm.oldPassword,
				newPassword: passwordForm.newPassword,
			}).unwrap();
			setShowPasswordModal(false);
			setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
			toast.success("Password changed successfully");
		} catch (err: any) {
			toast.error(err?.data?.message || "Failed to change password");
		}
	};

	const profileRows = useMemo(
		() => [
			{ label: "First Name", key: "firstname", value: user?.firstname ?? "N/A" },
			{ label: "Last Name", key: "lastname", value: user?.lastname ?? "N/A" },
			{ label: "Phone Number", key: "phone_number", value: user?.phone_number || "N/A" },
		],
		[user],
	);

	return (
		<div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#F8FAFC] px-4 py-8 sm:px-6 lg:px-8">
			<ResponsiveHeader
				title="Account Settings"
				subtitle="Manage your professional profile and security preferences"
			/>

			<div className="mt-8 min-h-0 flex-1 overflow-y-auto pr-2 custom-scrollbar">
				<div className="mx-auto max-w-6xl grid gap-8 lg:grid-cols-3">
					
					{/* Left Column: Avatar & Quick Info */}
					<div className="lg:col-span-1 space-y-6">
						<UnifiedCard className="text-center p-8 border-none shadow-sm ring-1 ring-slate-200/60">
							<div className="relative inline-block">
								<div className="flex h-28 w-28 mx-auto items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-slate-800 to-slate-900 font-black text-3xl text-white shadow-2xl ring-4 ring-white">
									{initials}
								</div>
								<div className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg ring-4 ring-white">
									<div className="h-3 w-3 rounded-full bg-white animate-pulse" />
								</div>
							</div>
							
							<div className="mt-6">
								<h2 className="text-xl font-black tracking-tight text-slate-900 uppercase">
									{fullName || user?.username}
								</h2>
								<p className="mt-1 text-xs font-bold text-slate-400 uppercase tracking-[0.1em]">
									{user?.username}
								</p>
							</div>

							<div className="mt-6 flex flex-col gap-2">
								<Badge variant="secondary" className="w-full justify-center py-2 text-[10px] uppercase tracking-widest font-black bg-slate-50 text-slate-600 border-slate-100">
									<FontAwesomeIcon icon={faBriefcase} className="mr-2 opacity-50" />
									{getRoleLabel(user?.staff_type ?? "")}
								</Badge>
								<div className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-50/50 text-emerald-600 border border-emerald-100/50">
									<div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
									<span className="text-[10px] font-black uppercase tracking-widest">
										Account {staff?.status || "Active"}
									</span>
								</div>
							</div>
						</UnifiedCard>

						<UnifiedCard className="p-6 border-none shadow-sm ring-1 ring-slate-200/60">
							<div className="flex items-center gap-4 mb-6">
								<div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
									<FontAwesomeIcon icon={faIdCard} className="text-lg" />
								</div>
								<h3 className="text-xs font-black uppercase tracking-widest text-slate-900">Identification</h3>
							</div>
							<div className="space-y-4">
								<div className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100/50">
									<p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Staff Reference ID</p>
									<p className="mt-1 text-sm font-bold text-slate-900 font-mono tracking-tighter">{user?.staff_id}</p>
								</div>
								<div className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100/50">
									<p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Login Username</p>
									<div className="mt-1 flex items-center justify-between">
										<p className="text-sm font-bold text-slate-900">{user?.username}</p>
										<FontAwesomeIcon icon={faLock} className="text-[10px] text-slate-300" />
									</div>
								</div>
							</div>
						</UnifiedCard>
					</div>

					{/* Center/Right Column: Details & Security */}
					<div className="lg:col-span-2 space-y-6">
						
						{/* Personal Information */}
						<UnifiedCard className="p-8 border-none shadow-sm ring-1 ring-slate-200/60">
							<div className="flex items-center justify-between mb-8">
								<div className="flex items-center gap-4">
									<div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
										<FontAwesomeIcon icon={faShieldHalved} className="text-lg" />
									</div>
									<div>
										<h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Personal Information</h3>
										<p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Basic contact and identity details</p>
									</div>
								</div>
								
								{!isEditing ? (
									<button
										onClick={() => setIsEditing(true)}
										className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest transition-all hover:bg-slate-800 active:scale-95 shadow-lg shadow-slate-200"
									>
										<FontAwesomeIcon icon={faUserPen} className="text-xs transition-transform group-hover:scale-110" />
										Modify Profile
									</button>
								) : (
									<div className="flex gap-2">
										<button
											onClick={() => setIsEditing(false)}
											className="px-4 py-2 rounded-xl bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-slate-200"
										>
											Discard
										</button>
										<button
											onClick={handleUpdateProfile}
											disabled={isUpdatingProfile}
											className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest transition-all hover:bg-emerald-600 shadow-lg shadow-emerald-200 disabled:opacity-50"
										>
											{isUpdatingProfile ? "Saving..." : "Save Changes"}
										</button>
									</div>
								)}
							</div>

							<div className="grid gap-6 sm:grid-cols-2">
								{profileRows.map((row) => (
									<div key={row.label} className={`relative p-5 rounded-2xl border transition-all ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-slate-50/50 border-slate-100'}`}>
										<label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
											{row.label}
										</label>
										{!isEditing ? (
											<div className="text-sm font-bold text-slate-900">
												{row.value || "—"}
											</div>
										) : (
											<input
												type="text"
												value={(editForm as any)[row.key]}
												onChange={(e) => setEditForm({ ...editForm, [row.key]: e.target.value })}
												className="w-full bg-transparent text-sm font-bold text-slate-900 outline-none placeholder:text-slate-300 border-none p-0 focus:ring-0"
												placeholder={`Enter ${row.label}`}
											/>
										)}
									</div>
								))}
								<div className={`relative p-5 rounded-2xl border transition-all ${isEditing ? 'bg-white border-blue-200 shadow-sm' : 'bg-slate-50/50 border-slate-100'}`}>
									<label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
										Corporate Email
									</label>
									{!isEditing ? (
										<div className="text-sm font-bold text-slate-900">
											{user?.email || "—"}
										</div>
									) : (
										<input
											type="email"
											value={editForm.email}
											onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
											className="w-full bg-transparent text-sm font-bold text-slate-900 outline-none placeholder:text-slate-300 border-none p-0 focus:ring-0"
											placeholder="Enter Email"
										/>
									)}
								</div>
							</div>
						</UnifiedCard>

						{/* Security & Password */}
						<UnifiedCard className="p-8 border-none shadow-sm ring-1 ring-slate-200/60 overflow-hidden relative">
							<div className="absolute top-0 left-0 w-1 bg-amber-500 h-full" />
							
							<div className="flex items-center justify-between mb-8">
								<div className="flex items-center gap-4">
									<div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
										<FontAwesomeIcon icon={faKey} className="text-lg" />
									</div>
									<div>
										<h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Security Vault</h3>
										<p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Access & authentication management</p>
									</div>
								</div>
								{!showPasswordModal && (
									<button
										onClick={() => setShowPasswordModal(true)}
										className="px-4 py-2 rounded-xl border-2 border-amber-500 text-amber-600 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-amber-50 active:scale-95"
									>
										Update Credentials
									</button>
								)}
							</div>

							{!showPasswordModal ? (
								<div className="flex items-center gap-4 p-5 rounded-2xl bg-amber-50/30 border border-amber-100/50">
									<div className="h-10 w-10 flex items-center justify-center rounded-full bg-amber-100 text-amber-600">
										<FontAwesomeIcon icon={faLock} />
									</div>
									<p className="text-xs font-bold text-slate-600">
										Your password was last updated by the system. It is recommended to update it periodically.
									</p>
								</div>
							) : (
								<div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
									<div className="grid gap-4 sm:grid-cols-2">
										<div className="space-y-2">
											<label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Current Secret Key</label>
											<input
												type="password"
												value={passwordForm.oldPassword}
												onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
												className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/5 transition-all"
												placeholder="••••••••"
											/>
										</div>
										<div className="hidden sm:block" />
										<div className="space-y-2">
											<label className="text-[9px] font-black uppercase tracking-widest text-slate-400">New Secret Key</label>
											<input
												type="password"
												value={passwordForm.newPassword}
												onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
												className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/5 transition-all"
												placeholder="••••••••"
											/>
										</div>
										<div className="space-y-2">
											<label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Confirm Secret Key</label>
											<input
												type="password"
												value={passwordForm.confirmPassword}
												onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
												className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/5 transition-all"
												placeholder="••••••••"
											/>
										</div>
									</div>
									
									<div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
										<button
											onClick={() => {
												setShowPasswordModal(false);
												setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
											}}
											className="px-6 py-3 rounded-xl bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest hover:bg-slate-100"
										>
											Cancel
										</button>
										<button
											onClick={handleChangePassword}
											disabled={isChangingPassword}
											className="px-8 py-3 rounded-xl bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-500/20 hover:bg-amber-600 disabled:opacity-50"
										>
											{isChangingPassword ? "Verifying..." : "Confirm Update"}
										</button>
									</div>
								</div>
							)}
						</UnifiedCard>

					</div>
				</div>
			</div>
		</div>
	);
}
