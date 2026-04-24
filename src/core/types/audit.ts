export interface AuditLog {
	log_id: string;
	tableName: string;
	action: string;
	userId: string | null;
	username: string | null;
	modifiedData: string; // JSON string
	timestamp: string;
	created_at: string;
	updated_at?: string;
	is_archived: boolean;
}

export type AuditAction =
	| "INSERT"
	| "UPDATE"
	| "DELETE"
	| "RESTORE"
	| "APPROVE"
	| "REJECT";
