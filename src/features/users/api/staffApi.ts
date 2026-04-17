import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse } from "../../../core/api/types";

export interface Staff {
	staffId: string;
	staffType: "admin" | "cashier" | "inventory_manager";
	email: string;
	status: "active" | "inactive";
	information?: {
		firstname: string;
		lastname: string;
		phoneNumber?: string;
	};
}

export const staffApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getStaff: builder.query<
			PaginatedResponse<Staff>,
			{ pageNumber: number; pageSize: number }
		>({
			query: ({ pageNumber, pageSize }) => ({
				url: "staff",
				params: { pageNumber, pageSize },
			}),
			providesTags: ["Staff"],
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
	}),
});

export const {
	useGetStaffQuery,
	useCreateStaffMutation,
	useUpdateStaffMutation,
	useToggleStaffStatusMutation,
} = staffApi;
