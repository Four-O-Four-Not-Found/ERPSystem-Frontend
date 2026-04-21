import { baseApi } from "../../../core/api/baseApi";

import { AuditLog } from "../../../core/types/audit";

export const auditApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getAuditLogs: builder.query<
			AuditLog[],
			{ tableName?: string; recordId?: string } | void
		>({
			async queryFn(params, _api, _extraOptions, fetchWithBQ) {
				const result = await fetchWithBQ("auditlogs");
				if (result.error) {
					return { error: result.error };
				}

				const logs = (Array.isArray(result.data) ? result.data : []).map(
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
				);

				const filteredLogs = logs.filter((log) => {
					const matchesTable = params?.tableName
						? log.table_name.toLowerCase() === params.tableName.toLowerCase()
						: true;
					const matchesRecord = params?.recordId
						? log.record_id === params.recordId
						: true;
					return matchesTable && matchesRecord;
				});

				return { data: filteredLogs };
			},
			providesTags: ["Audit"],
		}),
		getAuditLogById: builder.query<AuditLog, string>({
			async queryFn(id, _api, _extraOptions, fetchWithBQ) {
				const result = await fetchWithBQ("auditlogs");
				if (result.error) {
					return { error: result.error };
				}

				const logs = Array.isArray(result.data) ? result.data : [];
				const match = logs.find((log: any) => String(log.id) === String(id));
				if (!match) {
					return {
						error: {
							status: 404,
							data: { message: `Audit log ${id} was not found.` },
						} as any,
					};
				}

				return {
					data: {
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
					},
				};
			},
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
