import React, { useState } from 'react';
import { useCreateStaffWithEmail } from '../hooks/useCreateStaffWithEmail';
import { Staff } from '../../../core/types/auth';

type CreateStaffDraft = Omit<Partial<Staff>, 'information'> & {
  full_name?: string;
  password?: string;
  information?: {
    firstname?: string;
    lastname?: string;
  };
};

export const CreateStaffForm: React.FC = () => {
  const {
    createStaffWithEmail,
    isLoading,
    isCreating,
    isSendingEmail,
    error,
    emailError,
    resetErrors,
  } = useCreateStaffWithEmail();
  const createError = error as any;

  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    username: '',
    staff_type: 'cashier',
    password: '',
  });

  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    resetErrors();

    try {
      const [firstname = '', ...lastnameParts] = formData.full_name.trim().split(' ');
      const staffData: CreateStaffDraft = {
        email: formData.email,
        username: formData.username || formData.email.split('@')[0],
        staff_type: formData.staff_type as Staff['staff_type'],
        password: formData.password || undefined,
        information: {
          firstname,
          lastname: lastnameParts.join(' '),
        },
      };

      const result = await createStaffWithEmail(staffData);
      setSuccessMessage(
        result.emailSent
          ? `Staff ${result.staff.email} created successfully. Welcome email sent.`
          : `Staff ${result.staff.email} created successfully, but the welcome email could not be sent.`,
      );

      setFormData({
        email: '',
        full_name: '',
        username: '',
        staff_type: 'cashier',
        password: '',
      });

      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      console.error('Form submission error:', err);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 max-w-md mx-auto rounded-lg bg-white p-6 shadow-md"
    >
      <h2 className="mb-6 text-2xl font-bold text-gray-800">
        Create New Staff Member
      </h2>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Full Name *
        </label>
        <input
          type="text"
          name="full_name"
          value={formData.full_name}
          onChange={handleChange}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="John Doe"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Email Address *
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="john.doe@example.com"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Username (Optional)
        </label>
        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Will be auto-generated from email if empty"
        />
        <p className="mt-1 text-xs text-gray-500">
          Leave empty to auto-generate from email
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Staff Type *
        </label>
        <select
          name="staff_type"
          value={formData.staff_type}
          onChange={handleChange}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="cashier">Cashier</option>
          <option value="admin">Admin</option>
          <option value="inventory_manager">Inventory Manager</option>
          <option value="logistics">Logistics</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Password (Optional)
        </label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Leave empty for default: Waresense2026!"
        />
        <p className="mt-1 text-xs text-gray-500">
          Default password: Waresense2026!
        </p>
      </div>

      {isLoading && (
        <div className="rounded-md border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-center">
            <div className="mr-3 h-5 w-5 animate-spin rounded-full border-b-2 border-blue-600" />
            <div>
              <p className="text-sm text-blue-700">
                {isCreating && 'Creating staff account...'}
                {isSendingEmail && 'Sending welcome email...'}
              </p>
            </div>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-green-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          </div>
        </div>
      )}

      {emailError && !createError && (
        <div className="rounded-md border border-yellow-200 bg-yellow-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Staff created successfully, but the welcome email failed to send.
                Please check your email configuration or resend manually.
              </p>
              <p className="mt-1 text-xs text-yellow-600">
                Error: {emailError || 'Unknown email error'}
              </p>
            </div>
          </div>
        </div>
      )}

      {createError && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                Failed to create staff:{' '}
                {createError?.data?.message ||
                  createError?.message ||
                  'Unknown error'}
              </p>
            </div>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-md bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? 'Processing...' : 'Create Staff & Send Welcome Email'}
      </button>
    </form>
  );
};
