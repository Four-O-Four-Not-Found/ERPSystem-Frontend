import { useState } from "react";
import { useCreateStaffMutation } from "../api/staffApi";
import { Staff } from "../../../core/types/auth";

type CreateStaffWithEmailResult = {
	staff: Staff;
	emailSent: boolean;
	emailError: string | null;
};

type StaffDraft = Omit<Partial<Staff>, "information"> & {
	password?: string;
	information?: { firstname?: string; lastname?: string; phone_number?: string };
};

interface UseCreateStaffWithEmailReturn {
	createStaffWithEmail: (
		staffData: StaffDraft,
	) => Promise<CreateStaffWithEmailResult>;
	isLoading: boolean;
	isCreating: boolean;
	isSendingEmail: boolean;
	error: unknown;
	emailError: string | null;
	resetErrors: () => void;
}

export const useCreateStaffWithEmail = (): UseCreateStaffWithEmailReturn => {
	const [createStaff, { isLoading: isCreating, error: createError }] =
		useCreateStaffMutation();
	const [emailError, setEmailError] = useState<string | null>(null);

	const resetErrors = () => {
		setEmailError(null);
	};

	const createStaffWithEmail = async (
		staffData: StaffDraft,
	): Promise<CreateStaffWithEmailResult> => {
		resetErrors();

		// Cast to any to bypass strict type check for the mixed information object
		const response = await createStaff(staffData as any).unwrap();

		return {
			staff: response.staff,
			emailSent: response.email_sent ?? false,
			emailError: response.email_sent
				? null
				: "Backend email delivery failed. Please share credentials manually.",
		};
	};

	return {
		createStaffWithEmail,
		isLoading: isCreating,
		isCreating,
		isSendingEmail: isCreating,
		error: createError,
		emailError,
		resetErrors,
	};
};
