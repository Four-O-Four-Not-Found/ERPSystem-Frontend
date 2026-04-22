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
			transformResponse: (response: any) =>
				normalizePaginatedResponse<AuditLog>(
					(response?.data ?? []).map(
						(log: any): AuditLog => ({
							log_id: String(log.id),
							table_name: String(log.tableName ?? ""),
							record_id: "",
							action: String(log.action ?? ""),
							performed_by:
								log.userId != null
									? String(log.userId)
									: log.username != null
										? String(log.username)
										: "SYSTEM",
							old_values: null,
							new_values: log.modifiedData ?? null,
							created_at: log.timestamp,
						}),
					),
					response,
				).data,
			providesTags: ["Audit"],
		}),
		getAuditLogById: builder.query<AuditLog, string>({
			query: (id) => `auditlogs/${id}`,
			transformResponse: (match: any): AuditLog => ({
				log_id: String(match.id),
				table_name: String(match.tableName ?? ""),
				record_id: "",
				action: String(match.action ?? ""),
				performed_by:
					match.userId != null
						? String(match.userId)
						: match.username != null
							? String(match.username)
							: "SYSTEM",
				old_values: null,
				new_values: match.modifiedData ?? null,
				created_at: match.timestamp,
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
