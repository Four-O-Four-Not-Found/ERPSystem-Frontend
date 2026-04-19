import * as React from "react";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import EmptyState from "../../../app/components/ui/EmptyState";
import { Alert, AlertTitle, AlertDescription } from "../../../app/components/ui/alert";
import { AlertCircle, Search } from "lucide-react";
import {
	Download,
	Terminal,
	Database,
	Clock,
	User,
	FileJson,
	FileType,
} from "lucide-react";

interface AuditLog {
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

interface AuditLogDrawerProps {
	log: AuditLog | null;
	onClose: () => void;
}

export default function AuditLogDrawer({ log, onClose }: AuditLogDrawerProps) {
	if (!log) {
		return (
			<RightDrawer
				isOpen={!!log}
				onClose={onClose}
				title="Audit Node Inspection"
				description="Immutable system transaction record"
			>
				<EmptyState 
					title="No log record selected" 
					description="Select a transaction from the audit stream to inspect its cryptographic metadata and state delta."
					icon={Search}
				/>
			</RightDrawer>
		);
	}

	const handleExportJSON = () => {
		const dataStr =
			"data:text/json;charset=utf-8," +
			encodeURIComponent(JSON.stringify(log, null, 2));
		const downloadAnchorNode = document.createElement("a");
		downloadAnchorNode.setAttribute("href", dataStr);
		downloadAnchorNode.setAttribute("download", `audit_log_${log.log_id}.json`);
		document.body.appendChild(downloadAnchorNode);
		downloadAnchorNode.click();
		downloadAnchorNode.remove();
	};

	const handleExportCSV = () => {
		const headers = [
			"log_id",
			"table_name",
			"record_id",
			"action",
			"performed_by",
			"created_at",
		];
		const values = [
			log.log_id,
			log.table_name,
			log.record_id,
			log.action,
			log.performed_by,
			log.created_at,
		];
		const csvContent =
			"data:text/csv;charset=utf-8," +
			headers.join(",") +
			"\n" +
			values.join(",");
		const encodedUri = encodeURI(csvContent);
		const link = document.createElement("a");
		link.setAttribute("href", encodedUri);
		link.setAttribute("download", `audit_log_${log.log_id}.csv`);
		document.body.appendChild(link);
		link.click();
		link.remove();
	};

	return (
		<RightDrawer
			isOpen={!!log}
			onClose={onClose}
			title="Audit Node Inspection"
			description="Immutable system transaction record"
		>
			<div className="space-y-8">
				{/* Header Summary */}
				<div className="flex flex-col items-center text-center p-8 bg-slate-900 rounded-3xl text-white shadow-xl shadow-slate-200">
					<div className="h-16 w-16 rounded-2xl bg-white/10 flex items-center justify-center text-blue-400 mb-6 border border-white/10">
						<Terminal size={28} />
					</div>
					<h3 className="text-cq-xl font-black uppercase tracking-tight">
						{log.action}
					</h3>
					<p className="text-cq-xs font-black uppercase tracking-[0.2em] text-slate-500 mt-2">
						{log.table_name} • {log.record_id}
					</p>
				</div>

				{/* Action Controls */}
				<div className="flex gap-3">
					<B.Button
						variant="outline"
						size="sm"
						onClick={handleExportJSON}
						className="flex-1 py-3 text-cq-2xs font-black uppercase tracking-widest gap-2"
					>
						<FileJson size={14} /> JSON
					</B.Button>
					<B.Button
						variant="outline"
						size="sm"
						onClick={handleExportCSV}
						className="flex-1 py-3 text-cq-2xs font-black uppercase tracking-widest gap-2"
					>
						<FileType size={14} /> CSV
					</B.Button>
				</div>

				{/* Metadata Grid */}
				<div className="grid grid-cols-2 gap-4">
					<div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
						<div className="flex items-center gap-2 mb-2">
							<User size={12} className="text-slate-400" />
							<span className="text-cq-2xs font-black text-slate-400 uppercase tracking-widest">
								Performed By
							</span>
						</div>
						<span className="text-cq-xs font-bold text-slate-900 uppercase">
							{log.performed_by}
						</span>
					</div>
					<div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
						<div className="flex items-center gap-2 mb-2">
							<Clock size={12} className="text-slate-400" />
							<span className="text-cq-2xs font-black text-slate-400 uppercase tracking-widest">
								Timestamp
							</span>
						</div>
						<span className="text-cq-xs font-bold text-slate-900">
							{new Date(log.created_at).toLocaleString()}
						</span>
					</div>
				</div>

				{/* Data Diffs */}
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h4 className="text-cq-xs font-black uppercase tracking-widest text-slate-400">
							Record Delta (read-only)
						</h4>
					</div>

					<div className="space-y-4">
						<div className="relative">
							<span className="absolute -top-2 left-4 px-2 bg-white text-cq-2xs font-black text-rose-500 uppercase tracking-widest">
								Old State
							</span>
							<pre className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-cq-xs text-slate-600 overflow-auto max-h-[200px] custom-scrollbar">
								{log.old_data
									? JSON.stringify(log.old_data, null, 2)
									: "/* NO PREVIOUS DATA */"}
							</pre>
						</div>

						<div className="relative">
							<span className="absolute -top-2 left-4 px-2 bg-white text-cq-2xs font-black text-emerald-500 uppercase tracking-widest">
								New State
							</span>
							<pre className="p-5 bg-slate-50 border border-slate-100 rounded-2xl text-cq-xs text-slate-900 font-bold overflow-auto max-h-[200px] custom-scrollbar">
								{log.new_data
									? JSON.stringify(log.new_data, null, 2)
									: "/* NO CHANGE DATA */"}
							</pre>
						</div>
					</div>
				</div>

				{log.metadata && (
					<div className="space-y-4">
						<h4 className="text-cq-xs font-black uppercase tracking-widest text-slate-400">
							Contextual Metadata
						</h4>
						<pre className="p-5 bg-blue-50/50 border border-blue-100 rounded-2xl text-cq-xs text-blue-900 italic overflow-auto">
							{JSON.stringify(log.metadata, null, 2)}
						</pre>
					</div>
				)}
			</div>
		</RightDrawer>
	);
}
