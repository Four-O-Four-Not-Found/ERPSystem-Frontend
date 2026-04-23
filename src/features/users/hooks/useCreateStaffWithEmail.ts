import { useState } from 'react';
import { useCreateStaffMutation } from '../api/staffApi';
import { Staff } from '../../../core/types/auth';
import {
  isSupabaseConfigured,
  supabase,
} from '../../../core/supabase/client';

type WelcomeEmailPayload = {
  email: string;
  fullName: string;
  staffId: string;
  password: string;
  role: string;
  loginUrl: string; // ✅ Already defined
};

type CreateStaffWithEmailResult = {
  staff: Staff;
  emailSent: boolean;
  emailError: string | null;
};

type ResendWelcomeEmailResult = {
  success: boolean;
  error: string | null;
};

type StaffDraft = Omit<Partial<Staff>, 'information'> & {
  password?: string;
  information?: { firstname?: string; lastname?: string };
};

interface UseCreateStaffWithEmailReturn {
  createStaffWithEmail: (
    staffData: StaffDraft,
    customLoginUrl?: string, // ✅ Add optional custom login URL
  ) => Promise<CreateStaffWithEmailResult>;
  resendWelcomeEmail: (
    payload: WelcomeEmailPayload,
  ) => Promise<ResendWelcomeEmailResult>;
  isLoading: boolean;
  isCreating: boolean;
  isSendingEmail: boolean;
  error: unknown;
  emailError: string | null;
  resetErrors: () => void;
}

function buildFullName(staffData: StaffDraft) {
  const first = staffData.information?.firstname?.trim() ?? '';
  const last = staffData.information?.lastname?.trim() ?? '';
  const combined = `${first} ${last}`.trim();

  return combined || staffData.username || staffData.email?.split('@')[0] || 'Staff Member';
}

function normalizeRoleLabel(role: string | undefined) {
  if (role === 'inventory_manager') return 'Inventory Manager';
  if (role === 'logistics' || role === 'driver') return 'Logistics Driver';
  if (role === 'admin') return 'Admin';
  return 'Cashier';
}

function getLoginUrl(customLoginUrl?: string): string {
  // Priority: customLoginUrl > environment variable > window.location origin
  if (customLoginUrl) return customLoginUrl;
  if (import.meta.env.VITE_APP_LOGIN_URL) return import.meta.env.VITE_APP_LOGIN_URL;
  if (typeof window !== 'undefined') return `${window.location.origin}/login`;
  return 'https://waresense.vercel.app/login'; // fallback
}

export const useCreateStaffWithEmail = (): UseCreateStaffWithEmailReturn => {
  const [createStaff, { isLoading: isCreating, error: createError }] =
    useCreateStaffMutation();
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const resetErrors = () => {
    setEmailError(null);
  };

  const resendWelcomeEmail = async (
    payload: WelcomeEmailPayload,
  ): Promise<ResendWelcomeEmailResult> => {
    if (!isSupabaseConfigured() || !supabase) {
      const message =
        'Supabase email integration is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.';
      setEmailError(message);
      return { success: false, error: message };
    }

    setIsSendingEmail(true);
    setEmailError(null);

    try {
      const { error } = await supabase.functions.invoke('send-welcome-email', {
        body: payload,
      });

      if (error) {
        throw error;
      }

      return { success: true, error: null };
    } catch (err: any) {
      const status = err?.context?.status;
      const message =
        status === 401
          ? 'Welcome email function rejected the request with 401. Redeploy the Supabase function with JWT verification disabled.'
          : err?.message ||
            err?.context?.message ||
            'Failed to send welcome email.';
      setEmailError(message);
      return { success: false, error: message };
    } finally {
      setIsSendingEmail(false);
    }
  };

  const createStaffWithEmail = async (
    staffData: StaffDraft,
    customLoginUrl?: string, // ✅ Accept custom login URL
  ): Promise<CreateStaffWithEmailResult> => {
    resetErrors();

    const createdStaff = await createStaff(staffData).unwrap();
    const password = staffData.password || 'Waresense2026!';
    
    // ✅ Get the login URL
    const loginUrl = getLoginUrl(customLoginUrl);
    
    const emailResult = await resendWelcomeEmail({
      email: staffData.email || createdStaff.email,
      fullName: buildFullName(staffData),
      staffId: createdStaff.staff_id || 'Assigned by API',
      password,
      role: normalizeRoleLabel(
        String(staffData.staff_type || createdStaff.staff_type),
      ),
      loginUrl, // ✅ Include loginUrl in the payload
    });

    return {
      staff: createdStaff,
      emailSent: emailResult.success,
      emailError: emailResult.error,
    };
  };

  return {
    createStaffWithEmail,
    resendWelcomeEmail,
    isLoading: isCreating || isSendingEmail,
    isCreating,
    isSendingEmail,
    error: createError,
    emailError,
    resetErrors,
  };
};