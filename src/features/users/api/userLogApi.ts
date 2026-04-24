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

const mapLogType = (type: number | string): "time_in" | "time_out" => {
	if (typeof type === "string") {
		return type.toLowerCase().includes("in") ? "time_in" : "time_out";
	}
	return type === 0 ? "time_in" : "time_out";
};

const normalizeLog = (log: any): UserLog => ({
	id: String(log.id || log.Id || ""),
	user_id: String(log.userId || log.user_id || log.UserId || ""),
	username: String(log.username || log.userName || log.Username || "Unknown"),
	type: mapLogType(log.type ?? log.Type ?? 0),
	timestamp: log.timestamp || log.Timestamp || new Date().toISOString(),
});

export const userLogApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getUserLogStatus: builder.query<UserLogStatus, void>({
			query: () => "userlogs/status",
			transformResponse: (response: any) => ({
				is_timed_in: !!(response.is_timed_in ?? response.isTimedIn),
				last_log:
					response.last_log || response.lastLog
						? normalizeLog(response.last_log || response.lastLog)
						: null,
			}),
			providesTags: ["Staff" as any],
		}),
		createUserLog: builder.mutation<
			UserLog,
			{ type: "time_in" | "time_out" | number }
		>({
			query: (body) => ({
				url: "userlogs",
				method: "POST",
				body: {
					type:
						typeof body.type === "string"
							? body.type === "time_in"
								? 0
								: 1
							: body.type,
				},
			}),
			transformResponse: (response: any) => normalizeLog(response),
			invalidatesTags: ["Staff" as any],
		}),
		getUserLogHistory: builder.query<UserLog[], void>({
			query: () => "userlogs/history",
			transformResponse: (response: any) => {
				const data = Array.isArray(response) ? response : response?.data || [];
				return data.map(normalizeLog);
			},
			providesTags: ["Staff" as any],
		}),
	}),
});

export const {
	useGetUserLogStatusQuery,
	useCreateUserLogMutation,
	useGetUserLogHistoryQuery,
} = userLogApi;
