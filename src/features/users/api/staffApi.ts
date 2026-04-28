import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Staff } from "../../../core/types/auth";

export const staffApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getStaff: builder.query<PaginatedResponse<Staff>, PaginationParams>({
			query: ({ pageNumber, pageSize, searchTerm }: PaginationParams) => ({
				url: "users",
				params: {
					page_number: pageNumber,
					page_size: pageSize,
					searchTerm,
				},
			}),
			transformResponse: normalizePaginatedResponse<Staff>,
			providesTags: (result: PaginatedResponse<Staff> | undefined) =>
				result
					? [
							...result.data.map(({ staff_id }) => ({
								type: "Staff" as const,
								id: staff_id,
							})),
							{ type: "Staff", id: "LIST" },
						]
					: [{ type: "Staff", id: "LIST" }],
		}),
		createStaff: builder.mutation<
			{ staff: Staff; generated_password?: string; email_sent?: boolean },
			Partial<Staff>
		>({
			query: (body: Partial<Staff>) => ({
				url: "users",
				method: "POST",
				body: {
					username: body.username || body.email?.split("@")[0] || "user",
					email: body.email,
					Firstname: (body as any).firstname,
					Lastname: (body as any).lastname,
					password: (body as any).password || "Waresense2026!",
					role:
						String(body.staff_type || "cashier").toLowerCase() === "admin"
							? "admin"
							: String(body.staff_type || "cashier").toLowerCase() ===
								  "inventory_manager"
								? "inventory_manager"
								: String(body.staff_type || "cashier").toLowerCase() ===
									  "logistics"
									? "driver"
									: "cashier",
				},
			}),
			transformResponse: (response: any) => ({
				staff: {
					staff_id: response.id,
					username: response.username,
					email: response.email,
					firstname: response.firstname,
					lastname: response.lastname,
					staff_type: response.role?.toLowerCase(),
					created_at: response.createdAt,
				} as Staff,
				generated_password: response.generated_password,
				email_sent: response.email_sent,
			}),
			invalidatesTags: ["Staff"],
		}),
		updateStaff: builder.mutation<void, { id: string; staff: Staff }>({
			query: ({ id, staff }: { id: string; staff: Staff }) => ({
				url: `users/${id}`,
				method: "PUT",
				body: {
					username: staff.username || staff.email?.split("@")[0] || `user${id}`,
					email: staff.email,
					Firstname: (staff as any).firstname,
					Lastname: (staff as any).lastname,
					role:
						String(staff.staff_type || "cashier").toLowerCase() === "admin"
							? "admin"
							: String(staff.staff_type || "cashier").toLowerCase() ===
								  "inventory_manager"
								? "inventory_manager"
								: String(staff.staff_type || "cashier").toLowerCase() ===
									  "logistics"
									? "driver"
									: "cashier",
				},
			}),
			invalidatesTags: ["Staff"],
		}),
		toggleStaffStatus: builder.mutation<Staff, { id: string; status?: string }>(
			{
				query: ({ id }: { id: string; status?: string }) => ({
					url: `users/${id}`,
					method: "DELETE",
				}),
				invalidatesTags: ["Staff"],
			},
		),
		uploadStaffCsv: builder.mutation<any, File>({
			query: (file: File) => {
				const formData = new FormData();
				formData.append("file", file);
				return {
					url: "staff/bulk-upload",
					method: "POST",
					body: formData,
				};
			},
			invalidatesTags: ["Staff"],
		}),
		login: builder.mutation<any, any>({
			async queryFn(credentials, _api, _extraOptions, fetchWithBQ) {
				const candidateRequests = [
					{ url: "auth/login", method: "POST", body: credentials },
					{ url: "staff/login", method: "POST", body: credentials },
				];

				let lastError: any = null;

				for (const request of candidateRequests) {
					const result = await fetchWithBQ(request);
					if (!result.error) {
						const data = result.data as any;
						return {
							data: {
								...data,
								token: data?.token ?? data?.access_token ?? data?.accessToken,
								refresh_token: data?.refresh_token ?? data?.refreshToken,
							},
						};
					}

					lastError = result.error;
					const status = Number((result.error as any)?.status);
					if (status !== 404 && status !== 405) {
						return { error: result.error as any };
					}
				}

				return {
					error:
						lastError ??
						({ status: 500, data: { message: "Login failed." } } as any),
				};
			},
		}),
		resetPassword: builder.mutation<
			{ message: string; email_sent?: boolean; generated_password: string },
			{ id: string }
		>({
			query: ({ id }) => ({
				url: `users/${id}/reset-password`,
				method: "POST",
				body: {},
			}),
		}),
		restoreStaff: builder.mutation<void, { id: string; newEmail?: string }>({
			query: ({ id, newEmail }: { id: string; newEmail?: string }) => ({
				url: `users/${id}/restore`,
				method: "POST",
				body: { newEmail },
			}),
			invalidatesTags: ["Staff"],
		}),
		resendCredentials: builder.mutation<
			{ message: string; email_sent: boolean },
			{
				email: string;
				fullName: string;
				staffId: string;
				username: string;
				password: string;
				role: string;
			}
		>({
			query: (body) => ({
				url: "users/resend-credentials",
				method: "POST",
				body,
			}),
		}),
	}),
});

export const {
	useGetStaffQuery,
	useCreateStaffMutation,
	useUpdateStaffMutation,
	useToggleStaffStatusMutation,
	useUploadStaffCsvMutation,
	useLoginMutation,
	useResetPasswordMutation,
	useRestoreStaffMutation,
	useResendCredentialsMutation,
} = staffApi;
