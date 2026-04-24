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
						tableName: String(log.table_name ?? log.tableName ?? ""),
						action: String(log.action ?? ""),
						userId: (log.user_id ?? log.userId) != null ? String(log.user_id ?? log.userId) : null,
						username: log.username != null ? String(log.username) : null,
						modifiedData: String(log.modified_data ?? log.modifiedData ?? "{}"),
						timestamp: log.timestamp,
						created_at: log.created_at ?? log.createdAt,
						updated_at: log.updated_at ?? log.updatedAt,
						is_archived: !!(log.is_archived ?? log.isArchived),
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
				tableName: String(match.table_name ?? match.tableName ?? ""),
				action: String(match.action ?? ""),
				userId: (match.user_id ?? match.userId) != null ? String(match.user_id ?? match.userId) : null,
				username: match.username != null ? String(match.username) : null,
				modifiedData: String(match.modified_data ?? match.modifiedData ?? "{}"),
				timestamp: match.timestamp,
				created_at: match.created_at ?? match.createdAt,
				updated_at: match.updated_at ?? match.updatedAt,
				is_archived: !!(match.is_archived ?? match.isArchived),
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
