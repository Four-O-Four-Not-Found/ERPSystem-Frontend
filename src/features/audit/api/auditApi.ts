import { baseApi } from "../../../core/api/baseApi";

export interface AuditLog {
  LogId: string;
  TableName: string;
  RecordId: string;
  Action: string;
  OldData: any;
  NewData: any;
  PerformedBy: string;
  CreatedAt: string;
  Metadata?: any;
}

export const auditApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAuditLogs: builder.query<AuditLog[], { tableName?: string; recordId?: string } | void>({
      query: (params) => ({
        url: "/audit-logs",
        params: params || undefined,
      }),
      providesTags: ["Staff"], // Using Staff tags as context for baseApi if needed, or I could add Audit
    }),
    getAuditLogById: builder.query<AuditLog, string>({
      query: (id) => `/audit-logs/${id}`,
    }),
  }),
});

export const { useGetAuditLogsQuery, useGetAuditLogByIdQuery } = auditApi;
