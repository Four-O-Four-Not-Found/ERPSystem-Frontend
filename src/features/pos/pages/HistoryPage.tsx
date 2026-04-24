import { useState, useMemo } from "react";
import {
	Receipt,
	TrendingUp,
	CreditCard,
	Banknote,
	Package,
	Calendar,
	ArrowLeft,
	Download,
	BarChart3,
	Clock,
} from "lucide-react";
import { History } from "../components/History";
import { usePOSPageV3 } from "../hooks/usePOSPageV3";
import { useAuth } from "../../../app/auth";
import { useNavigate } from "react-router";
import { cn } from "../../../app/components/ui/utils";
import { toast } from "sonner";

export default function HistoryPage() {
	const navigate = useNavigate();
	const { user } = useAuth();
	const {
		transactions,
		filters,
		setFilters,
		taxPercentage,
		handleVoidReceipt,
		loading,
		pagination,
	} = usePOSPageV3();
	const [isExiting, setIsExiting] = useState(false);

	const [activeTab, setActiveTab] = useState<"overview" | "transactions">(
		"overview",
	);

	// Derived Today Metrics
	const todayMetrics = useMemo(() => {
		const phToday = new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Manila",
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
		}).format(new Date());

		const todayTransactions = transactions.filter((t: any) => {
			const dateStr = t.created_at || t.date_time || "";
			if (!dateStr) return false;
			const phDate = new Intl.DateTimeFormat("en-CA", {
				timeZone: "Asia/Manila",
				year: "numeric",
				month: "2-digit",
				day: "2-digit",
			}).format(new Date(dateStr));
			return phDate === phToday;
		});

		const totalSales = todayTransactions.reduce(
			(sum, t) => sum + (t.total_amount || 0),
			0,
		);
		const count = todayTransactions.length;
		const inStoreCount = todayTransactions.filter(
			(t) => t.order_type === "instore",
		).length;
		const deliveryCount = todayTransactions.filter(
			(t) => t.order_type === "delivery",
		).length;
		const voidedCount = todayTransactions.filter((t) => t.is_void).length;

		return {
			totalSales: totalSales / 100,
			count,
			inStoreCount,
			deliveryCount,
			voidedCount,
			transactions: todayTransactions,
		};
	}, [transactions]);

	// History Modal state emulation for the History component
	const [error, setError] = useState("");
	const [editData, setEditData] = useState<any | null>(null);
	const [showInsertSearch, setShowInsertSearch] = useState(false);
	const [insertQuery, setInsertQuery] = useState("");

	const handleSearch = () => {
		// Logic handled by filters in usePOSPageV3
	};

	const handleSelectReceipt = (receipt: any) => {
		setEditData({
			...receipt,
			original_total: receipt.total_amount,
			items: (receipt.order_items || []).map((item: any) => ({
				product_id: item.product_id,
				product_name:
					item.product_name ||
					item.product?.product_name ||
					`Product #${item.product_id}`,
				price: item.unit_price,
				quantity: item.quantity,
			})),
		});
	};
	const handleExport = () => {
		if (transactions.length === 0) {
			toast.error("No transactions to export");
			return;
		}

		const headers = [
			"Order ID",
			"Date",
			"Type",
			"Amount (PHP)",
			"Status",
			"Cashier",
		];
		const csvContent = [
			headers.join(","),
			...transactions.map((t: any) =>
				[
					t.id,
					new Date(t.created_at).toLocaleString(),
					t.order_type,
					(t.total_amount / 100).toFixed(2),
					t.is_void ? "Voided" : "Active",
					t.cashier_id,
				].join(","),
			),
		].join("\n");

		const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.setAttribute("href", url);
		link.setAttribute(
			"download",
			`Sales_Export_${new Date().toISOString().split("T")[0]}.csv`,
		);
		link.style.visibility = "hidden";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		toast.success("Export started");
	};

	const handleBack = () => {
		setIsExiting(true);
		setTimeout(() => navigate("/pos"), 400); // Wait for animation
	};

	return (
		<div
			className={cn(
				"fixed inset-0 z-[60] flex flex-col bg-slate-50 overflow-hidden shadow-2xl transition-all duration-500 ease-out",
				isExiting
					? "translate-x-full opacity-0"
					: "translate-x-0 opacity-100 animate-in slide-in-from-right",
			)}
		>
			{/* Page Header */}
			<div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shrink-0">
				<div className="flex items-center gap-4">
					<button
						onClick={handleBack}
						className="h-10 w-10 flex items-center justify-center rounded-xl border border-slate-100 text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all"
					>
						<ArrowLeft size={20} />
					</button>
					<div>
						<h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
							Sales History
						</h1>
						<p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
							Insights & Transaction Logs
						</p>
					</div>
				</div>

				<div className="flex bg-slate-100 p-1 rounded-xl">
					<button
						onClick={() => setActiveTab("overview")}
						className={cn(
							"px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
							activeTab === "overview"
								? "bg-white text-blue-600 shadow-sm"
								: "text-slate-500 hover:text-slate-900",
						)}
					>
						Overview
					</button>
					<button
						onClick={() => setActiveTab("transactions")}
						className={cn(
							"px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
							activeTab === "transactions"
								? "bg-white text-blue-600 shadow-sm"
								: "text-slate-500 hover:text-slate-900",
						)}
					>
						Transactions
					</button>
				</div>
			</div>

			{/* Main Content Area */}
			<div className="flex-1 overflow-hidden">
				{activeTab === "overview" ? (
					<div className="h-full overflow-y-auto p-8 custom-scrollbar">
						<div className="max-w-6xl mx-auto space-y-8">
							{/* Today Metrics Grid */}
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
								<div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5">
									<div className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner">
										<TrendingUp size={28} />
									</div>
									<div>
										<p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
											Today's Sales
										</p>
										<p className="text-2xl font-black text-slate-900 tabular-nums">
											₱{todayMetrics.totalSales.toLocaleString()}
										</p>
									</div>
								</div>

								<div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5">
									<div className="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
										<Receipt size={28} />
									</div>
									<div>
										<p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
											Transactions
										</p>
										<p className="text-2xl font-black text-slate-900 tabular-nums">
											{todayMetrics.count}
										</p>
									</div>
								</div>

								<div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5">
									<div className="h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-inner">
										<Package size={28} />
									</div>
									<div>
										<p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
											In-Store
										</p>
										<p className="text-2xl font-black text-slate-900 tabular-nums">
											{todayMetrics.inStoreCount}
										</p>
									</div>
								</div>

								<div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5">
									<div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
										<CreditCard size={28} />
									</div>
									<div>
										<p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
											Deliveries
										</p>
										<p className="text-2xl font-black text-slate-900 tabular-nums">
											{todayMetrics.deliveryCount}
										</p>
									</div>
								</div>
							</div>

							{/* Recent Activity Section */}
							<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
								<div className="lg:col-span-2 space-y-6">
									<div className="flex items-center justify-between">
										<h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
											<Clock size={16} className="text-blue-600" /> Today's
											Activity
										</h3>
										<span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
											{new Date().toLocaleDateString("en-US", {
												month: "long",
												day: "numeric",
												year: "numeric",
											})}
										</span>
									</div>

									<div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
										<table className="w-full text-left border-collapse">
											<thead className="bg-slate-50 border-b border-slate-100">
												<tr>
													<th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
														Time
													</th>
													<th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
														Order ID
													</th>
													<th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
														Type
													</th>
													<th className="px-6 py-4 text-right px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
														Amount
													</th>
												</tr>
											</thead>
											<tbody className="divide-y divide-slate-50">
												{todayMetrics.transactions
													.slice(0, 10)
													.map((t: any) => (
														<tr
															key={t.id}
															className="hover:bg-slate-50/50 transition-colors"
														>
															<td className="px-6 py-4 text-xs font-bold text-slate-500">
																{new Date(t.created_at).toLocaleTimeString([], {
																	hour: "2-digit",
																	minute: "2-digit",
																})}
															</td>
															<td className="px-6 py-4 text-xs font-black text-slate-900 uppercase">
																#{t.id}
															</td>
															<td className="px-6 py-4">
																<span
																	className={cn(
																		"px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
																		t.order_type === "instore"
																			? "bg-blue-50 text-blue-600 border-blue-100"
																			: "bg-indigo-50 text-indigo-600 border-indigo-100",
																	)}
																>
																	{t.order_type}
																</span>
															</td>
															<td className="px-6 py-4 text-right text-xs font-black text-slate-900">
																₱
																{(t.total_amount / 100).toLocaleString(
																	undefined,
																	{ minimumFractionDigits: 2 },
																)}
															</td>
														</tr>
													))}
												{todayMetrics.transactions.length === 0 && (
													<tr>
														<td
															colSpan={4}
															className="px-6 py-12 text-center text-slate-400 text-xs font-bold italic"
														>
															No sales recorded yet today.
														</td>
													</tr>
												)}
											</tbody>
										</table>
									</div>
								</div>

								{/* Side Stats */}
								<div className="space-y-6">
									<h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
										Performance
									</h3>
									<div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-xl shadow-blue-900/10">
										<p className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-4">
											Average Order Value
										</p>
										<p className="text-3xl font-black mb-6">
											₱
											{todayMetrics.count > 0
												? (
														todayMetrics.totalSales / todayMetrics.count
													).toLocaleString(undefined, {
														maximumFractionDigits: 0,
													})
												: "0"}
										</p>
										<div className="space-y-3 opacity-90">
											<div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
												<span>Void Rate</span>
												<span>
													{todayMetrics.count > 0
														? (
																(todayMetrics.voidedCount /
																	todayMetrics.count) *
																100
															).toFixed(1)
														: "0"}
													%
												</span>
											</div>
											<div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
												<div
													className="bg-white h-full transition-all duration-1000"
													style={{
														width: `${todayMetrics.count > 0 ? (todayMetrics.voidedCount / todayMetrics.count) * 100 : 0}%`,
													}}
												/>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				) : (
					<div className="h-full">
						<History
							searchId={filters.searchQuery}
							onSearchChange={(val) =>
								setFilters({ ...filters, searchQuery: val })
							}
							onSearch={() => {}} // Reactive via filters
							error={error}
							recentReceipts={transactions}
							onSelectReceipt={handleSelectReceipt}
							editData={editData}
							onSetEditData={setEditData}
							showInsertSearch={showInsertSearch}
							onToggleInsertSearch={() =>
								setShowInsertSearch(!showInsertSearch)
							}
							insertQuery={insertQuery}
							onInsertQueryChange={setInsertQuery}
							filteredInsertItems={[]} // Would need product lookup
							onInsertItem={() => {}}
							onVoid={() => handleVoidReceipt(editData.id)}
							onPrint={() => {}}
							onExport={handleExport} // Current filtered view
							onImport={() => {}}
							onClose={() => {}} // No close needed as it's a page
							taxPercentage={taxPercentage}
							filters={filters}
							onFiltersChange={setFilters}
							currentUser={user}
							isPage={true}
							pagination={pagination}
						/>
					</div>
				)}
			</div>
		</div>
	);
}
