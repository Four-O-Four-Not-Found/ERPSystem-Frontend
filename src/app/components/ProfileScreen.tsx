import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, Briefcase, IdCard, KeyRound, Mail, MapPin, Phone, Save, ShieldCheck, UserCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../auth";
import { useStaffInformationData, useStaffsData } from "../data/erpStore";
import { supabase } from "../../lib/supabase";

function getRoleLabel(role: string) {
  switch (role) {
    case "inventory_manager":
      return "Inventory Manager";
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
  const [staffs] = useStaffsData();
  const [staffInformation] = useStaffInformationData();
  const staff = staffs.find((entry) => entry.staff_id === user?.staff_id);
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
    const { error } = await supabase.rpc("update_staff_profile", {
      target_staff_id: user.staff_id,
      next_firstname: profileForm.firstname.trim(),
      next_lastname: profileForm.lastname.trim(),
      next_middlename: profileForm.middlename.trim(),
      next_address: profileForm.address.trim(),
      next_phone_number: phoneDigits ? Number(phoneDigits) : 0,
      next_resume: profileForm.resume.trim(),
    });
    setIsSavingProfile(false);

    if (error) {
      toast.error("Unable to save profile changes.");
      return;
    }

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
    const { data, error } = await supabase.rpc("change_staff_password", {
      target_staff_id: user.staff_id,
      current_password: passwordForm.currentPassword,
      next_password: passwordForm.newPassword,
    });
    setIsSavingPassword(false);

    if (error) {
      toast.error("Unable to change password.");
      return;
    }

    if (!data) {
      toast.error("Current password is incorrect.");
      return;
    }

    setPasswordForm(emptyPasswordForm);
    toast.success("Password changed.");
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(22,163,74,0.14),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(220,38,38,0.12),_transparent_30%),linear-gradient(180deg,_#f8fffb_0%,_#ffffff_42%,_#fff8f6_100%)] px-3 py-6 sm:px-4 lg:px-6">
      <div className="flex-shrink-0">
        <div className="relative w-full overflow-hidden rounded-[1.75rem] bg-[linear-gradient(135deg,_#14532d_0%,_#16a34a_46%,_#b91c1c_100%)] px-6 py-8 text-white sm:px-8 sm:py-10">
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.45)_1px,transparent_1px)] [background-size:18px_18px]" />
          <div className="relative flex min-w-0 flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-white/20 bg-white/10 text-2xl font-semibold shadow-lg backdrop-blur">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium uppercase tracking-[0.24em] text-white/70">Staff Profile</p>
                <h1 className="mt-2 truncate text-2xl font-semibold sm:text-3xl">{fullName || user?.staff_id}</h1>
                <p className="mt-2 text-sm text-white/80 sm:text-base">{getRoleLabel(user?.staff_type ?? "")}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:flex-shrink-0">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                <div className="text-xs uppercase tracking-[0.16em] text-white/60">Account Status</div>
                <div className="mt-2 flex items-center gap-2 text-sm font-medium text-white">
                  <BadgeCheck size={16} />
                  {getStatusLabel(staff?.status)}
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                <div className="text-xs uppercase tracking-[0.16em] text-white/60">Staff ID</div>
                <div className="mt-2 flex items-center gap-2 text-sm font-medium text-white">
                  <IdCard size={16} />
                  {user?.staff_id}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 min-h-0 flex-1 overflow-y-auto pr-1">
        <div className="grid gap-5 pb-1 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
                  <UserCircle2 size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Personal Details</h2>
                  <p className="text-sm text-slate-500">You can update your own profile details here.</p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">First Name</div>
                  <input value={profileForm.firstname} onChange={(event) => handleProfileFieldChange("firstname", event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-300" />
                </label>
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Last Name</div>
                  <input value={profileForm.lastname} onChange={(event) => handleProfileFieldChange("lastname", event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-300" />
                </label>
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Middle Name</div>
                  <input value={profileForm.middlename} onChange={(event) => handleProfileFieldChange("middlename", event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-300" />
                </label>
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Phone Number</div>
                  <input value={profileForm.phone} onChange={(event) => handleProfileFieldChange("phone", event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-300" />
                </label>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-red-100 p-3 text-red-700">
                  <MapPin size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Address & Resume</h2>
                  <p className="text-sm text-slate-500">Editable profile notes stored in Supabase.</p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Address</div>
                  <textarea value={profileForm.address} onChange={(event) => handleProfileFieldChange("address", event.target.value)} rows={3} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-300" />
                </label>
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Resume</div>
                  <textarea value={profileForm.resume} onChange={(event) => handleProfileFieldChange("resume", event.target.value)} rows={4} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-300" />
                </label>
              </div>

              <div className="mt-5 flex justify-end">
                <button type="button" disabled={!profileDirty || isSavingProfile} onClick={() => void handleSaveProfile()} className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
                  <Save size={16} />
                  {isSavingProfile ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-100 p-3 text-emerald-700">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Account Access</h2>
                  <p className="text-sm text-slate-500">Email is read-only. Other account details are shown for reference.</p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                    <Briefcase size={14} />
                    Role
                  </div>
                  <div className="mt-2 text-sm font-medium text-slate-900">{getRoleLabel(user?.staff_type ?? "")}</div>
                </div>
                <label className="block rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                    <Mail size={14} />
                    Email
                  </div>
                  <input value={user?.email || staff?.email || ""} readOnly className="mt-2 w-full bg-transparent text-sm font-medium text-slate-900 outline-none" />
                </label>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                    <Phone size={14} />
                    Contact
                  </div>
                  <div className="mt-2 text-sm font-medium text-slate-900">{profileForm.phone || "No contact number saved."}</div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-amber-100 bg-[linear-gradient(180deg,rgba(255,251,235,0.95),rgba(255,255,255,1))] p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Change Password</h2>
                  <p className="text-sm text-slate-500">This updates your password in Supabase immediately.</p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Current Password</div>
                  <input type="password" value={passwordForm.currentPassword} onChange={(event) => handlePasswordFieldChange("currentPassword", event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-300" />
                </label>
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">New Password</div>
                  <input type="password" value={passwordForm.newPassword} onChange={(event) => handlePasswordFieldChange("newPassword", event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-300" />
                </label>
                <label className="block">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Confirm New Password</div>
                  <input type="password" value={passwordForm.confirmPassword} onChange={(event) => handlePasswordFieldChange("confirmPassword", event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-300" />
                </label>
              </div>

              <div className="mt-5 flex justify-end">
                <button type="button" disabled={isSavingPassword} onClick={() => void handleChangePassword()} className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
                  <KeyRound size={16} />
                  {isSavingPassword ? "Updating..." : "Change Password"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
