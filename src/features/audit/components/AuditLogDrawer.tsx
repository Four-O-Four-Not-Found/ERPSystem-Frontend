import * as React from "react";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import EmptyState from "../../../app/components/ui/EmptyState";
import {
	Terminal,
	Clock,
	User,
	FileJson,
	FileType,
	Search,
} from "lucide-react";

import { AuditLog } from "../../../core/types/audit";

interface AuditLogDrawerProps {
	log: AuditLog | null;
	onClose: () => void;
}

export default function AuditLogDrawer({ log, onClose }: AuditLogDrawerProps) {
	if (!log) {
		return (
			<RightDrawer
				isOpen={false}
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
			"tableName",
			"action",
			"user",
			"timestamp",
			"created_at",
			"is_archived",
		];
		const values = [
			log.log_id,
			log.tableName,
			log.action,
			log.username || log.userId || "system",
			log.timestamp,
			log.created_at,
			log.is_archived ? "Yes" : "No",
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

	const parsedData = React.useMemo(() => {
		try {
			return JSON.parse(log.modifiedData);
		} catch (e) {
			return log.modifiedData;
		}
	}, [log.modifiedData]);

	return (
		<RightDrawer
			isOpen={!!log}
			onClose={onClose}
			title="Audit Node Inspection"
			description="Immutable system transaction record"
		>
			<div className="space-y-8">
				{/* Header Summary */}
				<div className="flex flex-col items-center text-center p-5 bg-slate-900 rounded-2xl text-white shadow-xl shadow-slate-200">
					<div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center text-blue-400 mb-4 border border-white/10">
						<Terminal size={28} />
					</div>
					<h3 className="text-cq-xl font-black uppercase tracking-tight">
						{log.action}
					</h3>
					<p className="text-cq-xs font-black uppercase tracking-[0.2em] text-slate-500 mt-2">
						{log.tableName}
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
					<B.Button
						variant="outline"
						onClick={onClose}
						className="flex-1 py-3 text-cq-2xs font-black uppercase tracking-widest"
					>
						Close
					</B.Button>
				</div>

				{/* Metadata Grid */}
				<div className="grid grid-cols-2 gap-4">
					<div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
						<div className="flex items-center gap-2 mb-2">
							<User size={12} className="text-slate-400" />
							<span className="text-cq-2xs font-black text-slate-400 uppercase tracking-widest">
								User
							</span>
						</div>
						<span className="text-cq-xs font-bold text-slate-900 uppercase">
							{log.username || "System"}
						</span>
					</div>
					<div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
						<div className="flex items-center gap-2 mb-2">
							<Clock size={12} className="text-slate-400" />
							<span className="text-cq-2xs font-black text-slate-400 uppercase tracking-widest">
								Timestamp
							</span>
						</div>
						<span className="text-cq-xs font-bold text-slate-900">
							{new Date(log.timestamp).toLocaleString()}
						</span>
					</div>
					<div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
						<div className="flex items-center gap-2 mb-2">
							<Terminal size={12} className="text-slate-400" />
							<span className="text-cq-2xs font-black text-slate-400 uppercase tracking-widest">
								Log ID
							</span>
						</div>
						<span className="text-[10px] font-mono font-bold text-slate-900 truncate block">
							#{log.log_id.slice(0, 8)}
						</span>
					</div>
					<div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
						<div className="flex items-center gap-2 mb-2">
							<Clock size={12} className="text-slate-400" />
							<span className="text-cq-2xs font-black text-slate-400 uppercase tracking-widest">
								Created At
							</span>
						</div>
						<span className="text-cq-xs font-bold text-slate-900">
							{new Date(log.created_at).toLocaleString()}
						</span>
					</div>
				</div>

				<div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-xl">
					<div className="flex flex-col gap-1 flex-1">
						<span className="text-cq-2xs font-black text-slate-400 uppercase tracking-widest">
							Archival Status
						</span>
						<span
							className={`text-cq-xs font-black uppercase ${log.is_archived ? "text-rose-600" : "text-emerald-600"}`}
						>
							{log.is_archived ? "Archived / Hidden" : "Active / Visible"}
						</span>
					</div>
					<B.Badge
						variant={log.is_archived ? "danger" : "success"}
						className="h-6"
					>
						{log.is_archived ? "ARCHIVED" : "LIVE"}
					</B.Badge>
				</div>

				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h4 className="text-cq-xs font-black uppercase tracking-widest text-slate-400">
							Payload Summary
						</h4>
					</div>

					<div className="bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
						{typeof parsedData === "object" && parsedData !== null ? (
							<div className="divide-y divide-slate-100">
								{Object.entries(parsedData)
									.filter(
										([key]) =>
											!["id", "Id", "ID", "log_id", "LogId"].includes(key),
									)
									.map(([key, value]) => (
										<div
											key={key}
											className="flex flex-col p-4 hover:bg-white transition-colors group"
										>
											<span className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-400 group-hover:text-primary transition-colors mb-1.5">
												{key.replace(/([A-Z])/g, " $1").trim()}
											</span>
											<span className="text-xs font-bold text-slate-900 break-words">
												{value === null || value === undefined
													? "N/A"
													: typeof value === "boolean"
														? value
															? "TRUE"
															: "FALSE"
														: typeof value === "string" &&
															  value.includes("T") &&
															  !isNaN(Date.parse(value))
															? new Date(value).toLocaleString()
															: String(value)}
											</span>
										</div>
									))}
							</div>
						) : (
							<pre className="p-4 text-cq-xs text-slate-900 font-bold overflow-auto max-h-[300px] custom-scrollbar">
								{String(parsedData)}
							</pre>
						)}
					</div>
				</div>
			</div>
		</RightDrawer>
	);
}
