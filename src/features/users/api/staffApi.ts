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
							...result.data.map(
								({ staff_id }: Staff) => ({ type: "Staff", id: staff_id }) as const,
							),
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
		updateStaff: builder.mutation<Staff, { id: string; data: Partial<Staff> }>({
			query: ({ id, data }) => ({
				url: `users/${id}`,
				method: "PUT",
				body: {
					Firstname: data.firstname,
					Lastname: data.lastname,
					Email: data.email,
					Role: data.staff_type,
				},
			}),
			invalidatesTags: (_result, _error, { id }) => [{ type: "Staff", id }],
		}),
		toggleStaffStatus: builder.mutation<void, { id: string; status?: string }>({
			query: ({ id, status }) => ({
				url: `users/${id}${status ? `?status=${status}` : ""}`,
				method: "DELETE",
			}),
			invalidatesTags: ["Staff"],
		}),
		login: builder.mutation<any, any>({
			async queryFn(arg, _api, _extraOptions, fetchWithBQ) {
				const candidateRequests = [
					{
						url: "auth/login",
						method: "POST",
						body: arg,
					},
					{
						url: "users/login",
						method: "POST",
						body: arg,
					},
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
		updateProfile: builder.mutation<void, { firstname: string; lastname: string; email: string; phone_number?: string }>({
			query: (body) => ({
				url: "users/profile",
				method: "PUT",
				body: {
					firstname: body.firstname,
					lastname: body.lastname,
					email: body.email,
					phone_number: body.phone_number,
				},
			}),
			invalidatesTags: ["Staff"],
		}),
		changePassword: builder.mutation<void, { oldPassword: string; newPassword: string }>({
			query: (body) => ({
				url: "users/password",
				method: "POST",
				body: {
					old_password: body.oldPassword,
					new_password: body.newPassword,
				},
			}),
		}),
	}),
});

export const {
	useGetStaffQuery,
	useCreateStaffMutation,
	useUpdateStaffMutation,
	useToggleStaffStatusMutation,
	useLoginMutation,
	useResetPasswordMutation,
	useRestoreStaffMutation,
	useResendCredentialsMutation,
	useUpdateProfileMutation,
	useChangePasswordMutation,
} = staffApi;
