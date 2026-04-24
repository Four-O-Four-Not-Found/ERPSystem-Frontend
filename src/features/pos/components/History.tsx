import { useState, useMemo } from "react";
import {
	X,
	Search,
	Package,
	Trash2,
	Plus,
	Minus,
	Printer,
	Calendar,
	User,
	ArrowUpDown,
	Receipt,
	Clock,
	Download,
	Upload,
	RotateCcw,
	Filter as FilterIcon,
} from "lucide-react";
import { cn } from "../../../app/components/ui/utils";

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

	const [showSuggestions, setShowSuggestions] = useState(false);

	const transactionSuggestions = useMemo(() => {
		if (!searchId || searchId.length < 2) return [];
		return recentReceipts
			.filter(
				(r) =>
					r.id.toLowerCase().includes(searchId.toLowerCase()) &&
					r.cashier_id === currentUser?.staff_id,
			)
			.slice(0, 5);
	}, [searchId, recentReceipts, currentUser]);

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
							<Receipt size={20} />
						</div>
						<div>
							<h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">
								History
							</h2>
							<p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
								Manage your transactions
							</p>
						</div>
					</div>
					<div className="flex items-center gap-2">
						<button
							onClick={onImport}
							className="h-10 px-4 flex items-center justify-center gap-2 rounded-xl border border-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
						>
							<Upload size={14} /> Import
						</button>
						<button
							onClick={onExport}
							className="h-10 px-4 flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-slate-100"
						>
							<Download size={14} /> Export
						</button>
						<div className="w-px h-6 bg-slate-100 mx-2" />
						<button
							onClick={onClose}
							className="h-10 w-10 flex items-center justify-center rounded-xl border border-slate-100 text-slate-400 hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100 transition-all"
						>
							<X size={20} />
						</button>
					</div>
				</div>
			)}

			{/* Two Column Layout Body */}
			<div className="flex-1 flex overflow-hidden min-h-0">
				{/* Left Column - 75% Width */}
				<div className="flex-1 overflow-hidden flex flex-col">
					{/* Filters Section */}
					<div className="shrink-0 bg-white border-b border-slate-100">
						<div className="flex flex-wrap items-end gap-x-4 gap-y-6 p-8 bg-slate-50/50">
							{/* Search */}
							<div className="flex-1 min-w-[180px] space-y-1.5">
								<label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-2 px-1">
									<Search size={10} /> Search
								</label>
								<div className="relative">
									<Search
										className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
										size={16}
									/>
									<input
										value={searchId}
										onChange={(e) => {
											onSearchChange(e.target.value);
											setShowSuggestions(true);
										}}
										onFocus={() => setShowSuggestions(true)}
										onBlur={() =>
											setTimeout(() => setShowSuggestions(false), 200)
										}
										placeholder="Transaction ID..."
										className="w-full h-11 rounded-xl border border-slate-200 bg-white py-2 pl-11 pr-4 text-xs font-bold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all"
									/>
									{showSuggestions && transactionSuggestions.length > 0 && (
										<div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
											<div className="p-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
												<span className="text-[8px] font-black uppercase tracking-widest text-slate-400">
													Recent Transactions
												</span>
											</div>
											{transactionSuggestions.map((r) => (
												<button
													key={r.id}
													onClick={() => {
														onSelectReceipt(r);
														onSearchChange(r.id);
														setShowSuggestions(false);
													}}
													className="w-full p-3 hover:bg-blue-50 flex items-center justify-between transition-colors text-left border-b border-slate-50 last:border-0 group"
												>
													<div className="flex items-center gap-3">
														<div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
															<Clock size={14} />
														</div>
														<div className="flex flex-col">
															<span className="text-xs font-black text-slate-900 uppercase">
																{r.id}
															</span>
															<span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
																{r.created_at
																	? new Date(r.created_at).toLocaleDateString(
																			"en-PH",
																			{ timeZone: "Asia/Manila" },
																		)
																	: "N/A"}
															</span>
														</div>
													</div>
													<div className="text-right">
														<div className="text-[10px] font-black text-blue-600">
															₱
															{(r.total_amount / 100).toLocaleString(
																undefined,
																{
																	minimumFractionDigits: 2,
																},
															)}
														</div>
													</div>
												</button>
											))}
										</div>
									)}
								</div>
							</div>

							{/* Date Range */}
							<div className="flex-[2] min-w-[320px] space-y-1.5">
								<div className="flex items-center justify-between px-1">
									<label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-2">
										<Calendar size={10} /> Timeframe
									</label>
									<select
										onChange={(e) => {
											const val = e.target.value;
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
										className="text-[9px] font-black uppercase text-blue-600 bg-transparent outline-none cursor-pointer hover:underline border-none"
									>
										<option value="custom">Custom Range</option>
										<option value="today">Today</option>
										<option value="week">This Week</option>
										<option value="month">This Month</option>
										<option value="all">All Time</option>
									</select>
								</div>
								<div className="flex items-center gap-2">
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
												onFiltersChange({ ...filters, endDate: e.target.value })
											}
											className="w-full h-11 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-xs font-bold outline-none focus:border-blue-500 transition-all"
										/>
									</div>
								</div>
							</div>

							{/* Order Type */}
							<div className="flex-1 min-w-[140px] space-y-1.5">
								<label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-2 px-1">
									<FilterIcon size={10} /> Type
								</label>
								<select
									value={filters.orderType}
									onChange={(e) =>
										onFiltersChange({ ...filters, orderType: e.target.value })
									}
									className="w-full h-11 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold outline-none focus:border-blue-500 transition-all appearance-none"
								>
									<option value="">All Types</option>
									<option value="in_store">In Store</option>
									<option value="delivery">Delivery</option>
								</select>
							</div>

							{/* Sorting */}
							<div className="flex-1 min-w-[140px] space-y-1.5">
								<label className="text-[10px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-2 px-1">
									<ArrowUpDown size={10} /> Sort
								</label>
								<select
									value={`${filters.sortBy}-${filters.sortOrder}`}
									onChange={(e) => {
										const [sortBy, sortOrder] = e.target.value.split("-");
										onFiltersChange({ ...filters, sortBy, sortOrder });
									}}
									className="w-full h-11 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold outline-none focus:border-blue-500 transition-all appearance-none"
								>
									<option value="created_at-desc">Newest First</option>
									<option value="created_at-asc">Oldest First</option>
									<option value="total_amount-desc">Highest Amount</option>
									<option value="total_amount-asc">Lowest Amount</option>
								</select>
							</div>

							{/* Action Buttons - Icons only */}
							<div className="flex items-center gap-2">
								<button
									onClick={onSearch}
									title="Apply Filters"
									className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center hover:bg-black transition-all shadow-lg shadow-slate-100 active:scale-95 shrink-0"
								>
									<FilterIcon size={18} />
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
									<RotateCcw size={18} />
								</button>
								{onExport && (
									<button
										onClick={onExport}
										title="Export CSV"
										className="h-11 w-11 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 shrink-0"
									>
										<Download size={18} />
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
					<div className="flex-1 overflow-hidden flex flex-col p-8">
						<div className="flex items-center justify-between mb-6 px-1 shrink-0">
							<span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
								Transactions
							</span>
							<span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
								{pagination?.totalCount ?? recentReceipts.length} RECORDS FOUND
							</span>
						</div>

						<div className="flex-1 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm flex flex-col min-h-0">
							<div className="overflow-x-auto h-full scroll-smooth custom-scrollbar">
								<table className="w-full text-left border-collapse">
									<thead className="sticky top-0 bg-slate-50 border-b border-slate-100 z-10">
										<tr>
											<th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
												Reference #
											</th>
											<th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
												Date/Time
											</th>
											<th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
												Cashier
											</th>
											<th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
												Type
											</th>
											<th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">
												Amount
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
														<span className="text-xs font-black text-slate-900 group-hover:text-blue-600 transition-colors">
															{receipt.id}
														</span>
													</td>
													<td className="px-6 py-4">
														<div className="flex flex-col">
															<span className="text-xs font-bold text-slate-600">
																{receiptDate
																	? new Date(receiptDate).toLocaleDateString(
																			"en-PH",
																			{ timeZone: "Asia/Manila" },
																		)
																	: "N/A"}
															</span>
															<span className="text-[10px] font-medium text-slate-400">
																{receiptDate
																	? new Date(receiptDate).toLocaleTimeString(
																			"en-PH",
																			{
																				timeZone: "Asia/Manila",
																				hour: "2-digit",
																				minute: "2-digit",
																			},
																		)
																	: ""}
															</span>
														</div>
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
															{receiptType}
														</span>
													</td>
													<td className="px-6 py-4 text-right">
														<span className="text-xs font-black text-slate-900">
															₱
															{(receipt.total_amount / 100).toLocaleString(
																undefined,
																{ minimumFractionDigits: 2 },
															)}
														</span>
													</td>
													<td className="px-6 py-4 text-center">
														<span
															className={cn(
																"h-2 w-2 rounded-full inline-block",
																receipt.is_void
																	? "bg-rose-500"
																	: "bg-emerald-500",
															)}
															title={receipt.is_void ? "Voided" : "Active"}
														/>
													</td>
												</tr>
											);
										})}
										{recentReceipts.length === 0 && (
											<tr>
												<td colSpan={6} className="px-6 py-20 text-center">
													<div className="flex flex-col items-center opacity-40">
														<Search size={40} className="mb-4" />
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
						<div className="px-8 py-4 bg-white border-t border-slate-100 flex items-center justify-between shrink-0">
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

				{/* Right Column - 25% Width (Receipt Details) */}
				<div className="w-1/4 flex flex-col bg-slate-50/30 overflow-hidden min-h-0">
					{editData ? (
						<div className="flex flex-col h-full overflow-hidden animate-in fade-in duration-500">
							{/* Detail Header */}
							<div className="p-6 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
								<div>
									<h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
										Details
									</h3>
									<p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
										Reference: #{editData.id}
									</p>
								</div>
								<div className="flex gap-2">
									<button
										onClick={onPrint}
										title="Print Copy"
										className="h-8 w-8 rounded-lg bg-slate-50 text-slate-400 hover:text-slate-900 flex items-center justify-center border border-slate-100"
									>
										<Printer size={14} />
									</button>
								</div>
							</div>

							{/* Items List */}
							<div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
								<div className="flex items-center justify-between px-1">
									<span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
										Items
									</span>
									<button
										onClick={onToggleInsertSearch}
										className="text-[9px] font-black text-blue-600 uppercase tracking-widest hover:underline"
									>
										+ Insert
									</button>
								</div>

								{showInsertSearch && (
									<div className="rounded-xl border border-blue-200 bg-white p-4 shadow-xl shadow-blue-900/5 mb-4 border-dashed">
										<div className="relative mb-3">
											<Search
												className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
												size={14}
											/>
											<input
												value={insertQuery}
												onChange={(e) => onInsertQueryChange(e.target.value)}
												placeholder="Search..."
												className="w-full rounded-lg border border-slate-100 bg-slate-50 py-2 pl-9 pr-3 text-xs font-bold outline-none"
											/>
										</div>
										<div className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto pr-1">
											{filteredInsertItems.map((p) => (
												<button
													key={p.product_id}
													onClick={() => onInsertItem(p)}
													className="flex items-center gap-3 rounded-lg border border-slate-50 p-2 text-left hover:border-blue-400 hover:bg-blue-50 transition-all"
												>
													<div className="h-7 w-7 rounded bg-slate-100 flex items-center justify-center text-slate-400 text-[10px]">
														<Package size={14} />
													</div>
													<div className="overflow-hidden flex-1">
														<div className="text-[10px] font-bold text-slate-900 truncate uppercase">
															{p.product_name}
														</div>
														<div className="text-[9px] font-medium text-slate-400">
															₱{(p.price / 100).toFixed(2)}
														</div>
													</div>
												</button>
											))}
										</div>
									</div>
								)}

								<div className="space-y-2">
									{editData.items.map((item: any) => (
										<div
											key={item.product_id}
											className="rounded-xl border border-slate-100 bg-white p-4 flex items-center gap-3 group"
										>
											<div className="h-9 w-9 rounded-lg bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
												<Package size={16} />
											</div>
											<div className="flex-1 min-w-0">
												<div className="text-[11px] font-black text-slate-900 truncate uppercase">
													{item.product_name}
												</div>
												<div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
													₱{(item.price / 100).toFixed(2)} / Unit
												</div>
											</div>
											<div className="flex items-center gap-2 bg-slate-50 rounded-lg p-0.5 border border-slate-100">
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
													className="h-6 w-6 flex items-center justify-center hover:bg-white rounded shadow-sm text-slate-500"
												>
													<Minus size={12} />
												</button>
												<span className="w-5 text-center text-[10px] font-black tabular-nums">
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
													className="h-6 w-6 flex items-center justify-center hover:bg-white rounded shadow-sm text-slate-500"
												>
													<Plus size={12} />
												</button>
											</div>
											<button
												onClick={() =>
													onSetEditData({
														...editData,
														items: editData.items.filter(
															(i: any) => i.product_id !== item.product_id,
														),
													})
												}
												className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
											>
												<Trash2 size={14} />
											</button>
										</div>
									))}
								</div>
							</div>

							{/* Detail Summary */}
							<div className="p-6 bg-white border-t border-slate-100 space-y-4 shrink-0">
								<div className="space-y-2">
									<div className="flex justify-between text-[10px] font-black uppercase tracking-wider text-slate-400">
										<span>Original Total</span>
										<span>₱{(editData.original_total / 100).toFixed(2)}</span>
									</div>
									<div
										className={cn(
											"p-4 rounded-xl border-2 transition-all",
											hasChanges
												? "border-amber-200 bg-amber-50/50 shadow-lg shadow-amber-900/5"
												: "border-slate-100 bg-slate-50",
										)}
									>
										<div className="flex items-center justify-between mb-1">
											<span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
												Updated Total
											</span>
											{hasChanges && (
												<span className="text-[8px] font-black bg-amber-500 text-white px-1.5 py-0.5 rounded uppercase">
													Modified
												</span>
											)}
										</div>
										<div className="text-2xl font-black text-slate-900 tabular-nums tracking-tighter">
											₱
											{(total / 100).toLocaleString(undefined, {
												minimumFractionDigits: 2,
											})}
										</div>
									</div>
								</div>

								<div className="grid grid-cols-1 gap-2">
									<button
										onClick={onPrint}
										className="w-full h-11 rounded-xl border border-slate-200 bg-white text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 hover:border-slate-900 transition-all flex items-center justify-center gap-2"
									>
										<Printer size={14} /> Print
									</button>
									<button
										onClick={onVoid}
										disabled={editData.is_void}
										className={cn(
											"w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl transition-all flex items-center justify-center gap-2",
											editData.is_void
												? "bg-slate-100 text-slate-400 cursor-not-allowed"
												: "bg-rose-600 text-white hover:bg-rose-700 shadow-rose-900/10 hover:-translate-y-0.5",
										)}
									>
										<Trash2 size={14} /> {editData.is_void ? "Voided" : "Void"}
									</button>
								</div>
							</div>
						</div>
					) : (
						<div className="flex-1 flex flex-col items-center justify-center p-8 opacity-20 select-none">
							<Receipt size={64} className="mb-4" />
							<span className="text-[10px] font-black uppercase tracking-[0.3em] text-center">
								Select a transaction
								<br />
								to view details
							</span>
						</div>
					)}
				</div>
			</div>
		</div>
	);

	if (isPage) {
		return content;
	}

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
			{content}
		</div>
	);
}
