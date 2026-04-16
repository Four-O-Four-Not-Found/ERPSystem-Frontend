import { FormEvent, useEffect, useMemo, useState } from "react";
import { LoaderCircle, Mail, Pencil, Plus, Trash2, UserCog, UserX, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "../../lib/supabase";

type UserRoleOption = "Cashier" | "Inventory Manager";
type UserStatus = "Active" | "Inactive";

type DirectoryRow = {
  staff_id: string;
  staff_type: "admin" | "cashier" | "inventory_manager";
  email: string;
  status: "active" | "inactive";
};

type StaffInformationRow = {
  staff_info_id: number;
  staff_id: string;
  firstname: string;
  lastname: string;
  phone_number: number | null;
};

type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRoleOption;
  status: UserStatus;
};

type UserFormValues = {
  name: string;
  phone: string;
  email: string;
  role: UserRoleOption;
};

type GeneratedCredentials = {
  staffId: string;
  name: string;
  email: string;
  password: string;
  role: UserRoleOption;
  emailSent: boolean;
};

type FormErrors = Partial<Record<keyof UserFormValues, string>>;

const emptyForm: UserFormValues = {
  name: "",
  phone: "",
  email: "",
  role: "Cashier",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createDefaultPassword() {
  return Math.random().toString(36).slice(-10);
}

function mapRoleToLabel(role: DirectoryRow["staff_type"]): UserRoleOption {
  return role === "inventory_manager" ? "Inventory Manager" : "Cashier";
}

function mapLabelToRole(role: UserRoleOption): DirectoryRow["staff_type"] {
  return role === "Inventory Manager" ? "inventory_manager" : "cashier";
}

function mapStatusToLabel(status: DirectoryRow["status"]): UserStatus {
  return status === "inactive" ? "Inactive" : "Active";
}

function toPhoneDisplay(phone: number | null) {
  return phone ? String(phone) : "";
}

function parsePhoneNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function splitFullName(fullName: string) {
  const segments = fullName.trim().split(/\s+/).filter(Boolean);
  const firstname = segments[0] ?? "";
  const lastname = segments.slice(1).join(" ") || "-";
  return { firstname, lastname };
}

function createStaffId(role: UserRoleOption) {
  const suffix = Date.now().toString().slice(-6);
  const roleCode = role === "Inventory Manager" ? "INV" : "CASH";
  return `STF-${roleCode}-${suffix}`;
}

async function sendWelcomeEmail(credentials: GeneratedCredentials) {
  const { error } = await supabase.functions.invoke("send-welcome-email", {
    body: {
      email: credentials.email,
      fullName: credentials.name,
      staffId: credentials.staffId,
      password: credentials.password,
      role: credentials.role,
    },
  });

  if (error) {
    throw error;
  }
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [formValues, setFormValues] = useState<UserFormValues>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [generatedCredentials, setGeneratedCredentials] = useState<GeneratedCredentials | null>(null);

  const isEditing = editingUserId !== null;
  const modalTitle = isEditing ? "Edit User" : "Add User";
  const modalAction = isEditing ? "Update User" : "Save User";

  const stats = useMemo(() => {
    const activeCount = users.filter((user) => user.status === "Active").length;
    return {
      total: users.length,
      active: activeCount,
      inactive: users.length - activeCount,
    };
  }, [users]);

  const loadUsers = async () => {
    setIsLoading(true);

    const [{ data: directoryRows, error: directoryError }, { data: infoRows, error: infoError }] = await Promise.all([
      supabase.from("staff_directory").select("staff_id, staff_type, email, status").neq("staff_type", "admin").order("staff_id", { ascending: true }),
      supabase.from("staff_information").select("staff_info_id, staff_id, firstname, lastname, phone_number").order("staff_info_id", { ascending: true }),
    ]);

    if (directoryError || infoError) {
      toast.error("Unable to load users from Supabase.");
      setUsers([]);
      setIsLoading(false);
      return;
    }

    const informationByStaffId = new Map((infoRows ?? []).map((row) => [row.staff_id, row as StaffInformationRow]));
    const nextUsers = (directoryRows ?? []).map((row) => {
      const directory = row as DirectoryRow;
      const info = informationByStaffId.get(directory.staff_id);

      return {
        id: directory.staff_id,
        name: [info?.firstname ?? "", info?.lastname ?? ""].join(" ").trim() || directory.staff_id,
        email: directory.email,
        phone: toPhoneDisplay(info?.phone_number ?? null),
        role: mapRoleToLabel(directory.staff_type),
        status: mapStatusToLabel(directory.status),
      } satisfies User;
    });

    setUsers(nextUsers);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const openAddModal = () => {
    setEditingUserId(null);
    setFormValues(emptyForm);
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUserId(user.id);
    setFormValues({
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUserId(null);
    setFormValues(emptyForm);
    setErrors({});
  };

  const validateForm = (values: UserFormValues) => {
    const nextErrors: FormErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = "Full name is required.";
    }

    if (!values.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    }

    if (!values.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!emailPattern.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!values.role) {
      nextErrors.role = "Role is required.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedValues: UserFormValues = {
      name: formValues.name.trim(),
      phone: formValues.phone.trim(),
      email: formValues.email.trim().toLowerCase(),
      role: formValues.role,
    };

    const validationErrors = validateForm(normalizedValues);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSaving(true);

    if (isEditing && editingUserId) {
      const { firstname, lastname } = splitFullName(normalizedValues.name);
      const { error } = await supabase.rpc("update_staff_account", {
        target_staff_id: editingUserId,
        next_staff_type: mapLabelToRole(normalizedValues.role),
        next_email: normalizedValues.email,
        next_firstname: firstname,
        next_lastname: lastname,
        next_phone_number: parsePhoneNumber(normalizedValues.phone),
      });

      setIsSaving(false);

      if (error) {
        toast.error(error.message.includes("duplicate") ? "That email is already in use." : "Unable to update user.");
        return;
      }

      await loadUsers();
      closeModal();
      toast.success(`User updated: ${normalizedValues.name}`);
      return;
    }

    const tempPassword = createDefaultPassword();
    const staffId = createStaffId(normalizedValues.role);
    const { firstname, lastname } = splitFullName(normalizedValues.name);
    const { error } = await supabase.rpc("create_staff_account", {
      new_staff_id: staffId,
      new_staff_type: mapLabelToRole(normalizedValues.role),
      new_email: normalizedValues.email,
      new_password: tempPassword,
      new_firstname: firstname,
      new_lastname: lastname,
      new_phone_number: parsePhoneNumber(normalizedValues.phone),
      new_status: "active",
    });

    if (error) {
      setIsSaving(false);
      toast.error(error.message.includes("duplicate") ? "That email is already in use." : "Unable to create user.");
      return;
    }

    let emailSent = false;
    try {
      await sendWelcomeEmail({
        staffId,
        name: normalizedValues.name,
        email: normalizedValues.email,
        password: tempPassword,
        role: normalizedValues.role,
        emailSent: false,
      });
      emailSent = true;
    } catch {
      toast.warning("User was created, but the welcome email was not sent.");
    }

    setGeneratedCredentials({
      staffId,
      name: normalizedValues.name,
      email: normalizedValues.email,
      password: tempPassword,
      role: normalizedValues.role,
      emailSent,
    });

    setIsSaving(false);
    await loadUsers();
    closeModal();
    toast.success(`User added: ${normalizedValues.name}`);
  };

  const handleStatusToggle = async (user: User) => {
    const nextStatus = user.status === "Active" ? "inactive" : "active";
    const { error } = await supabase.rpc("set_staff_status", {
      target_staff_id: user.id,
      next_status: nextStatus,
    });

    if (error) {
      toast.error("Unable to update user status.");
      return;
    }

    await loadUsers();
    toast.success(`${user.name} is now ${nextStatus}.`);
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) {
      return;
    }

    const { error } = await supabase.rpc("delete_staff_account", {
      target_staff_id: deleteTarget.id,
    });

    if (error) {
      toast.error("Unable to delete user.");
      return;
    }

    const deletedUserName = deleteTarget.name;
    setDeleteTarget(null);
    await loadUsers();
    toast.success(`User deleted: ${deletedUserName}`);
  };

  const handleFieldChange = (field: keyof UserFormValues, value: string) => {
    setFormValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: undefined,
    }));
  };

  return (
    <div className="space-y-6 px-3 py-6 sm:px-4 lg:px-6">
      <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-emerald-600">
              Admin Controls
            </p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-900">User Management</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500">
              Create and manage cashier and inventory staff accounts from one place.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus size={16} />
            Add User
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
            <p className="text-sm text-slate-500">Total Users</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.total}</p>
          </div>
          <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4">
            <p className="text-sm text-slate-500">Active</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.active}</p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
            <p className="text-sm text-slate-500">Inactive</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.inactive}</p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Users</h2>
            <p className="text-sm text-slate-500">Manage access and account status.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Email</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Phone Number</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Role</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    Loading users from Supabase...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    No cashier or inventory manager accounts found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-900">{user.name}</div>
                      <div className="text-xs text-slate-500">{user.id}</div>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">{user.email}</td>
                    <td className="px-5 py-4 text-sm text-slate-600">{user.phone || "-"}</td>
                    <td className="px-5 py-4 text-sm text-slate-700">{user.role}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${user.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-700"}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleStatusToggle(user)}
                          className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-white transition ${user.status === "Active" ? "bg-slate-700 hover:bg-slate-800" : "bg-emerald-600 hover:bg-emerald-700"}`}
                        >
                          {user.status === "Active" ? <UserX size={14} /> : <UserCog size={14} />}
                          {user.status === "Active" ? "Disable" : "Enable"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(user)}
                          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 px-4 py-6">
          <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">{modalTitle}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {isEditing ? "Update the selected user details." : "Add a new user account for your operations team."}
                </p>
              </div>
              <button type="button" onClick={closeModal} className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5 px-6 py-6">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={formValues.name}
                  onChange={(event) => handleFieldChange("name", event.target.value)}
                  className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition ${errors.name ? "border-red-300 bg-red-50 focus:border-red-400" : "border-slate-200 bg-white focus:border-emerald-300"}`}
                  placeholder="Enter full name"
                />
                {errors.name ? <p className="mt-2 text-sm text-red-600">{errors.name}</p> : null}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-700">Phone Number</label>
                  <input
                    id="phone"
                    type="text"
                    value={formValues.phone}
                    onChange={(event) => handleFieldChange("phone", event.target.value)}
                    className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition ${errors.phone ? "border-red-300 bg-red-50 focus:border-red-400" : "border-slate-200 bg-white focus:border-emerald-300"}`}
                    placeholder="Enter phone number"
                  />
                  {errors.phone ? <p className="mt-2 text-sm text-red-600">{errors.phone}</p> : null}
                </div>

                <div>
                  <label htmlFor="role" className="mb-2 block text-sm font-medium text-slate-700">Role</label>
                  <select
                    id="role"
                    value={formValues.role}
                    onChange={(event) => handleFieldChange("role", event.target.value as UserRoleOption)}
                    className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition ${errors.role ? "border-red-300 bg-red-50 focus:border-red-400" : "border-slate-200 bg-white focus:border-emerald-300"}`}
                  >
                    <option value="Cashier">Cashier</option>
                    <option value="Inventory Manager">Inventory Manager</option>
                  </select>
                  {errors.role ? <p className="mt-2 text-sm text-red-600">{errors.role}</p> : null}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={formValues.email}
                  onChange={(event) => handleFieldChange("email", event.target.value)}
                  className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition ${errors.email ? "border-red-300 bg-red-50 focus:border-red-400" : "border-slate-200 bg-white focus:border-emerald-300"}`}
                  placeholder="Enter email address"
                />
                {errors.email ? <p className="mt-2 text-sm text-red-600">{errors.email}</p> : null}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
                <button type="button" onClick={closeModal} className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70">
                  {isSaving ? <LoaderCircle size={16} className="animate-spin" /> : null}
                  {modalAction}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {generatedCredentials ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-6">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">User Credentials</h2>
                <p className="mt-1 text-sm text-slate-500">The account was created in Supabase and is ready to use.</p>
              </div>
              <button type="button" onClick={() => setGeneratedCredentials(null)} className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 px-6 py-6">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <div className="font-semibold">{generatedCredentials.name}</div>
                <div className="mt-1">{generatedCredentials.role}</div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Staff ID</div>
                  <div className="mt-1 text-sm font-medium text-slate-900">{generatedCredentials.staffId}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Temporary Password</div>
                  <div className="mt-1 text-sm font-medium text-slate-900">{generatedCredentials.password}</div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</div>
                <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-900">
                  <Mail size={14} className="text-emerald-600" />
                  {generatedCredentials.email}
                </div>
              </div>

              <div className={`rounded-2xl px-4 py-3 text-sm ${generatedCredentials.emailSent ? "border border-emerald-100 bg-emerald-50 text-emerald-800" : "border border-amber-100 bg-amber-50 text-amber-800"}`}>
                {generatedCredentials.emailSent
                  ? "Welcome email sent successfully."
                  : "Welcome email was not sent. The credentials above are still valid."}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-6">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Delete User</h2>
                <p className="mt-1 text-sm text-slate-500">This removes the account from Supabase completely.</p>
              </div>
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 px-6 py-6">
              <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800">
                Delete <span className="font-semibold">{deleteTarget.name}</span> and remove this login from the database.
              </div>
              <div className="text-sm text-slate-500">
                Staff ID: <span className="font-medium text-slate-800">{deleteTarget.id}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-5">
              <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                Cancel
              </button>
              <button type="button" onClick={() => void handleDeleteUser()} className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700">
                <Trash2 size={16} />
                Delete User
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
