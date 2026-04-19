import { baseApi } from "../../../core/api/baseApi";

export interface AuditLog {
	log_id: string;
	table_name: string;
	record_id: string;
	action: string;
	old_data: any;
	new_data: any;
	performed_by: string;
	created_at: string;
	metadata?: any;
}

export const auditApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getAuditLogs: builder.query<
			AuditLog[],
			{ tableName?: string; recordId?: string } | void
		>({
			query: (params) => ({
				url: "/audit-logs",
				params: params || undefined,
			}),
			providesTags: ["Staff"], // Using Staff tags as context for baseApi if needed, or I could add Audit
		}),
		getAuditLogById: builder.query<AuditLog, string>({
			query: (id) => `/audit-logs/${id}`,
		}),
		createAuditLog: builder.mutation<void, Partial<AuditLog>>({
			query: (log) => ({
				url: "/audit-logs/event",
				method: "POST",
				body: log,
			}),
			invalidatesTags: ["Staff"],
		}),
	}),
});

export const {
	useGetAuditLogsQuery,
	useGetAuditLogByIdQuery,
	useCreateAuditLogMutation,
} = auditApi;
