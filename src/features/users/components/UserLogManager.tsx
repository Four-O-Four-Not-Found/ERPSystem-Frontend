import React, { useState, useMemo } from "react";
import {
	faClockRotateLeft,
	faDownload,
	faCalendarDays,
	faUser,
	faRotateLeft,
	faRightToBracket,
	faRightFromBracket,
	faClock,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { DataTable } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";
import { useGetUserLogHistoryQuery } from "../api/userLogApi";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

export default function UserLogManager() {
	const [activeSubTab, setActiveSubTab] = useState("overview");
	const [dateFilter, setDateFilter] = useState("");
	const [searchQuery, setSearchQuery] = useState("");
	const [typeFilter, setTypeFilter] = useState<"all" | "time_in" | "time_out">(
		"all",
	);

	const { isSignerModalOpen, setIsSignerModalOpen, startExport, confirmSigner } = useExportWithSigner();
	const { data: logs, isLoading } = useGetUserLogHistoryQuery();

	const filteredLogs = useMemo(() => {
		if (!logs) return [];
		return logs.filter((log) => {
			const matchesDate =
				!dateFilter ||
				new Date(log.timestamp).toISOString().slice(0, 10) === dateFilter;
			const matchesSearch =
				!searchQuery ||
				log.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
				log.user_id.toLowerCase().includes(searchQuery.toLowerCase());

			const matchesType = typeFilter === "all" || log.type === typeFilter;

			return matchesDate && matchesSearch && matchesType;
		});
	}, [logs, dateFilter, searchQuery, typeFilter]);

	// Summary calculations
	const stats = useMemo(() => {
		if (!logs) return { in: 0, out: 0, total: 0 };
		return {
			total: logs.length,
			in: logs.filter((l) => l.type === "time_in").length,
			out: logs.filter((l) => l.type === "time_out").length,
		};
	}, [logs]);

	const handleExport = () => {
		const mappedLogs = filteredLogs.map((log) => ({
			timestamp: log.timestamp,
			activity: (log.type === "time_in" ? "Time In" : "Time Out") as
				| "Time In"
				| "Time Out",
			staffId: log.username,
			source: "User Log",
			status: "N/A" as const,
		}));
		startExport(exportService.exportAttendanceToPDF, mappedLogs, dateFilter);
	};

	return (
		<div className="h-full flex flex-col overflow-hidden">
			{/* Sub-tab Navigation */}
			<div className="px-4 border-b border-border flex flex-wrap items-center justify-between min-h-[2.5rem] h-auto bg-card shrink-0">
				<div className="flex flex-wrap h-full">
					{[
						{ id: "overview", label: "Overview", icon: faClock },
						{ id: "logs", label: "Activity Logs", icon: faClockRotateLeft },
					].map((tab) => (
						<button
							key={tab.id}
							onClick={() => setActiveSubTab(tab.id)}
							className={cn(
								"px-3 h-full text-[9px] font-bold uppercase tracking-widest transition-all relative flex items-center gap-2",
								activeSubTab === tab.id
									? "text-primary"
									: "text-slate-500 hover:text-slate-900",
							)}
						>
							<FontAwesomeIcon icon={tab.icon} style={{ fontSize: "12px" }} />
							{tab.label}
							{activeSubTab === tab.id && (
								<div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
							)}
						</button>
					))}
				</div>
			</div>

			{activeSubTab === "overview" && (
				<div className="flex-1 overflow-auto p-8 bg-background/5">
					<div className="max-w-5xl mx-auto space-y-8">
						<div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
							<div className="bg-card border border-border rounded-[2rem] p-5 md:p-8 shadow-sm flex flex-col items-center text-center group hover:border-primary/20 transition-all">
								<div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
									<FontAwesomeIcon icon={faClock} style={{ fontSize: "32px" }} />
								</div>
								<p className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground mb-2">
									Aggregate Sessions
								</p>
								<p className="text-4xl font-black text-foreground">
									{stats.total}
								</p>
								<p className="text-[10px] font-bold text-mutedForeground mt-4 italic">
									Total recorded interactions
								</p>
							</div>

							<div className="bg-card border border-border rounded-[2rem] p-5 md:p-8 shadow-sm flex flex-col items-center text-center group hover:border-emerald-500/20 transition-all">
								<div className="h-16 w-16 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
									<FontAwesomeIcon icon={faRightToBracket} style={{ fontSize: "32px" }} />
								</div>
								<p className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground mb-2">
									Time-In Events
								</p>
								<p className="text-4xl font-black text-emerald-600">
									{stats.in}
								</p>
								<p className="text-[10px] font-bold text-mutedForeground mt-4 italic">
									Active commencement logs
								</p>
							</div>

							<div className="bg-card border border-border rounded-[2rem] p-5 md:p-8 shadow-sm flex flex-col items-center text-center group hover:border-rose-500/20 transition-all">
								<div className="h-16 w-16 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
									<FontAwesomeIcon icon={faRightFromBracket} style={{ fontSize: "32px" }} />
								</div>
								<p className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground mb-2">
									Time-Out Events
								</p>
								<p className="text-4xl font-black text-rose-600">{stats.out}</p>
								<p className="text-[10px] font-bold text-mutedForeground mt-4 italic">
									Shift completion records
								</p>
							</div>
						</div>

						<div className="bg-primary/5 border border-primary/10 rounded-3xl p-6 flex items-start gap-4">
							<FontAwesomeIcon icon={faClockRotateLeft} className="text-primary mt-1 shrink-0" style={{ fontSize: "20px" }} />
							<div>
								<h4 className="text-xs font-black uppercase tracking-widest text-primary mb-1">
									Operational Intel
								</h4>
								<p className="text-[11px] font-medium text-mutedForeground leading-relaxed">
									The data above represents the verified shift logs from the
									UserLogs controller. Switch to the{" "}
									<span className="font-black text-primary">Activity Logs</span>{" "}
									tab to perform deep-dive analysis, filter by personnel, or
									audit specific timestamps.
								</p>
							</div>
						</div>
					</div>
				</div>
			)}

			{activeSubTab === "logs" && (
				<div className="flex-1 flex flex-col overflow-hidden bg-background/5">
					{/* Compact Filter Bar */}
					<div className="px-4 py-2 border-b border-border bg-card/50 shrink-0">
						<div className="flex items-center gap-3">
							<div className="flex-1 relative">
								<FontAwesomeIcon
									icon={faUser}
									style={{ fontSize: "12px" }}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedForeground"
								/>
								<input
									type="text"
									placeholder="Search personnel..."
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									className="w-full h-8 bg-card border border-border rounded-lg pl-9 pr-3 text-[10px] font-bold outline-none focus:border-primary transition-all"
								/>
							</div>

							<div className="w-[140px] relative">
								<FontAwesomeIcon
									icon={faCalendarDays}
									style={{ fontSize: "12px" }}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedForeground"
								/>
								<input
									type="date"
									value={dateFilter}
									onChange={(e) => setDateFilter(e.target.value)}
									className="w-full h-8 bg-card border border-border rounded-lg pl-9 pr-3 text-[10px] font-bold outline-none focus:border-primary transition-all"
								/>
							</div>

							<div className="w-[140px] relative">
								<FontAwesomeIcon
									icon={faClockRotateLeft}
									style={{ fontSize: "12px" }}
									className="absolute left-3 top-1/2 -translate-y-1/2 text-mutedForeground"
								/>
								<select
									value={typeFilter}
									onChange={(e) => setTypeFilter(e.target.value as any)}
									className="w-full h-8 bg-card border border-border rounded-lg pl-9 pr-3 text-[10px] font-bold outline-none focus:border-primary transition-all appearance-none cursor-pointer"
								>
									<option value="all">ALL TYPES</option>
									<option value="time_in">TIME IN</option>
									<option value="time_out">TIME OUT</option>
								</select>
							</div>

							<div className="flex items-center gap-1 border-l border-border pl-3">
								<B.Button
									variant="secondary"
									className="h-8 w-8 rounded-lg p-0 flex items-center justify-center"
									onClick={handleExport}
									title="Export to PDF"
								>
									<FontAwesomeIcon icon={faDownload} className="text-primary" style={{ fontSize: "14px" }} />
								</B.Button>
								<B.Button
									variant="secondary"
									className="h-8 w-8 rounded-lg p-0 flex items-center justify-center"
									onClick={() => {
										setDateFilter("");
										setSearchQuery("");
										setTypeFilter("all");
									}}
									title="Reset Filters"
								>
									<FontAwesomeIcon icon={faRotateLeft} className="text-mutedForeground" style={{ fontSize: "14px" }} />
								</B.Button>
							</div>
						</div>
					</div>

					{/* Table Area - Maximized */}
					<div className="flex-1 overflow-auto custom-scrollbar">
						<DataTable
							data={filteredLogs}
							isLoading={isLoading}
							columns={[
								{
									header: "TIMESTAMP",
									accessorKey: "timestamp",
									sortable: true,
									cell: ({ row }: any) => (
										<span className="text-[10px] font-bold uppercase text-mutedForeground">
											{new Date(row.timestamp).toLocaleString()}
										</span>
									),
								},
								{
									header: "STAFF",
									accessorKey: "username",
									sortable: true,
									cell: ({ row }: any) => (
										<div className="flex flex-col">
											<span className="text-[11px] font-black uppercase text-foreground">
												{row.username}
											</span>
											<span className="text-[8px] font-mono font-bold text-mutedForeground">
												ID: {row.user_id}
											</span>
										</div>
									),
								},
								{
									header: "ACTIVITY",
									accessorKey: "type",
									sortable: true,
									cell: ({ row }: any) => (
										<span
											className={cn(
												"px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
												row.type === "time_in"
													? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
													: "bg-rose-500/10 text-rose-600 border-rose-500/20",
											)}
										>
											{row.type === "time_in" ? "TIME IN" : "TIME OUT"}
										</span>
									),
								},
							]}
							className="h-full w-full border-none shadow-none rounded-none"
						/>
					</div>
				</div>
			)}

			<ExportSignerModal
				isOpen={isSignerModalOpen}
				onClose={() => setIsSignerModalOpen(false)}
				onConfirm={confirmSigner}
			/>
		</div>
	);
}
