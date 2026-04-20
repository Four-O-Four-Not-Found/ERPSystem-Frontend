import { baseApi } from "../../../core/api/baseApi";

import { AuditLog } from "../../../core/types/audit";

export const auditApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getAuditLogs: builder.query<
			AuditLog[],
			{ tableName?: string; recordId?: string } | void
		>({
			query: (params) => ({
				url: "/audit-logs",
				params: params
					? {
							table_name: params.tableName,
							record_id: params.recordId,
						}
					: undefined,
			}),
			providesTags: ["Audit"],
		}),
		getAuditLogById: builder.query<AuditLog, string>({
			query: (id) => `/audit-logs/${id}`,
			providesTags: (result, error, id) => [{ type: "Audit", id }],
		}),
		createAuditLog: builder.mutation<void, Partial<AuditLog>>({
			query: (log) => ({
				url: "/audit-logs/event",
				method: "POST",
				body: log,
			}),
			invalidatesTags: ["Audit"],
		}),
	}),
});

export const {
	useGetAuditLogsQuery,
	useGetAuditLogByIdQuery,
	useCreateAuditLogMutation,
} = auditApi;
export type { AuditLog };
