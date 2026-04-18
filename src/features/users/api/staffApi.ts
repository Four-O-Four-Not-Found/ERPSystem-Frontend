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
							...result.data.map(({ staff_id }) => ({ type: "Staff" as const, id: staff_id })),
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
		toggleStaffStatus: builder.mutation<Staff, string>({
			query: (id) => ({
				url: `staff/${id}/status`,
				method: "PATCH",
			}),
			invalidatesTags: ["Staff"],
		}),
		uploadStaffCsv: builder.mutation<any, File>({
			query: (file: File) => {
				const formData = new FormData();
				formData.append('file', file);
				return {
					url: 'staff/bulk-upload',
					method: 'POST',
					body: formData,
				};
			},
			invalidatesTags: ["Staff"],
		}),
	}),
});

export const {
	useGetStaffQuery,
	useCreateStaffMutation,
	useUpdateStaffMutation,
	useToggleStaffStatusMutation,
	useUploadStaffCsvMutation,
} = staffApi;
