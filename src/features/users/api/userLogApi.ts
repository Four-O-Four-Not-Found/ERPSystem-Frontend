import { baseApi } from "../../../core/api/baseApi";

export interface UserLog {
	id: string;
	user_id: string;
	username: string;
	type: "time_in" | "time_out";
	timestamp: string;
}

export interface UserLogStatus {
	is_timed_in: boolean;
	last_log: UserLog | null;
}

export const userLogApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getUserLogStatus: builder.query<UserLogStatus, void>({
			query: () => "userlogs/status",
			providesTags: ["Staff" as any],
		}),
		createUserLog: builder.mutation<UserLog, { type: "time_in" | "time_out" }>({
			query: (body) => ({
				url: "userlogs",
				method: "POST",
				body,
			}),
			invalidatesTags: ["Staff" as any],
		}),
		getUserLogHistory: builder.query<UserLog[], void>({
			query: () => "userlogs/history",
			providesTags: ["Staff" as any],
		}),
		getAllUserLogHistory: builder.query<UserLog[], void>({
			query: () => "userlogs/all",
			providesTags: ["Staff" as any],
		}),
	}),
});

export const {
	useGetUserLogStatusQuery,
	useCreateUserLogMutation,
	useGetUserLogHistoryQuery,
	useGetAllUserLogHistoryQuery,
} = userLogApi;
