import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
	useGetStaffQuery,
	useToggleStaffStatusMutation,
	useUpdateStaffMutation,
	useResetPasswordMutation,
	useRestoreStaffMutation,
} from "../api/staffApi";
import { useGetDashboardStatsQuery } from "../../dashboard/api/dashboardApi";
import { sanitizeObject } from "../../../core/utils/sanitization";
import { useCreateStaffWithEmail } from "./useCreateStaffWithEmail";

export function useUsersPage() {
	const [pageNumber, setPageNumber] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [searchTerm, setSearchTerm] = useState("");

	const { data: pagedStaff, isLoading } = useGetStaffQuery({
		pageNumber,
		pageSize,
		searchTerm,
	});
	const { data: dashboardStats } = useGetDashboardStatsQuery();
	const {
		createStaffWithEmail,
		resendWelcomeEmail: resendWelcomeEmailRequest,
		isCreating,
		isSendingEmail,
	} = useCreateStaffWithEmail();
	const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation();
	const [toggleStatus] = useToggleStaffStatusMutation();
	const [resetPasswordMutation, { isLoading: isResetting }] =
		useResetPasswordMutation();

	const normalizePhoneNumber = (value: string) => {
		const digits = (value || "").replace(/\D/g, "");
		if (digits.startsWith("0") && digits.length === 11) {
			return `+63${digits.substring(1)}`;
		}
		if (digits.startsWith("63") && digits.length === 12) {
			return `+${digits}`;
		}
		return digits ? `+${digits}` : "";
	};

	const formatPhoneForDisplay = (value: string) => {
		if (!value) return "";
		let clean = value.replace(/\D/g, "");

		// Convert +63 or 63 to 09 for display
		if (clean.startsWith("63")) {
			clean = "0" + clean.substring(2);
		}

		if (clean.length >= 1) {
			if (!clean.startsWith("0")) clean = "0" + clean;
		}

		let formatted = clean;
		if (clean.length > 4) {
			formatted = clean.substring(0, 4) + " " + clean.substring(4);
		}
		if (clean.length > 7) {
			formatted =
				clean.substring(0, 4) +
				" " +
				clean.substring(4, 7) +
				" " +
				clean.substring(7, 11);
		}

		return formatted.substring(0, 13); // Limit to 09XX XXX XXXX
	};

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingUserId, setEditingUserId] = useState<string | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<any>(null);
	const [formValues, setFormValues] = useState({
		firstname: "",
		lastname: "",
		phone: "",
		email: "",
		username: "",
		password: "",
		role: "cashier" as any,
	});
	const [errors, setErrors] = useState<any>({});
	const [generatedCredentials, setGeneratedCredentials] = useState<any>(null);
	const [emailWarning, setEmailWarning] = useState<string | null>(null);

	const users = useMemo(() => {
		if (!pagedStaff?.data) return [];
		return pagedStaff.data.map((s: any) => ({
			id: s.staff_id,
			firstname: s.firstname || s.information?.firstname || "",
			lastname: s.lastname || s.information?.lastname || "",
			name: `${s.firstname || s.information?.firstname || ""} ${s.lastname || s.information?.lastname || ""}`.trim(),
			fullname:
				`${s.firstname || s.information?.firstname || ""} ${s.lastname || s.information?.lastname || ""}`.trim(),
			email: s.email,
			username: s.username || s.login_identifier || "",
			phone: formatPhoneForDisplay(
				s.phone_number || s.information?.phone_number || "",
			),
			role:
				s.staff_type === "inventory_manager"
					? "Inventory Manager"
					: s.staff_type === "admin"
						? "Admin"
						: s.staff_type === "driver" || s.staff_type === "logistics"
							? "Logistics Driver"
							: "Cashier",
			status: s.is_archived
				? "Inactive"
				: s.status
					? s.status.charAt(0).toUpperCase() + s.status.slice(1)
					: "Unknown",
			roleKey: s.staff_type,
		}));
	}, [pagedStaff]);

	const stats = useMemo(() => {
		const active = users.filter((u: any) => u.status === "Active").length;
		const inactive = users.filter((u: any) => u.status === "Inactive").length;
		return {
			total: users.length,
			active,
			inactive,
		};
	}, [users]);

	const handleFieldChange = (field: string, value: string) => {
		let finalValue = value;
		if (field === "phone") {
			finalValue = formatPhoneForDisplay(value);
		}
		setFormValues((prev) => ({ ...prev, [field]: finalValue }));
		setErrors((prev: any) => ({ ...prev, [field]: undefined }));
	};

	const generateRoleBasedUsername = (role: string) => {
		const rolePrefix = role.toLowerCase().replace(/_/g, "");
		// Count visible users with this role to give a hint of the next number
		// In a real app, the backend would handle uniqueness, but this satisfies the UI requirement
		const count = users.filter((u: any) => u.roleKey === role).length;
		return `${rolePrefix}${count + 1}`;
	};

	const generateRoleBasedPassword = (role: string) => {
		const formattedRole = role
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
			.join("");
		return `${formattedRole}123!`;
	};

	const formatApiError = (err: any) => {
		const validationErrors = err?.data?.errors as
			| Record<string, string[]>
			| undefined;
		if (validationErrors) {
			const firstMessage = Object.values(validationErrors).flat()[0];
			if (firstMessage) return firstMessage;
		}
		
		// If data is a plain string (common for BadRequest("message"))
		if (typeof err?.data === 'string') return err.data;
		
		return err?.data?.message || err?.message || "Failed to save user";
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const firstname = formValues.firstname?.trim();
		const lastname = formValues.lastname?.trim();
		const email = formValues.email?.trim();

		if (!firstname || !lastname) {
			toast.error("First name and Last name are required");
			return;
		}

		if (!email) {
			toast.error("Email is required");
			return;
		}

		const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
		if (!emailRegex.test(email)) {
			toast.error("Please enter a valid email address (e.g., name@domain.com)");
			return;
		}

		const phone = formValues.phone?.trim();
		if (phone) {
			const digits = phone.replace(/\D/g, "");
			// Philippine mobile: 09XXXXXXXXX (11) or 639XXXXXXXXX (12)
			const isPHMobile =
				(digits.length === 11 && digits.startsWith("09")) ||
				(digits.length === 12 && digits.startsWith("639"));

			if (!isPHMobile) {
				toast.error(
					"Please enter a valid Philippine mobile number (e.g., 09123456789)",
				);
				return;
			}
		}

		try {
			const sanitizedForm = sanitizeObject(formValues);
			const normalizedPhone = normalizePhoneNumber(sanitizedForm.phone);

			const staffPayload: any = {
				username:
					sanitizedForm.username ||
					generateRoleBasedUsername(sanitizedForm.role),
				firstname: sanitizedForm.firstname,
				lastname: sanitizedForm.lastname,
				email: sanitizedForm.email,
				password:
					sanitizedForm.password ||
					generateRoleBasedPassword(sanitizedForm.role),
				staff_type: sanitizedForm.role,
				information: {
					phone_number: normalizedPhone,
				},
			};

			if (editingUserId) {
				await updateStaff({ id: editingUserId, staff: staffPayload }).unwrap();
				toast.success("User updated successfully");
			} else {
				const created = await createStaffWithEmail(staffPayload);
				const name = `${formValues.firstname} ${formValues.lastname}`.trim();
				setGeneratedCredentials({
					staffId: created.staff.staff_id || "Assigned by API",
					name,
					email: formValues.email,
					username:
						sanitizedForm.username ||
						generateRoleBasedUsername(sanitizedForm.role),
					password: staffPayload.password,
					role:
						formValues.role === "inventory_manager"
							? "Inventory Manager"
							: formValues.role === "admin"
								? "Admin"
								: formValues.role === "logistics"
									? "Logistics Driver"
									: "Cashier",
					emailSent: created.emailSent,
				});

				if (created.emailSent) {
					setEmailWarning(null);
					toast.success("User created and welcome email sent");
				} else {
					const warning =
						created.emailError ||
						"User was created, but the welcome email could not be sent.";
					setEmailWarning(warning);
					toast.warning(warning);
				}
			}

			setIsModalOpen(false);
			setEditingUserId(null);
		} catch (err: any) {
			toast.error(formatApiError(err));
		}
	};

	const onStatusToggle = async (user: any) => {
		try {
			await toggleStatus({ id: user.id }).unwrap();
			toast.success(`Status updated for ${user.name}`);
		} catch {
			toast.error("Failed to update status");
		}
	};

	const onArchiveUser = async (userId: string) => {
		try {
			await toggleStatus({ id: userId, status: "inactive" }).unwrap();
			toast.success("User archived successfully");
		} catch {
			toast.error("Failed to archive user");
		}
	};

	const resendWelcomeEmail = async (email: string, credentials: any) => {
		const result = await resendWelcomeEmailRequest({
			email,
			fullName: credentials.name,
			staffId: credentials.staffId,
			password: credentials.password,
			role: credentials.role,
			loginUrl: "",
		});

		if (result.success) {
			setGeneratedCredentials((current: any) =>
				current ? { ...current, emailSent: true } : current,
			);
			setEmailWarning(null);
			toast.success(`Welcome email sent to ${email}`);
			return;
		}

		setEmailWarning(result.error || "Failed to resend welcome email");
		toast.error(result.error || "Failed to resend welcome email");
	};

	const onResetPassword = async (user: any) => {
		try {
			const newPassword = generateRoleBasedPassword(user.roleKey || "cashier");
			await resetPasswordMutation({ id: user.id, newPassword }).unwrap();

			// Show success modal with new credentials
			setGeneratedCredentials({
				staffId: user.id,
				name: user.fullname,
				email: user.email,
				username: user.username,
				password: newPassword,
				role: user.role,
				emailSent: false,
			});

			toast.success(
				`Password reset for ${user.name}. Dispatching new credentials...`,
			);

			// Auto-trigger email resend
			await resendWelcomeEmail(user.email, {
				name: user.fullname,
				staffId: user.id,
				password: newPassword,
				role: user.role,
			});
		} catch (err: any) {
			toast.error(formatApiError(err));
		}
	};

	const [restoreStaff, { isLoading: isRestoring }] = useRestoreStaffMutation();

	const onRestoreUser = async (userId: string, newEmail?: string) => {
		try {
			await restoreStaff({ id: userId, newEmail }).unwrap();
			toast.success("User unarchived successfully");
		} catch (err: any) {
			const message = formatApiError(err);
			if (err?.status === 400 || err?.data?.status === 400) {
				toast.warning(message);
			} else {
				toast.error(message);
			}
			throw err;
		}
	};

	return {
		users,
		stats,
		onlineUsersCount: dashboardStats?.number_of_online_users ?? 0,
		isLoading,
		isSaving: isCreating || isUpdating || isSendingEmail || isRestoring,
		isModalOpen,
		setIsModalOpen,
		isEditing: !!editingUserId,
		editingUserId,
		setEditingUserId,
		deleteTarget,
		setDeleteTarget,
		formValues,
		setFormValues,
		errors,
		setErrors,
		generatedCredentials,
		setGeneratedCredentials,
		handleFieldChange,
		handleSubmit,
		onStatusToggle,
		onArchiveUser,
		onRestoreUser,
		emailWarning,
		isSendingEmail: isSendingEmail || isResetting,
		resendWelcomeEmail,
		onResetPassword,
		pageNumber,
		setPageNumber,
		pageSize,
		setPageSize,
		totalPages: pagedStaff?.total_pages || 1,
		searchTerm,
		setSearchTerm,
	};
}
