import { useEffect, useMemo, useState } from "react";
import { Badge, BadgeCheck, Briefcase, IdCard, KeyRound, Mail, MapPin, Phone, Save, ShieldCheck, UserCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../auth";
import { useAppSelector } from "../store";
import { staffApi } from "../../features/users/api/staffApi";
import { UnifiedCard } from "@/core/styles/Surfaces.styles";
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

type ProfileForm = {
  firstname: string;
  lastname: string;
  middlename: string;
  phone: string;
  address: string;
  resume: string;
};

type PasswordForm = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const emptyPasswordForm: PasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ProfileScreen() {
  const { user, updateUserProfile } = useAuth();
  const { users, information: staffInformation } = useAppSelector(state => state.users);
  
  const staff = users.find((entry) => entry.staff_id === user?.staff_id);
  const info = staffInformation.find((entry) => entry.staff_id === user?.staff_id);
  const fullName = `${user?.firstname ?? ""} ${user?.lastname ?? ""}`.trim();
  const initials = `${user?.firstname?.[0] ?? ""}${user?.lastname?.[0] ?? ""}`.trim() || "U";

  const [profileForm, setProfileForm] = useState<ProfileForm>({
    firstname: "",
    lastname: "",
    middlename: "",
    phone: "",
    address: "",
    resume: "",
  });
  const [passwordForm, setPasswordForm] = useState<PasswordForm>(emptyPasswordForm);
  const [updateProfile] = staffApi.useUpdateProfileMutation();
  const [changePassword] = staffApi.useChangePasswordMutation();
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  useEffect(() => {
    setProfileForm({
      firstname: info?.firstname ?? user?.firstname ?? "",
      lastname: info?.lastname ?? user?.lastname ?? "",
      middlename: info?.middlename ?? "",
      phone: info?.phone_number ? String(info.phone_number) : "",
      address: info?.address ?? "",
      resume: info?.resume ?? "",
    });
  }, [info, user?.firstname, user?.lastname]);

  const profileDirty = useMemo(
    () =>
      profileForm.firstname !== (info?.firstname ?? user?.firstname ?? "") ||
      profileForm.lastname !== (info?.lastname ?? user?.lastname ?? "") ||
      profileForm.middlename !== (info?.middlename ?? "") ||
      profileForm.phone !== (info?.phone_number ? String(info.phone_number) : "") ||
      profileForm.address !== (info?.address ?? "") ||
      profileForm.resume !== (info?.resume ?? ""),
    [info, profileForm, user?.firstname, user?.lastname],
  );

  const handleProfileFieldChange = (field: keyof ProfileForm, value: string) => {
    setProfileForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handlePasswordFieldChange = (field: keyof PasswordForm, value: string) => {
    setPasswordForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSaveProfile = async () => {
    if (!user) {
      return;
    }

    if (!profileForm.firstname.trim() || !profileForm.lastname.trim()) {
      toast.error("First name and last name are required.");
      return;
    }

    setIsSavingProfile(true);
    const phoneDigits = profileForm.phone.replace(/\D/g, "");
    try {
      await updateProfile({
        staffId: user.staff_id,
        firstname: profileForm.firstname.trim(),
        lastname: profileForm.lastname.trim(),
        middlename: profileForm.middlename.trim(),
        address: profileForm.address.trim(),
        phone_number: phoneDigits ? Number(phoneDigits) : 0,
        resume: profileForm.resume.trim(),
      }).unwrap();
    } catch (err: any) {
      toast.error("Unable to save profile changes.");
      setIsSavingProfile(false);
      return;
    }
    setIsSavingProfile(false);

    updateUserProfile({
      firstname: profileForm.firstname.trim(),
      lastname: profileForm.lastname.trim(),
    });
    toast.success("Profile updated.");
  };

  const handleChangePassword = async () => {
    if (!user) {
      return;
    }

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error("Fill in all password fields.");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    setIsSavingPassword(true);
    try {
      await changePassword({
        staffId: user.staff_id,
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      }).unwrap();
    } catch (err: any) {
      toast.error(err.data?.message || "Unable to change password.");
      setIsSavingPassword(false);
      return;
    }
    setIsSavingPassword(false);

    setPasswordForm(emptyPasswordForm);
    toast.success("Password changed.");
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-background px-3 py-6 sm:px-4 lg:px-6">
      <ResponsiveHeader 
        title="Personal Profile" 
        subtitle="Manage your identity & account security"
      />

      <div className="mt-6 min-h-0 flex-1 overflow-y-auto pr-1">
        <div className="grid gap-6 pb-8 lg:grid-cols-2">
          {/* Identity Card */}
          <UnifiedCard className="flex flex-col gap-8 p-6 sm:p-8">
            <div className="flex items-center gap-6">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-slate-900 font-black text-2xl text-white shadow-xl">
                {initials}
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-black tracking-tight text-slate-900 group-hover:text-primary transition-colors uppercase">
                  {fullName || user?.staff_id}
                </h1>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="secondary" className="px-3 py-1 text-[10px] uppercase tracking-widest font-black">
                    {getRoleLabel(user?.staff_type ?? "")}
                  </Badge>
                  <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-600">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {getStatusLabel(staff?.status)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-6 border-t border-slate-100 pt-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">First Name</span>
                  <input 
                    value={profileForm.firstname} 
                    onChange={(e) => handleProfileFieldChange("firstname", e.target.value)}
                    className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3.5 text-sm font-bold text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white" 
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Last Name</span>
                  <input 
                    value={profileForm.lastname} 
                    onChange={(e) => handleProfileFieldChange("lastname", e.target.value)}
                    className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3.5 text-sm font-bold text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white" 
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Phone Number</span>
                  <input 
                    value={profileForm.phone} 
                    onChange={(e) => handleProfileFieldChange("phone", e.target.value)}
                    placeholder="Enter contact number"
                    className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3.5 text-sm font-bold text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white" 
                  />
                </label>
                <div className="space-y-2 opacity-60 grayscale cursor-not-allowed">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Staff ID</span>
                  <div className="h-12 w-full rounded-2xl border border-slate-100 bg-slate-50 px-4 flex items-center font-mono text-xs font-bold">
                    {user?.staff_id}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Address</span>
                  <textarea 
                    value={profileForm.address} 
                    onChange={(e) => handleProfileFieldChange("address", e.target.value)}
                    rows={2}
                    className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3.5 text-sm font-bold text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white resize-none" 
                  />
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button 
                  type="button" 
                  disabled={!profileDirty || isSavingProfile} 
                  onClick={() => void handleSaveProfile()} 
                  className="inline-flex h-12 items-center gap-2 rounded-2xl bg-slate-900 px-6 text-sm font-black uppercase tracking-widest text-white transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:scale-100"
                >
                  <Save size={16} />
                  {isSavingProfile ? "Syncing..." : "Update Details"}
                </button>
              </div>
            </div>
          </UnifiedCard>

          <div className="flex flex-col gap-6">
            {/* Account Card */}
            <UnifiedCard className="p-6 sm:p-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Account Access</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">System provisioned credentials</p>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="group relative rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition-all hover:bg-slate-50">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Primary Email</span>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{user?.email || staff?.email || "No email linked"}</span>
                    <Mail size={14} className="text-slate-200" />
                  </div>
                </div>
                <div className="group relative rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Access Tier</span>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-tighter">{user?.staff_type}</span>
                    <Briefcase size={14} className="text-slate-200" />
                  </div>
                </div>
              </div>
            </UnifiedCard>

            {/* Security Card */}
            <UnifiedCard className="p-6 sm:p-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Security Vault</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Credential Rotation Policy</p>
                </div>
              </div>

              <div className="space-y-4">
                <input 
                  type="password" 
                  placeholder="Current Access Key"
                  value={passwordForm.currentPassword} 
                  onChange={(e) => handlePasswordFieldChange("currentPassword", e.target.value)}
                  className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3.5 text-sm font-bold text-slate-900 outline-none transition focus:border-amber-500 focus:bg-white" 
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <input 
                    type="password" 
                    placeholder="New Key"
                    value={passwordForm.newPassword} 
                    onChange={(e) => handlePasswordFieldChange("newPassword", e.target.value)}
                    className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3.5 text-sm font-bold text-slate-900 outline-none transition focus:border-amber-500 focus:bg-white" 
                  />
                  <input 
                    type="password" 
                    placeholder="Confirm Rotation"
                    value={passwordForm.confirmPassword} 
                    onChange={(e) => handlePasswordFieldChange("confirmPassword", e.target.value)}
                    className="w-full rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3.5 text-sm font-bold text-slate-900 outline-none transition focus:border-amber-500 focus:bg-white" 
                  />
                </div>
                <button 
                  type="button" 
                  disabled={isSavingPassword || !passwordForm.newPassword} 
                  onClick={() => void handleChangePassword()} 
                  className="w-full flex h-12 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 text-sm font-black uppercase tracking-widest text-white transition hover:bg-slate-900 disabled:opacity-40"
                >
                  <KeyRound size={16} />
                  {isSavingPassword ? "Rotating Symbols..." : "Update Credentials"}
                </button>
              </div>
            </UnifiedCard>
          </div>
        </div>
      </div>
    </div>
  );
}
