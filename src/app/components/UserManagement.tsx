import { FormEvent, useMemo, useState } from "react";
import { Pencil, Plus, UserCog, UserX, X } from "lucide-react";
import { toast } from "sonner";

type UserRoleOption = "Cashier" | "Inventory Manager";
type UserStatus = "Active" | "Inactive";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRoleOption;
  status: UserStatus;
}

type UserFormValues = {
  name: string;
  phone: string;
  email: string;
  role: UserRoleOption;
};

type FormErrors = Partial<Record<keyof UserFormValues, string>>;

const initialUsers: User[] = [
  {
    id: "USR-1001",
    name: "Maya Santos",
    email: "maya.santos@toolhub.com",
    phone: "+63 917 123 4567",
    role: "Cashier",
    status: "Active",
  },
  {
    id: "USR-1002",
    name: "Daniel Cruz",
    email: "daniel.cruz@toolhub.com",
    phone: "+63 917 987 6543",
    role: "Inventory Manager",
    status: "Inactive",
  },
];

const emptyForm: UserFormValues = {
  name: "",
  phone: "",
  email: "",
  role: "Cashier",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createDefaultPassword() {
  return Math.random().toString(36).slice(-8);
}

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<UserFormValues>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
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

    if (isEditing && editingUserId) {
      const updatedUserName = normalizedValues.name;
      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === editingUserId
            ? {
                ...user,
                ...normalizedValues,
              }
            : user,
        ),
      );
      setGeneratedPassword(null);
      toast.success(`User updated: ${updatedUserName}`);
    } else {
      const defaultPassword = createDefaultPassword();
      const newUser: User = {
        id: `USR-${Date.now()}`,
        ...normalizedValues,
        status: "Active",
      };

      setUsers((currentUsers) => [newUser, ...currentUsers]);
      setGeneratedPassword(defaultPassword);
      toast.success(`User added: ${newUser.name}`);
    }

    closeModal();
  };

  const handleStatusToggle = (userId: string) => {
    let nextMessage = "";
    setUsers((currentUsers) =>
      currentUsers.map((user) => {
        if (user.id !== userId) {
          return user;
        }
        const nextStatus = user.status === "Active" ? "Inactive" : "Active";
        nextMessage = `${user.name} is now ${nextStatus.toLowerCase()}.`;
        return {
          ...user,
          status: nextStatus,
        };
      }),
    );
    if (nextMessage) {
      toast.success(nextMessage);
    }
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

      {generatedPassword && (
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow-sm">
          Default password generated for the new user:{" "}
          <span className="font-semibold">{generatedPassword}</span>
        </div>
      )}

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
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Name
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Email
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Phone Number
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Role
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((user) => (
                <tr key={user.id} className="transition hover:bg-slate-50/80">
                  <td className="px-5 py-4">
                    <div className="font-medium text-slate-900">{user.name}</div>
                    <div className="text-xs text-slate-500">{user.id}</div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-600">{user.email}</td>
                  <td className="px-5 py-4 text-sm text-slate-600">{user.phone}</td>
                  <td className="px-5 py-4 text-sm text-slate-700">{user.role}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        user.status === "Active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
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
                        onClick={() => handleStatusToggle(user.id)}
                        className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-white transition ${
                          user.status === "Active"
                            ? "bg-slate-700 hover:bg-slate-800"
                            : "bg-emerald-600 hover:bg-emerald-700"
                        }`}
                      >
                        {user.status === "Active" ? <UserX size={14} /> : <UserCog size={14} />}
                        {user.status === "Active" ? "Disable" : "Enable"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">{modalTitle}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {isEditing
                    ? "Update the selected user details."
                    : "Add a new user account for your operations team."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={formValues.name}
                  onChange={(event) => handleFieldChange("name", event.target.value)}
                  className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition ${
                    errors.name
                      ? "border-red-300 bg-red-50 focus:border-red-400"
                      : "border-slate-200 bg-white focus:border-emerald-300"
                  }`}
                  placeholder="Enter full name"
                />
                {errors.name && <p className="mt-2 text-sm text-red-600">{errors.name}</p>}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-700">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="text"
                    value={formValues.phone}
                    onChange={(event) => handleFieldChange("phone", event.target.value)}
                    className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition ${
                      errors.phone
                        ? "border-red-300 bg-red-50 focus:border-red-400"
                        : "border-slate-200 bg-white focus:border-emerald-300"
                    }`}
                    placeholder="Enter phone number"
                  />
                  {errors.phone && <p className="mt-2 text-sm text-red-600">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="role" className="mb-2 block text-sm font-medium text-slate-700">
                    Role
                  </label>
                  <select
                    id="role"
                    value={formValues.role}
                    onChange={(event) =>
                      handleFieldChange("role", event.target.value as UserRoleOption)
                    }
                    className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition ${
                      errors.role
                        ? "border-red-300 bg-red-50 focus:border-red-400"
                        : "border-slate-200 bg-white focus:border-emerald-300"
                    }`}
                  >
                    <option value="Cashier">Cashier</option>
                    <option value="Inventory Manager">Inventory Manager</option>
                  </select>
                  {errors.role && <p className="mt-2 text-sm text-red-600">{errors.role}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={formValues.email}
                  onChange={(event) => handleFieldChange("email", event.target.value)}
                  className={`w-full rounded-2xl border px-4 py-3 text-sm text-slate-900 outline-none transition ${
                    errors.email
                      ? "border-red-300 bg-red-50 focus:border-red-400"
                      : "border-slate-200 bg-white focus:border-emerald-300"
                  }`}
                  placeholder="Enter email address"
                />
                {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  {modalAction}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
