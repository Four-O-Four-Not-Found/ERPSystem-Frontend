import { useState, useMemo } from "react";
import {
	faXmark,
	faMagnifyingGlass,
	faBox,
	faTrashCan,
	faPlus,
	faMinus,
	faPrint,
	faCalendarDays,
	faUser,
	faArrowsUpDown,
	faTableCellsLarge,
	faReceipt,
	faClock,
	faDownload,
	faUpload,
	faRotateLeft,
	faFilter,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { cn, formatTimestamp } from "../../../app/components/ui/utils";
import { Badge } from "../../../core/styles/Surfaces.styles";

export interface HistoryProps {
	searchId: string;
	onSearchChange: (value: string) => void;
	onSearch: () => void;
	error: string;
	recentReceipts: any[];
	onSelectReceipt: (receipt: any) => void;
	editData: any;
	onSetEditData: (data: any) => void;
	showInsertSearch: boolean;
	onToggleInsertSearch: () => void;
	insertQuery: string;
	onInsertQueryChange: (value: string) => void;
	filteredInsertItems: any[];
	onInsertItem: (product: any) => void;
	onVoid: () => void;
	onPrint: () => void;
	onExport?: () => void;
	onImport?: () => void;
	onClose: () => void;
	taxPercentage: number;
	filters: any;
	onFiltersChange: (filters: any) => void;
	currentUser?: any;
	isPage?: boolean;
	pagination?: {
		totalCount: number;
		pageNumber: number;
		pageSize: number;
		totalPages: number;
	};
}

export function History({
	searchId,
	onSearchChange,
	onSearch,
	error,
	recentReceipts,
	onSelectReceipt,
	editData,
	onSetEditData,
	showInsertSearch,
	onToggleInsertSearch,
	insertQuery,
	onInsertQueryChange,
	filteredInsertItems,
	onInsertItem,
	onVoid,
	onPrint,
	onExport,
	onImport,
	onClose,
	taxPercentage,
	filters,
	onFiltersChange,
	currentUser,
	isPage = false,
	pagination,
}: HistoryProps) {
	const subtotal =
		editData?.items.reduce(
			(sum: number, i: any) => sum + i.price * i.quantity,
			0,
		) || 0;
	const tax = Math.round(subtotal * (taxPercentage / 100));
	const total = subtotal + tax + (editData?.delivery_fee || 0);
	const hasChanges = editData ? editData.original_total !== total : false;

	const isBeyond7Days = useMemo(() => {
		if (!editData) return false;
		const txDate = new Date(editData.created_at || editData.date_time);
		const now = new Date();
		const diffTime = Math.abs(now.getTime() - txDate.getTime());
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
		return diffDays > 7;
	}, [editData]);

	const [timeframe, setTimeframe] = useState("custom");

	const onToggleSort = (field: string) => {
		const isSameField = filters.sortBy === field;
		const newOrder =
			isSameField && filters.sortOrder === "desc" ? "asc" : "desc";
		onFiltersChange({
			...filters,
			sortBy: field,
			sortOrder: newOrder,
		});
	};

	const content = (
		<div
			className={cn(
				"relative flex h-full w-full flex-col overflow-hidden bg-white",
				isPage
					? "rounded-none"
					: "max-w-7xl max-h-[90vh] rounded-2xl shadow-2xl border border-slate-200",
			)}
		>
			{!isPage && (
				/* Global Header - Only show in modal mode */
				<div className="flex items-center justify-between border-b border-slate-100 px-8 py-5 bg-white shrink-0">
					<div className="flex items-center gap-3">
						<div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
							<FontAwesomeIcon icon={faReceipt} className="text-xl" />
						</div>
						<div className="min-w-0">
							<h2 className="text-lg font-black text-slate-900 uppercase tracking-tight truncate">
								History
							</h2>
							<p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">
								Manage transactions
							</p>
						</div>
					</div>
					<div className="flex items-center gap-2">
						{onImport && (
							<button
								onClick={onImport}
								className="h-10 px-4 flex items-center justify-center gap-2 rounded-xl border border-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
							>
								<FontAwesomeIcon icon={faUpload} className="text-sm" /> Import
							</button>
						)}
						{onExport && (
							<button
								onClick={onExport}
								className="h-10 px-4 flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-slate-100"
							>
								<FontAwesomeIcon icon={faDownload} className="text-sm" /> Export
							</button>
						)}
						<div className="w-px h-6 bg-slate-100 mx-2" />
						<button
							onClick={onClose}
							className="h-10 w-10 flex items-center justify-center rounded-xl border border-slate-100 text-slate-400 hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100 transition-all"
						>
							<FontAwesomeIcon icon={faXmark} className="text-xl" />
						</button>
					</div>
				</div>
			)}

			{/* Main Layout Body */}
			<div className="flex-1 flex overflow-hidden min-h-0 relative">
				{/* Transaction List - Full Width */}
				<div className="flex-1 overflow-hidden flex flex-col bg-slate-50/50">
					{/* Filters Section */}
					<div className="shrink-0 bg-white border-b border-slate-100">
						<div className="flex flex-wrap items-end gap-x-4 gap-y-4 p-4 sm:p-8 bg-slate-50/50">
							{/* Search */}
							<div className="flex-1 min-w-[180px] space-y-1.5">
								<label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-2 px-1">
									<FontAwesomeIcon
										icon={faMagnifyingGlass}
										style={{ fontSize: "10px" }}
									/>{" "}
									Search
								</label>
								<div className="relative">
									<FontAwesomeIcon
										icon={faMagnifyingGlass}
										className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
										style={{ fontSize: "16px" }}
									/>
									<input
										value={searchId}
										onChange={(e) => {
											onSearchChange(e.target.value);
										}}
										placeholder="Transaction ID..."
										className="w-full h-11 rounded-xl border border-slate-200 bg-white py-2 pl-11 pr-4 text-xs font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all"
									/>
								</div>
							</div>

							<div className="flex-1 min-w-[200px] space-y-1.5">
								<label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-2 px-1">
									<FontAwesomeIcon
										icon={faCalendarDays}
										style={{ fontSize: "10px" }}
									/>{" "}
									Timeframe
								</label>
								<div className="relative">
									<FontAwesomeIcon
										icon={faCalendarDays}
										className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
										style={{ fontSize: "16px" }}
									/>
									<select
										value={timeframe}
										onChange={(e) => {
											const val = e.target.value;
											setTimeframe(val);
											const today = new Date();
											let start = "";
											let end = "";

											const getPHDate = (d: Date) =>
												new Intl.DateTimeFormat("en-CA", {
													timeZone: "Asia/Manila",
													year: "numeric",
													month: "2-digit",
													day: "2-digit",
												}).format(d);

											if (val === "today") {
												start = getPHDate(new Date());
												end = start;
											} else if (val === "week") {
												const d = new Date();
												start = getPHDate(
													new Date(d.setDate(d.getDate() - d.getDay())),
												);
												end = getPHDate(new Date());
											} else if (val === "month") {
												const d = new Date();
												start = getPHDate(
													new Date(d.getFullYear(), d.getMonth(), 1),
												);
												end = getPHDate(new Date());
											} else if (val === "all") {
												start = "";
												end = "";
											}

											if (val !== "custom") {
												onFiltersChange({
													...filters,
													startDate: start,
													endDate: end,
												});
											}
										}}
										className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-11 pr-10 text-xs font-bold outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer"
									>
										<option value="custom">Custom Range</option>
										<option value="today">Today</option>
										<option value="week">This Week</option>
										<option value="month">This Month</option>
										<option value="all">All Time</option>
									</select>
									<FontAwesomeIcon
										icon={faArrowsUpDown}
										className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none"
										style={{ fontSize: "12px" }}
									/>
								</div>
								{timeframe === "custom" && (
									<div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
										<div className="relative flex-1">
											<span className="absolute left-3 top-1/2 -translate-y-1/2 text-[8px] font-black text-slate-300 uppercase">
												From
											</span>
											<input
												type="date"
												value={filters.startDate}
												onChange={(e) =>
													onFiltersChange({
														...filters,
														startDate: e.target.value,
													})
												}
												className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-xs font-bold outline-none focus:border-blue-500 transition-all"
											/>
										</div>
										<div className="relative flex-1">
											<span className="absolute left-3 top-1/2 -translate-y-1/2 text-[8px] font-black text-slate-300 uppercase">
												To
											</span>
											<input
												type="date"
												value={filters.endDate}
												onChange={(e) =>
													onFiltersChange({
														...filters,
														endDate: e.target.value,
													})
												}
												className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-8 pr-4 text-xs font-bold outline-none focus:border-blue-500 transition-all"
											/>
										</div>
									</div>
								)}
							</div>

							<div className="flex-1 min-w-[160px] space-y-1.5">
								<label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-2 px-1">
									<FontAwesomeIcon
										icon={faFilter}
										style={{ fontSize: "10px" }}
									/>{" "}
									Type
								</label>
								<div className="relative">
									<FontAwesomeIcon
										icon={faFilter}
										className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
										style={{ fontSize: "16px" }}
									/>
									<select
										value={filters.orderType}
										onChange={(e) =>
											onFiltersChange({ ...filters, orderType: e.target.value })
										}
										className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-11 pr-10 text-xs font-bold outline-none focus:border-blue-500 transition-all appearance-none cursor-pointer"
									>
										<option value="">All Types</option>
										<option value="instore">In Store</option>
										<option value="delivery">Delivery</option>
									</select>
									<FontAwesomeIcon
										icon={faArrowsUpDown}
										className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none"
										style={{ fontSize: "12px" }}
									/>
								</div>
							</div>

							{/* Action Buttons - Icons only */}
							<div className="flex items-center gap-2">
								<button
									onClick={onSearch}
									title="Apply Filters"
									className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center hover:bg-black transition-all shadow-lg shadow-slate-100 active:scale-95 shrink-0"
								>
									<FontAwesomeIcon
										icon={faFilter}
										style={{ fontSize: "18px" }}
									/>
								</button>
								<button
									onClick={() =>
										onFiltersChange({
											cashierId: currentUser?.staff_id || "",
											startDate: "",
											endDate: "",
											sortBy: "created_at",
											sortOrder: "desc",
											orderType: "",
											searchQuery: "",
											pageNumber: 1,
											pageSize: 20,
										})
									}
									title="Reset Filters"
									className="h-11 w-11 rounded-xl border border-slate-200 text-slate-400 flex items-center justify-center hover:bg-slate-50 hover:text-slate-900 transition-all shrink-0"
								>
									<FontAwesomeIcon
										icon={faRotateLeft}
										style={{ fontSize: "18px" }}
									/>
								</button>
								{onExport && (
									<button
										onClick={onExport}
										title="Export CSV"
										className="h-11 w-11 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 shrink-0"
									>
										<FontAwesomeIcon
											icon={faDownload}
											style={{ fontSize: "18px" }}
										/>
									</button>
								)}
							</div>
						</div>
						{error && (
							<div className="mt-4 px-1 text-xs font-bold text-rose-500 flex items-center gap-2">
								<span className="h-1.5 w-1.5 rounded-full bg-rose-500" />{" "}
								{error}
							</div>
						)}
					</div>

					{/* Table Section */}
					<div className="flex-1 overflow-hidden flex flex-col p-4 sm:p-8">
						<div className="flex items-center justify-between mb-6 px-1 shrink-0">
							<div className="flex items-center gap-4">
								<span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-slate-400">
									Transactions
								</span>
								<div className="hidden sm:flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1">
									<span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
										Rows:
									</span>
									<select
										value={filters.pageSize}
										onChange={(e) =>
											onFiltersChange({
												...filters,
												pageSize: Number(e.target.value),
												pageNumber: 1,
											})
										}
										className="bg-transparent text-[10px] font-black text-slate-900 outline-none cursor-pointer"
									>
										<option value={10}>10</option>
										<option value={20}>20</option>
										<option value={50}>50</option>
										<option value={100}>100</option>
									</select>
								</div>
							</div>
							<span className="text-[9px] sm:text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 uppercase tracking-widest truncate max-w-[150px]">
								{pagination?.totalCount ?? recentReceipts.length} Records
							</span>
						</div>

						<div className="flex-1 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm flex flex-col min-h-0">
							<div className="overflow-x-auto h-full scroll-smooth custom-scrollbar">
								<table className="w-full text-left border-collapse min-w-[700px]">
									<thead className="sticky top-0 bg-slate-50 border-b border-slate-100 z-10">
										<tr>
											<th className="px-6 py-4">
												<button
													onClick={() => onToggleSort("id")}
													className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors"
												>
													Reference #{" "}
													<FontAwesomeIcon
														icon={faArrowsUpDown}
														style={{ fontSize: "12px" }}
														className={
															filters.sortBy === "id"
																? "text-blue-600"
																: "opacity-30"
														}
													/>
												</button>
											</th>
											<th className="px-6 py-4">
												<button
													onClick={() => onToggleSort("created_at")}
													className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors"
												>
													Date/Time{" "}
													<FontAwesomeIcon
														icon={faArrowsUpDown}
														style={{ fontSize: "12px" }}
														className={
															filters.sortBy === "created_at"
																? "text-blue-600"
																: "opacity-30"
														}
													/>
												</button>
											</th>
											<th className="px-6 py-4">
												<button
													onClick={() => onToggleSort("cashier_id")}
													className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors"
												>
													Cashier{" "}
													<FontAwesomeIcon
														icon={faArrowsUpDown}
														style={{ fontSize: "12px" }}
														className={
															filters.sortBy === "cashier_id"
																? "text-blue-600"
																: "opacity-30"
														}
													/>
												</button>
											</th>
											<th className="px-6 py-4">
												<button
													onClick={() => onToggleSort("order_type")}
													className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors"
												>
													Type{" "}
													<FontAwesomeIcon
														icon={faArrowsUpDown}
														style={{ fontSize: "12px" }}
														className={
															filters.sortBy === "order_type"
																? "text-blue-600"
																: "opacity-30"
														}
													/>
												</button>
											</th>
											<th className="px-6 py-4 text-right">
												<button
													onClick={() => onToggleSort("total_amount")}
													className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors"
												>
													Amount{" "}
													<FontAwesomeIcon
														icon={faArrowsUpDown}
														style={{ fontSize: "12px" }}
														className={
															filters.sortBy === "total_amount"
																? "text-blue-600"
																: "opacity-30"
														}
													/>
												</button>
											</th>
											<th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
												Status
											</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-slate-50">
										{recentReceipts.map((receipt) => {
											const isSelected = editData?.id === receipt.id;
											const receiptType = receipt.order_type || receipt.type;
											const receiptDate = receipt.created_at || receipt.date;
											return (
												<tr
													key={receipt.id}
													onClick={() => onSelectReceipt(receipt)}
													className={cn(
														"group cursor-pointer transition-colors hover:bg-blue-50/50",
														isSelected ? "bg-blue-50/80" : "",
													)}
												>
													<td className="px-6 py-4">
														<span className="text-xs font-black text-slate-900 group-hover:text-blue-600 transition-colors truncate max-w-[100px] block">
															#{receipt.id?.slice(0, 8)}
														</span>
													</td>
													<td className="px-6 py-4">
														<span className="text-xs font-bold text-slate-600 uppercase tracking-widest">
															{formatTimestamp(receiptDate)}
														</span>
													</td>
													<td className="px-6 py-4">
														<span className="text-xs font-bold text-slate-600">
															{receipt.cashier_id}
														</span>
													</td>
													<td className="px-6 py-4">
														<span
															className={cn(
																"inline-flex rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest border",
																receiptType === "instore"
																	? "bg-blue-50 text-blue-600 border-blue-100"
																	: "bg-emerald-50 text-emerald-600 border-emerald-100",
															)}
														>
															{receiptType === "instore"
																? "In Store"
																: "Delivery"}
														</span>
													</td>
													<td className="px-6 py-4 text-right">
														<span className="text-xs font-black text-slate-900">
															₱
															{receipt.total_amount.toLocaleString(undefined, {
																minimumFractionDigits: 2,
															})}
														</span>
													</td>
													<td className="px-6 py-4 text-center">
														<span
															className={cn(
																"px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm",
																receipt.is_void ||
																	receipt.is_archived ||
																	receipt.is_deleted
																	? "bg-rose-50 text-rose-600 border-rose-100"
																	: "bg-emerald-50 text-emerald-600 border-emerald-100",
															)}
														>
															{receipt.is_void ||
															receipt.is_archived ||
															receipt.is_deleted
																? "VOIDED"
																: "Active"}
														</span>
													</td>
												</tr>
											);
										})}
										{recentReceipts.length === 0 && (
											<tr>
												<td colSpan={6} className="px-6 py-20 text-center">
													<div className="flex flex-col items-center opacity-40">
														<FontAwesomeIcon
															icon={faMagnifyingGlass}
															style={{ fontSize: "40px" }}
															className="mb-4"
														/>
														<span className="text-sm font-bold uppercase tracking-widest">
															No matching records found
														</span>
													</div>
												</td>
											</tr>
										)}
									</tbody>
								</table>
							</div>
						</div>
					</div>

					{/* Pagination Footer */}
					{pagination && (
						<div className="px-4 sm:px-8 py-4 bg-white border-t border-slate-100 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between shrink-0">
							<div className="flex items-center gap-6">
								<div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
									Showing {recentReceipts.length} of {pagination.totalCount}{" "}
									results
								</div>
								<div className="flex items-center gap-2">
									<span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
										Rows:
									</span>
									<select
										value={pagination.pageSize}
										onChange={(e) =>
											onFiltersChange({
												...filters,
												pageSize: Number(e.target.value),
												pageNumber: 1,
											})
										}
										className="h-8 px-2 rounded-lg border border-slate-100 bg-slate-50 text-[10px] font-black outline-none focus:border-blue-500 transition-all"
									>
										<option value={10}>10</option>
										<option value={20}>20</option>
										<option value={50}>50</option>
										<option value={100}>100</option>
									</select>
								</div>
							</div>
							<div className="flex items-center gap-2">
								<button
									disabled={pagination.pageNumber <= 1}
									onClick={() =>
										onFiltersChange({
											...filters,
											pageNumber: pagination.pageNumber - 1,
										})
									}
									className="h-9 px-4 rounded-lg border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-600 disabled:opacity-30 hover:bg-slate-50 transition-all"
								>
									Previous
								</button>
								<div className="flex items-center gap-1">
									{[...Array(Math.min(5, pagination.totalPages))].map(
										(_, i) => {
											const pageNum = i + 1;
											// Simple pagination logic for now
											return (
												<button
													key={pageNum}
													onClick={() =>
														onFiltersChange({ ...filters, pageNumber: pageNum })
													}
													className={cn(
														"h-9 w-9 rounded-lg text-[10px] font-black transition-all",
														pagination.pageNumber === pageNum
															? "bg-blue-600 text-white"
															: "text-slate-400 hover:bg-slate-50",
													)}
												>
													{pageNum}
												</button>
											);
										},
									)}
									{pagination.totalPages > 5 && (
										<span className="text-slate-300">...</span>
									)}
								</div>
								<button
									disabled={pagination.pageNumber >= pagination.totalPages}
									onClick={() =>
										onFiltersChange({
											...filters,
											pageNumber: pagination.pageNumber + 1,
										})
									}
									className="h-9 px-4 rounded-lg border border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-600 disabled:opacity-30 hover:bg-slate-50 transition-all"
								>
									Next
								</button>
							</div>
						</div>
					)}
				</div>
				{/* Transaction Details Modal Overlay */}
				{editData && (
					<div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 lg:p-8 animate-in fade-in duration-300">
						<div
							className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
							onClick={() => onSetEditData(null)}
						/>

						<div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col max-h-full overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
							{/* Modal Header */}
							<div className="p-6 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
								<div className="flex items-center gap-4">
									<div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner">
										<FontAwesomeIcon
											icon={faReceipt}
											style={{ fontSize: "24px" }}
										/>
									</div>
									<div className="min-w-0">
										<div className="flex items-center gap-2">
											<h3 className="text-base font-black text-slate-900 uppercase tracking-tight truncate">
												Transaction Details
											</h3>
											{editData.status && editData.status !== "completed" && (
												<Badge
													variant={
														editData.status === "voided" ||
														editData.is_void ||
														editData.is_archived
															? "secondary"
															: editData.status === "refunded"
																? "danger"
																: "warning"
													}
													className="text-[8px] px-2 py-0.5"
												>
													{editData.is_void ||
													editData.is_archived ||
													editData.status === "voided"
														? "VOIDED"
														: editData.status}
												</Badge>
											)}
										</div>
										<p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">
											Order ID: #{editData.id?.slice(0, 8)} •{" "}
											{formatTimestamp(
												editData.created_at || editData.date_time,
											)}
										</p>
									</div>
								</div>
								<div className="flex items-center gap-2">
									<button
										onClick={onPrint}
										title="Print Copy"
										className="h-10 w-10 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-900 flex items-center justify-center border border-slate-100 transition-all active:scale-95"
									>
										<FontAwesomeIcon
											icon={faPrint}
											style={{ fontSize: "18px" }}
										/>
									</button>
									<button
										onClick={() => onSetEditData(null)}
										className="h-10 w-10 rounded-xl border border-slate-100 text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-all active:scale-95"
									>
										<FontAwesomeIcon
											icon={faXmark}
											style={{ fontSize: "20px" }}
										/>
									</button>
								</div>
							</div>

							{/* Modal Content - Scrollable */}
							<div className="flex-1 overflow-y-auto custom-scrollbar">
								{/* Insert Search Section */}
								<div className="p-6 pb-0">
									<div className="flex items-center justify-between mb-4">
										<span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
											Items Management
										</span>
										{!editData.is_void && (
											<button
												onClick={onToggleInsertSearch}
												className={cn(
													"text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full transition-all",
													showInsertSearch
														? "bg-blue-600 text-white shadow-lg shadow-blue-200"
														: "bg-blue-50 text-blue-600 hover:bg-blue-100",
												)}
											>
												{showInsertSearch ? "Close Search" : "+ Add Item"}
											</button>
										)}
									</div>

									{showInsertSearch && (
										<div className="relative z-50 mb-6 animate-in slide-in-from-top-2 duration-200">
											<div className="relative">
												<FontAwesomeIcon
													icon={faMagnifyingGlass}
													className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
													style={{ fontSize: "16px" }}
												/>
												<input
													autoFocus
													value={insertQuery}
													onChange={(e) => onInsertQueryChange(e.target.value)}
													placeholder="Search products in stock..."
													className="w-full h-12 rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-xs font-bold outline-none focus:border-blue-500 transition-all shadow-inner"
												/>

												<div className="absolute left-0 right-0 top-full z-[100] mt-2 rounded-2xl border border-blue-100 bg-white p-4 shadow-2xl shadow-blue-900/20 animate-in fade-in zoom-in-95 duration-200">
													<div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
														{filteredInsertItems.map((p) => (
															<button
																key={p.product_id}
																onClick={() => onInsertItem(p)}
																className="flex items-center gap-3 rounded-xl border border-transparent p-3 text-left hover:border-blue-100 hover:bg-blue-50/50 transition-all group"
															>
																<div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
																	<FontAwesomeIcon
																		icon={faBox}
																		style={{ fontSize: "18px" }}
																	/>
																</div>
																<div className="flex-1 min-w-0">
																	<div className="text-xs font-black text-slate-900 truncate uppercase">
																		{p.product_name}
																	</div>
																	<div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
																		{p.warehouse_name}
																	</div>
																	<div className="flex items-center justify-between mt-1">
																		<span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
																			₱{p.price.toFixed(2)}
																		</span>
																		<span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 uppercase tracking-[0.1em]">
																			{p.quantity} in stock
																		</span>
																	</div>
																</div>
															</button>
														))}
														{insertQuery &&
															filteredInsertItems.length === 0 && (
																<div className="py-8 text-center opacity-40">
																	<FontAwesomeIcon
																		icon={faBox}
																		style={{ fontSize: "24px" }}
																		className="mx-auto mb-2"
																	/>
																	<p className="text-[10px] font-black uppercase tracking-widest">
																		No products found
																	</p>
																</div>
															)}
														{!insertQuery && (
															<div className="py-8 text-center opacity-40">
																<FontAwesomeIcon
																	icon={faMagnifyingGlass}
																	style={{ fontSize: "24px" }}
																	className="mx-auto mb-2"
																/>
																<p className="text-[10px] font-black uppercase tracking-widest">
																	Type to search available stock...
																</p>
															</div>
														)}
													</div>
												</div>
											</div>
										</div>
									)}
								</div>

								{/* Items List */}
								<div className="px-6 pb-6 space-y-3">
									{editData.items.map((item: any) => (
										<div
											key={item.product_id}
											className="rounded-2xl border border-slate-100 bg-white p-5 flex items-center gap-4 group hover:border-blue-100 transition-all"
										>
											<div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
												<FontAwesomeIcon
													icon={faBox}
													style={{ fontSize: "20px" }}
												/>
											</div>
											<div className="flex-1 min-w-0">
												<div className="text-sm font-black text-slate-900 truncate uppercase">
													{item.product_name}
												</div>
												<div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
													₱{item.price.toFixed(2)} / Unit
												</div>
											</div>
											{!editData.is_void && (
												<div className="flex items-center gap-3 bg-slate-50 rounded-xl p-1 border border-slate-100">
													<button
														onClick={() =>
															onSetEditData({
																...editData,
																items: editData.items.map((i: any) =>
																	i.product_id === item.product_id
																		? {
																				...i,
																				quantity: Math.max(1, i.quantity - 1),
																			}
																		: i,
																),
															})
														}
														className="h-8 w-8 flex items-center justify-center hover:bg-white rounded-lg shadow-sm text-slate-500 transition-all active:scale-95"
													>
														<FontAwesomeIcon
															icon={faMinus}
															style={{ fontSize: "14px" }}
														/>
													</button>
													<span className="w-6 text-center text-xs font-black tabular-nums">
														{item.quantity}
													</span>
													<button
														onClick={() =>
															onSetEditData({
																...editData,
																items: editData.items.map((i: any) =>
																	i.product_id === item.product_id
																		? { ...i, quantity: i.quantity + 1 }
																		: i,
																),
															})
														}
														className="h-8 w-8 flex items-center justify-center hover:bg-white rounded-lg shadow-sm text-slate-500 transition-all active:scale-95"
													>
														<FontAwesomeIcon
															icon={faPlus}
															style={{ fontSize: "14px" }}
														/>
													</button>
												</div>
											)}
											{editData.is_void ? (
												<span className="text-[10px] font-black text-slate-400 bg-slate-50 px-3 py-2 rounded-xl">
													QTY: {item.quantity}
												</span>
											) : (
												<button
													onClick={() =>
														onSetEditData({
															...editData,
															items: editData.items.filter(
																(i: any) => i.product_id !== item.product_id,
															),
														})
													}
													className="h-10 w-10 flex items-center justify-center text-slate-300 hover:bg-rose-50 hover:text-rose-500 rounded-xl transition-all active:scale-95"
												>
													<FontAwesomeIcon
														icon={faTrashCan}
														style={{ fontSize: "18px" }}
													/>
												</button>
											)}
										</div>
									))}
									{editData.items.length === 0 && (
										<div className="py-12 text-center opacity-30 border-2 border-dashed border-slate-100 rounded-3xl">
											<FontAwesomeIcon
												icon={faTrashCan}
												style={{ fontSize: "48px" }}
												className="mx-auto mb-4"
											/>
											<p className="text-[11px] font-black uppercase tracking-[0.3em]">
												All items removed • This will be a Refund
											</p>
										</div>
									)}
								</div>
							</div>

							{/* Detail Summary & Actions */}
							<div className="p-8 bg-slate-50 border-t border-slate-100 space-y-6 shrink-0">
								<div className="grid grid-cols-2 gap-4">
									<div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm">
										<p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
											Original Total
										</p>
										<p className="text-xl font-black text-slate-400 tabular-nums">
											₱{editData.original_total.toFixed(2)}
										</p>
									</div>
									<div
										className={cn(
											"p-4 rounded-2xl border-2 transition-all shadow-sm",
											hasChanges
												? "border-amber-200 bg-amber-50 shadow-amber-900/5"
												: "border-emerald-100 bg-white",
										)}
									>
										<p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
											Adjusted Total
										</p>
										<div className="flex items-center justify-between">
											<p
												className={cn(
													"text-xl font-black tabular-nums",
													hasChanges ? "text-amber-600" : "text-emerald-600",
												)}
											>
												₱{total.toFixed(2)}
											</p>
											{hasChanges && (
												<div className="h-6 px-2 rounded-full bg-amber-100 text-amber-700 text-[8px] font-black flex items-center gap-1">
													<FontAwesomeIcon
														icon={faRotateLeft}
														style={{ fontSize: "10px" }}
													/>{" "}
													UPDATED
												</div>
											)}
										</div>
									</div>
								</div>

								<div className="flex gap-4">
									<button
										onClick={() => onSetEditData(null)}
										className="flex-1 h-12 rounded-2xl border border-slate-200 text-[11px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-100 transition-all active:scale-95"
									>
										Cancel
									</button>
									<button
										onClick={onVoid}
										disabled={editData.is_void || isBeyond7Days}
										className={cn(
											"flex-[2] h-12 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95",
											editData.is_void || isBeyond7Days
												? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
												: editData.items.length === 0
													? "bg-rose-600 text-white hover:bg-rose-700 shadow-rose-900/20"
													: "bg-slate-900 text-white hover:bg-black shadow-slate-900/20",
										)}
									>
										{editData.is_void
											? "Transaction Voided"
											: isBeyond7Days
												? "Beyond 7-Day Policy"
												: editData.items.length === 0
													? "Void & Process Refund"
													: hasChanges
														? "Void & Commit Exchange"
														: "Void Transaction"}
									</button>
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);

	if (isPage) {
		return content;
	}

	return (
		<div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
			{content}
		</div>
	);
}
