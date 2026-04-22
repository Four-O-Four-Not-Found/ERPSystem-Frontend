import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
	useGetStaffQuery,
	useCreateStaffMutation,
	useUpdateStaffMutation,
	useToggleStaffStatusMutation,
} from "../api/staffApi";
import { useGetDashboardStatsQuery } from "../../dashboard/api/dashboardApi";
import { sanitizeObject } from "../../../core/utils/sanitization";

export function useUsersPage() {
	const { data: pagedStaff, isLoading } = useGetStaffQuery({
		pageNumber: 1,
		pageSize: 50,
	});
	const { data: dashboardStats } = useGetDashboardStatsQuery();
	const [createStaff, { isLoading: isCreating }] = useCreateStaffMutation();
	const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation();
	const [toggleStatus] = useToggleStaffStatusMutation();

	const normalizePhoneNumber = (value: string) => {
		let digits = (value || "").replace(/\D/g, "");
		if (digits.startsWith("09") && digits.length === 11) {
			digits = "63" + digits.substring(1);
		}
		return digits ? `+${digits}` : "";
	};

	const formatPhoneForDisplay = (value: string) => {
		if (!value) return "";
		const clean = value.replace(/\D/g, "");
		if (clean.length === 12 && clean.startsWith("63")) {
			return `+63 ${clean.substring(2, 5)} ${clean.substring(5, 8)} ${clean.substring(8)}`;
		}
		return value;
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

	const users = useMemo(() => {
		if (!pagedStaff?.data) return [];
		return pagedStaff.data.map((s: any) => ({
			id: s.staff_id,
			name: `${s.firstname || s.information?.firstname || ""} ${s.lastname || s.information?.lastname || ""}`.trim(),
			fullname:
				`${s.firstname || s.information?.firstname || ""} ${s.lastname || s.information?.lastname || ""}`.trim(),
			email: s.email,
			username: s.username || s.login_identifier || "",
			phone: formatPhoneForDisplay(s.phone_number || s.information?.phone_number || ""),
			role:
				s.staff_type === "inventory_manager"
					? "Inventory Manager"
					: s.staff_type === "admin"
						? "Admin"
						: s.staff_type === "driver" || s.staff_type === "logistics"
							? "Logistics Driver"
							: "Cashier",
			status: s.status
				? s.status.charAt(0).toUpperCase() + s.status.slice(1)
				: "Unknown",
			roleKey: s.staff_type,
		}));
	}, [pagedStaff]);

	const stats = useMemo(() => {
		const active = users.filter((u: any) => u.status === "Active").length;
		return {
			total: users.length,
			active,
			inactive: users.length - active,
		};
	}, [users]);

	const handleFieldChange = (field: string, value: string) => {
		setFormValues((prev) => ({ ...prev, [field]: value }));
		setErrors((prev: any) => ({ ...prev, [field]: undefined }));
	};

	const generateTemporaryPassword = () => "Waresense2026!";

	const formatApiError = (err: any) => {
		const validationErrors = err?.data?.errors as
			| Record<string, string[]>
			| undefined;
		if (validationErrors) {
			const firstMessage = Object.values(validationErrors).flat()[0];
			if (firstMessage) return firstMessage;
		}
		return err?.data?.message || err?.message || "Failed to save user";
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			// 1. Sanitize the form data using DOMPurify-powered utility
			const sanitizedForm = sanitizeObject(formValues);

			const normalizedPhone = normalizePhoneNumber(sanitizedForm.phone);

			// 2. Build flat payload matching backend Staff model
			const staffPayload: any = {
				username: sanitizedForm.username,
				email: sanitizedForm.email,
				password: sanitizedForm.password,
				staff_type: sanitizedForm.role,
				information: {
					firstname: sanitizedForm.firstname,
					lastname: sanitizedForm.lastname,
					phone_number: normalizedPhone,
				},
			};

			if (editingUserId) {
				await updateStaff({ id: editingUserId, staff: staffPayload }).unwrap();
				toast.success("User updated successfully");
			} else {
				await createStaff(staffPayload).unwrap();
				setGeneratedCredentials({
					staffId: "Assigned by API",
					name: `${formValues.firstname} ${formValues.lastname}`.trim(),
					email: formValues.email,
					username: sanitizedForm.username,
					password: sanitizedForm.password,
					role:
						formValues.role === "inventory_manager"
							? "Inventory Manager"
							: formValues.role === "admin"
								? "Admin"
								: formValues.role === "logistics"
									? "Logistics Driver"
									: "Cashier",
					emailSent: false,
				});
				toast.success("User created successfully");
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
		} catch (err) {
			toast.error("Failed to update status");
		}
	};

	const onArchiveUser = async (userId: string) => {
		try {
			await toggleStatus({ id: userId, status: "inactive" }).unwrap();
			toast.success("User archived successfully");
		} catch (err) {
			toast.error("Failed to archive user");
		}
	};

	return {
		users,
		stats,
		onlineUsersCount: dashboardStats?.number_of_online_users ?? 0,
		isLoading,
		isSaving: isCreating || isUpdating,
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
		generatedCredentials,
		setGeneratedCredentials,
		handleFieldChange,
		handleSubmit,
		onStatusToggle,
		onArchiveUser,
	};
}
