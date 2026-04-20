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

export type AuditAction = "INSERT" | "UPDATE" | "DELETE" | "RESTORE" | "APPROVE" | "REJECT";
