import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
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
import { useAuth } from "../../../app/auth";
import { useAppSelector } from "../../../app/store";
import { Badge, UnifiedCard } from "../../../core/styles/Surfaces.styles";
import ResponsiveHeader from "../../../app/components/ui/ResponsiveHeader";
import { staffApi } from "../api/staffApi";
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
	const navigate = useNavigate();
	const { user, updateUserProfile } = useAuth();
	const { users } = useAppSelector((state: any) => state.users);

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

	const [updateProfileMutation, { isLoading: isUpdatingProfile }] =
		staffApi.useUpdateProfileMutation();
	const [changePasswordMutation, { isLoading: isChangingPassword }] =
		staffApi.useChangePasswordMutation();

	const staff = users.find((entry: any) => entry.staff_id === user?.staff_id);
	const fullName = `${user?.firstname ?? ""} ${user?.lastname ?? ""}`.trim();
	const initials =
		`${user?.firstname?.[0] ?? ""}${user?.lastname?.[0] ?? ""}`.trim() || "U";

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
			setPasswordForm({
				oldPassword: "",
				newPassword: "",
				confirmPassword: "",
			});
			toast.success("Password changed successfully");
		} catch (err: any) {
			toast.error(err?.data?.message || "Failed to change password");
		}
	};

	const profileRows = useMemo(
		() => [
			{
				label: "First Name",
				key: "firstname",
				value: user?.firstname ?? "N/A",
			},
			{ label: "Last Name", key: "lastname", value: user?.lastname ?? "N/A" },
			{
				label: "Phone Number",
				key: "phone_number",
				value: user?.phone_number || "N/A",
			},
		],
		[user],
	);

	return (
		<div className="flex h-full min-h-0 flex-col overflow-hidden bg-background px-4 py-8 sm:px-6 lg:px-8">
			<ResponsiveHeader
				title="Account Settings"
				subtitle="Manage your professional profile and security preferences"
				actions={
					(user?.staff_type === "logistics" ||
						user?.staff_type === "cashier") && (
						<button
							onClick={() =>
								navigate(
									user.staff_type === "logistics" ? "/logistics" : "/pos",
								)
							}
							className="px-4 py-2 bg-slate-100 dark:bg-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-black/5 hover:bg-slate-200 transition-colors flex items-center gap-2"
						>
							<FontAwesomeIcon
								icon={user.staff_type === "logistics" ? faBriefcase : faIdCard}
								className="text-[10px]"
							/>
							{user.staff_type === "logistics"
								? "Back to Pending Deliveries"
								: "Back to POS Terminal"}
						</button>
					)
				}
			/>

			<div className="mt-8 min-h-0 flex-1 overflow-y-auto pr-2 custom-scrollbar">
				<div className="mx-auto max-w-6xl grid gap-8 lg:grid-cols-3">
					{/* Left Column: Avatar & Quick Info */}
					<div className="lg:col-span-1 space-y-6">
						<UnifiedCard className="text-center p-8 border-none shadow-sm ring-1 ring-border bg-card">
							<div className="relative inline-block">
								<div className="flex h-28 w-28 mx-auto items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-slate-800 to-slate-900 dark:from-slate-700 dark:to-slate-800 font-black text-3xl text-white shadow-2xl ring-4 ring-white dark:ring-slate-800">
									{initials}
								</div>
								<div className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg ring-4 ring-white dark:ring-slate-800">
									<div className="h-3 w-3 rounded-full bg-white animate-pulse" />
								</div>
							</div>

							<div className="mt-6">
								<h2 className="text-xl font-black tracking-tight text-foreground uppercase">
									{fullName || user?.username}
								</h2>
								<p className="mt-1 text-xs font-bold text-muted-foreground uppercase tracking-[0.1em]">
									{user?.username}
								</p>
							</div>

							<div className="mt-6 flex flex-col gap-2">
								<Badge
									variant="secondary"
									className="w-full justify-center py-2 text-[10px] uppercase tracking-widest font-black bg-secondary text-secondary-foreground border-border"
								>
									<FontAwesomeIcon
										icon={faBriefcase}
										className="mr-2 opacity-50"
									/>
									{getRoleLabel(user?.staff_type ?? "")}
								</Badge>
								<div className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-500/20">
									<div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
									<span className="text-[10px] font-black uppercase tracking-widest">
										Account {staff?.status || "Active"}
									</span>
								</div>
							</div>
							<div className="mt-8 pt-6 border-t border-border space-y-4 text-left">
								<div>
									<p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
										Staff Reference ID
									</p>
									<p className="mt-1 text-sm font-bold text-foreground font-mono tracking-tighter truncate">
										{user?.staff_id}
									</p>
								</div>
								<div>
									<p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
										Login Username
									</p>
									<div className="mt-1 flex items-center justify-between">
										<p className="text-sm font-bold text-foreground">
											{user?.username}
										</p>
										<FontAwesomeIcon
											icon={faLock}
											className="text-[10px] text-muted-foreground/30"
										/>
									</div>
								</div>
							</div>
						</UnifiedCard>
					</div>

					{/* Center/Right Column: Details & Security */}
					<div className="lg:col-span-2 space-y-6">
						{/* Personal Information & Security Vault */}
						<UnifiedCard className="p-8 border-none shadow-sm ring-1 ring-border bg-card">
							<div className="flex items-center justify-between mb-8">
								<div className="flex items-center gap-4">
									<div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
										<FontAwesomeIcon
											icon={faShieldHalved}
											className="text-lg"
										/>
									</div>
									<div>
										<h3 className="text-sm font-black uppercase tracking-widest text-foreground">
											Personal Information
										</h3>
										<p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
											Basic contact and identity details
										</p>
									</div>
								</div>

								{!isEditing ? (
									<button
										onClick={() => setIsEditing(true)}
										className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest transition-all hover:bg-primary-hover active:scale-95 shadow-lg shadow-primary/10"
									>
										<FontAwesomeIcon
											icon={faUserPen}
											className="text-xs transition-transform group-hover:scale-110"
										/>
										Modify Profile
									</button>
								) : (
									<div className="flex gap-2">
										<button
											onClick={() => setIsEditing(false)}
											className="px-4 py-2 rounded-xl bg-secondary text-secondary-foreground text-[10px] font-black uppercase tracking-widest transition-all hover:opacity-80"
										>
											Discard
										</button>
										<button
											onClick={handleUpdateProfile}
											disabled={isUpdatingProfile}
											className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest transition-all hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
										>
											{isUpdatingProfile ? "Saving..." : "Save Changes"}
										</button>
									</div>
								)}
							</div>

							<div className="grid gap-6 sm:grid-cols-2">
								{profileRows.map((row) => (
									<div
										key={row.label}
										className={`relative p-5 rounded-2xl border transition-all ${isEditing ? "bg-input-background border-primary/30 shadow-sm" : "bg-secondary/20 border-border"}`}
									>
										<label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
											{row.label}
										</label>
										{!isEditing ? (
											<div className="text-sm font-bold text-foreground">
												{row.value || "—"}
											</div>
										) : (
											<input
												type="text"
												value={(editForm as any)[row.key]}
												onChange={(e) =>
													setEditForm({
														...editForm,
														[row.key]: e.target.value,
													})
												}
												className="w-full bg-transparent text-sm font-bold text-foreground outline-none placeholder:text-muted-foreground/30 border-none p-0 focus:ring-0"
												placeholder={`Enter ${row.label}`}
											/>
										)}
									</div>
								))}
								<div
									className={`relative p-5 rounded-2xl border transition-all ${isEditing ? "bg-input-background border-primary/30 shadow-sm" : "bg-secondary/20 border-border"}`}
								>
									<label className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
										Corporate Email
									</label>
									{!isEditing ? (
										<div className="text-sm font-bold text-foreground">
											{user?.email || "—"}
										</div>
									) : (
										<input
											type="email"
											value={editForm.email}
											onChange={(e) =>
												setEditForm({ ...editForm, email: e.target.value })
											}
											className="w-full bg-transparent text-sm font-bold text-foreground outline-none placeholder:text-muted-foreground/30 border-none p-0 focus:ring-0"
											placeholder="Enter Email"
										/>
									)}
								</div>
							</div>

							<div className="mt-12 pt-8 border-t border-border">
								<div className="flex items-center justify-between mb-6">
									<div className="flex items-center gap-4">
										<div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
											<FontAwesomeIcon icon={faKey} className="text-lg" />
										</div>
										<div>
											<h3 className="text-sm font-black uppercase tracking-widest text-foreground">
												Security Vault
											</h3>
											<p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
												Access & authentication management
											</p>
										</div>
									</div>
									{!showPasswordModal && (
										<button
											onClick={() => setShowPasswordModal(true)}
											className="px-4 py-2 rounded-xl border-2 border-amber-500 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-amber-50 dark:hover:bg-amber-500/5 active:scale-95"
										>
											Update Credentials
										</button>
									)}
								</div>

								{!showPasswordModal ? (
									<div className="flex items-center gap-4 p-5 rounded-2xl bg-amber-50/30 dark:bg-amber-500/5 border border-amber-100/50 dark:border-amber-500/10">
										<div className="h-10 w-10 flex items-center justify-center rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400">
											<FontAwesomeIcon icon={faLock} />
										</div>
										<p className="text-xs font-bold text-muted-foreground">
											Your password was last updated by the system. It is
											recommended to update it periodically.
										</p>
									</div>
								) : (
									<div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
										<div className="grid gap-4 sm:grid-cols-2">
											<div className="space-y-2">
												<label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
													Current Secret Key
												</label>
												<input
													type="password"
													value={passwordForm.oldPassword}
													onChange={(e) =>
														setPasswordForm({
															...passwordForm,
															oldPassword: e.target.value,
														})
													}
													className="w-full rounded-xl border border-border bg-input-background p-4 text-sm font-bold text-foreground outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/5 transition-all"
													placeholder="••••••••"
												/>
											</div>
											<div className="hidden sm:block" />
											<div className="space-y-2">
												<label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
													New Secret Key
												</label>
												<input
													type="password"
													value={passwordForm.newPassword}
													onChange={(e) =>
														setPasswordForm({
															...passwordForm,
															newPassword: e.target.value,
														})
													}
													className="w-full rounded-xl border border-border bg-input-background p-4 text-sm font-bold text-foreground outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/5 transition-all"
													placeholder="••••••••"
												/>
											</div>
											<div className="space-y-2">
												<label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
													Confirm Secret Key
												</label>
												<input
													type="password"
													value={passwordForm.confirmPassword}
													onChange={(e) =>
														setPasswordForm({
															...passwordForm,
															confirmPassword: e.target.value,
														})
													}
													className="w-full rounded-xl border border-border bg-input-background p-4 text-sm font-bold text-foreground outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/5 transition-all"
													placeholder="••••••••"
												/>
											</div>
										</div>

										<div className="flex gap-3 justify-end pt-4 border-t border-border">
											<button
												onClick={() => {
													setShowPasswordModal(false);
													setPasswordForm({
														oldPassword: "",
														newPassword: "",
														confirmPassword: "",
													});
												}}
												className="px-6 py-3 rounded-xl bg-secondary text-secondary-foreground text-[10px] font-black uppercase tracking-widest hover:opacity-80"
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
							</div>
						</UnifiedCard>
					</div>
				</div>
			</div>
		</div>
	);
}
