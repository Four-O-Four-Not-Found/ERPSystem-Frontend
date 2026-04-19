import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Staff } from "../../../core/types/auth";

export const staffApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getStaff: builder.query<PaginatedResponse<Staff>, PaginationParams>({
			query: (params) => ({
				url: "/staff",
				params,
			}),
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
		createStaff: builder.mutation<Staff, Partial<Staff>>({
			query: (body) => ({
				url: "staff",
				method: "POST",
				body,
			}),
			invalidatesTags: ["Staff"],
		}),
		updateStaff: builder.mutation<void, { id: string; staff: Staff }>({
			query: ({ id, staff }) => ({
				url: `staff/${id}`,
				method: "PUT",
				body: staff,
			}),
			invalidatesTags: ["Staff"],
		}),
		toggleStaffStatus: builder.mutation<Staff, { id: string; nextStatus?: string }>({
			query: ({ id, nextStatus }) => ({
				url: `staff/${id}/status`,
				method: "PATCH",
				params: nextStatus ? { nextStatus } : undefined,
			}),
			invalidatesTags: ["Staff"],
		}),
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
			query: (credentials) => ({
				url: "staff/login",
				method: "POST",
				body: credentials,
			}),
		}),
		refresh: builder.mutation<{ token: string }, void>({
			query: () => ({
				url: "staff/refresh",
				method: "POST",
			}),
		}),
		logout: builder.mutation<{ message: string }, void>({
			query: () => ({
				url: "staff/logout",
				method: "POST",
			}),
		}),
		updateProfile: builder.mutation<void, any>({
			query: (body) => ({
				url: "staff/profile",
				method: "PUT",
				body,
			}),
			invalidatesTags: ["Staff"],
		}),
		changePassword: builder.mutation<void, any>({
			query: (body) => ({
				url: "staff/password",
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
	useRefreshMutation,
	useLogoutMutation,
	useUpdateProfileMutation,
	useChangePasswordMutation,
} = staffApi;
