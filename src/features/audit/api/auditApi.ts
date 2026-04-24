import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";

import { AuditLog } from "../../../core/types/audit";

export const auditApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getAuditLogs: builder.query<
			AuditLog[],
			{ tableName?: string; recordId?: string } | void
		>({
			query: (params) => ({
				url: "auditlogs",
				params: {
					page_number: 1,
					page_size: 100,
					table_name: params?.tableName,
				},
			}),
			transformResponse: (response: any) => {
				const transformedLogs = (response?.data ?? []).map(
					(log: any): AuditLog => ({
						log_id: String(log.id),
						tableName: String(log.tableName ?? ""),
						action: String(log.action ?? ""),
						userId: log.userId != null ? String(log.userId) : null,
						username: log.username != null ? String(log.username) : null,
						modifiedData: String(log.modifiedData ?? "{}"),
						timestamp: log.timestamp,
					}),
				);

				return normalizePaginatedResponse<AuditLog>({
					...response,
					data: transformedLogs,
				}).data;
			},
			providesTags: ["Audit"],
		}),
		getAuditLogById: builder.query<AuditLog, string>({
			query: (id) => `auditlogs/${id}`,
			transformResponse: (match: any): AuditLog => ({
				log_id: String(match.id),
				tableName: String(match.tableName ?? ""),
				action: String(match.action ?? ""),
				userId: match.userId != null ? String(match.userId) : null,
				username: match.username != null ? String(match.username) : null,
				modifiedData: String(match.modifiedData ?? "{}"),
				timestamp: match.timestamp,
			}),
			providesTags: (result, error, id) => [{ type: "Audit", id }],
		}),
		createAuditLog: builder.mutation<void, Partial<AuditLog>>({
			queryFn: async () => ({ data: undefined }),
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
