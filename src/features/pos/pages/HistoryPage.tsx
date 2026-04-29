import { useState, useMemo } from "react";
import {
	faReceipt,
	faArrowTrendUp,
	faCreditCard,
	faMoneyBill,
	faBox,
	faCalendarDays,
	faArrowLeft,
	faDownload,
	faChartSimple,
	faClock,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { History } from "../components/History";
import { usePOSPageV3 } from "../hooks/usePOSPageV3";
import { useAuth } from "../../../app/auth";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useNavigate } from "react-router";
import { cn } from "../../../app/components/ui/utils";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";
import {
	useGetPOSMetricsQuery,
	useCreateTransactionMutation,
} from "../api/posApi";
import { useGetInventoryHealthQuery } from "../../inventory/api/inventoryApi";

export default function HistoryPage() {
	const navigate = useNavigate();
	const { user } = useAuth();
	const {
		transactions,
		filters,
		setFilters,
		taxPercentage,
		handleVoidReceipt,
		loading: posLoading,
		pagination,
	} = usePOSPageV3();

	const { data: metricsData, isLoading: metricsLoading } =
		useGetPOSMetricsQuery();

	const { data: productsData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 1000,
	});
	const products = productsData?.data || [];
	const {
		isSignerModalOpen,
		setIsSignerModalOpen,
		startExport,
		confirmSigner,
	} = useExportWithSigner();
	const [isExiting, setIsExiting] = useState(false);
	const [createTransaction] = useCreateTransactionMutation();
	const { data: inventoryHealth } = useGetInventoryHealthQuery();

	const [activeTab, setActiveTab] = useState<"overview" | "transactions">(
		"overview",
	);

	const todayMetrics = useMemo(() => {
		if (!metricsData)
			return {
				totalSales: 0,
				count: 0,
				inStoreCount: 0,
				deliveryCount: 0,
				voidedCount: 0,
				totalItemsCount: 0,
				voidedItemsCount: 0,
				voidRate: 0,
				transactions: [],
			};

		return {
			totalSales: metricsData.total_sales,
			count: metricsData.total_count,
			inStoreCount: metricsData.in_store_count,
			deliveryCount: metricsData.delivery_count,
			voidedCount: metricsData.voided_count,
			totalItemsCount: metricsData.total_items,
			voidedItemsCount: metricsData.voided_items,
			voidRate: metricsData.void_rate,
			transactions: transactions.filter((t: any) => {
				const phToday = new Intl.DateTimeFormat("en-CA", {
					timeZone: "Asia/Manila",
					year: "numeric",
					month: "2-digit",
					day: "2-digit",
				}).format(new Date());
				const dateStr = t.created_at || t.date_time || "";
				if (!dateStr) return false;
				const phDate = new Intl.DateTimeFormat("en-CA", {
					timeZone: "Asia/Manila",
					year: "numeric",
					month: "2-digit",
					day: "2-digit",
				}).format(new Date(dateStr));
				return phDate === phToday;
			}),
		};
	}, [metricsData, transactions]);

	const loading = posLoading || metricsLoading;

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
				inventory_id: item.inventory_id,
				product_id: item.product_id,
				product_name:
					item.product_name || item.product?.product_name || "Unknown Product",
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

		startExport(
			exportService.exportPOSHistoryToPDF,
			transactions,
			filters.startDate && filters.endDate
				? `${filters.startDate} to ${filters.endDate}`
				: undefined,
		);
	};

	const handlePrintReceipt = () => {
		if (!editData) {
			toast.error("Select a receipt first");
			return;
		}

		const printWindow = window.open("", "_blank", "width=400,height=600");
		if (!printWindow) {
			toast.error("Unable to open print window");
			return;
		}

		const items = (editData.items || []).map((item: any) => ({
			product_name: item.product_name || `Product #${item.product_id}`,
			quantity: Number(item.quantity ?? 0),
			price: Number(item.price ?? item.unit_price ?? 0),
		}));
		const subtotal =
			editData.subtotal ??
			items.reduce(
				(sum: number, item: any) => sum + item.price * item.quantity,
				0,
			);
		const tax =
			editData.tax_amount ?? Math.round(subtotal * (taxPercentage / 100));
		const deliveryFee = Number(editData.delivery_fee || 0);
		const total = editData.total_amount ?? subtotal + tax + deliveryFee;
		const amountGiven = Number(editData.amount_given ?? total);
		const changeAmount = Number(
			editData.change_amount ?? Math.max(0, amountGiven - total),
		);
		const paymentLabels = ["Cash", "Card", "Online"];
		const paymentMethod =
			typeof editData.payment_method === "number"
				? paymentLabels[editData.payment_method] || "Cash"
				: String(editData.payment_method || "Cash");

		const rows = items
			.map(
				(item: any) => `
					<tr>
						<td style="padding: 4px 0;">${item.product_name}</td>
						<td style="text-align:center; padding: 4px 0;">${item.quantity}</td>
						<td style="text-align:right; padding: 4px 0;">${(item.price * item.quantity).toFixed(2)}</td>
					</tr>`,
			)
			.join("");

		printWindow.document.write(`
			<html>
				<head>
					<title>Receipt ${editData.id || editData.order_id}</title>
					<style>
						@page { size: 80mm auto; margin: 0; }
						body { width: 72mm; margin: 0 auto; font-family: 'Courier New', Courier, monospace; padding: 4mm 0; color: #000; font-size: 11px; line-height: 1.2; }
						.center { text-align: center; }
						.header { margin-bottom: 15px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
						.header h1 { font-size: 18px; margin: 0 0 5px 0; text-transform: uppercase; }
						.header p { margin: 2px 0; font-size: 10px; }
						table { width: 100%; border-collapse: collapse; margin: 10px 0; }
						th { border-bottom: 1px solid #000; padding: 5px 0; font-size: 10px; text-align: left; }
						.footer { margin-top: 15px; border-top: 1px dashed #000; padding-top: 10px; font-size: 10px; }
						.summary { margin-top: 10px; }
						.summary div { display: flex; justify-content: space-between; margin-bottom: 3px; }
						.total { font-size: 14px; font-weight: bold; margin-top: 5px; border-top: 1px double #000; padding-top: 5px; }
						.badge { display: block; margin: 10px auto; padding: 4px; border: 1px solid #000; font-weight: bold; font-size: 10px; }
					</style>
				</head>
				<body onload="window.print();">
					<div class="header center">
						<h1>WareSense</h1>
						<p>INVENTORY & POS SYSTEM</p>
						<p>${new Date(editData.created_at || editData.date_time || Date.now()).toLocaleString()}</p>
						<p>Receipt No: ${editData.id || editData.order_id}</p>
						<p>Cashier: ${editData.cashier_id || user?.staff_id || "SYSTEM"}</p>
						<div class="badge">REPRINT COPY</div>
					</div>
					<table>
						<thead>
							<tr>
								<th style="width: 50%;">ITEM</th>
								<th style="width: 15%; text-align: center;">QTY</th>
								<th style="width: 35%; text-align: right;">AMT</th>
							</tr>
						</thead>
						<tbody>${rows}</tbody>
					</table>
					<div class="summary">
						<div><span>Subtotal</span><span>PHP ${subtotal.toFixed(2)}</span></div>
						<div><span>Tax (${taxPercentage}%)</span><span>PHP ${tax.toFixed(2)}</span></div>
						${deliveryFee ? `<div><span>Delivery Fee</span><span>PHP ${deliveryFee.toFixed(2)}</span></div>` : ""}
						<div class="total"><span>TOTAL</span><span>PHP ${total.toFixed(2)}</span></div>
						<div><span>Payment</span><span>${paymentMethod}</span></div>
						<div><span>Amount Given</span><span>PHP ${amountGiven.toFixed(2)}</span></div>
						<div><span>Change</span><span>PHP ${changeAmount.toFixed(2)}</span></div>
					</div>
					<div class="footer center">
						<p>Thank you for shopping with us!</p>
						<p>Please keep this receipt for your records.</p>
					</div>
				</body>
			</html>
		`);
		printWindow.document.close();
		printWindow.focus();
	};

	const handleBack = () => {
		setIsExiting(true);
		setTimeout(() => navigate("/pos"), 400); // Wait for animation
	};

	return (
		<div
			className={cn(
				"fixed inset-0 z-[2000] flex flex-col bg-slate-50 overflow-hidden shadow-2xl transition-all duration-500 ease-out",
				isExiting
					? "translate-x-full opacity-0"
					: "translate-x-0 opacity-100 animate-in slide-in-from-right",
			)}
		>
			{/* Page Header */}
			<div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3 sm:py-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between shrink-0">
				<div className="flex items-center gap-3 sm:gap-4">
					<button
						onClick={handleBack}
						className="h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center rounded-xl border border-slate-100 text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all"
					>
						<FontAwesomeIcon
							icon={faArrowLeft}
							className="text-sm sm:text-base"
						/>
					</button>
					<div>
						<h1 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight">
							Sales History
						</h1>
						<p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
							Insights & Logs
						</p>
					</div>
				</div>

				<div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
					<button
						onClick={() => setActiveTab("overview")}
						className={cn(
							"flex-1 sm:px-6 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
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
							"flex-1 sm:px-6 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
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
					<div className="h-full overflow-y-auto p-4 sm:p-8 custom-scrollbar">
						<div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
							{/* Today Metrics Grid */}
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
								<div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5">
									<div className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner">
										<FontAwesomeIcon
											icon={faArrowTrendUp}
											className="text-2xl"
										/>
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
										<FontAwesomeIcon icon={faReceipt} className="text-2xl" />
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
										<FontAwesomeIcon icon={faBox} className="text-2xl" />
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
										<FontAwesomeIcon icon={faCreditCard} className="text-2xl" />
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
											<FontAwesomeIcon
												icon={faClock}
												className="text-blue-600 text-sm"
											/>{" "}
											Today's Activity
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
										<div className="overflow-x-auto custom-scrollbar">
											<table className="w-full text-left border-collapse min-w-[500px]">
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
														<th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">
															Status
														</th>
														<th className="px-6 py-4 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">
															Amount
														</th>
													</tr>
												</thead>
												<tbody className="divide-y divide-slate-50">
													{todayMetrics.transactions.map((t: any) => (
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
																#{t.id?.slice(0, 8)}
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
															<td className="px-6 py-4">
																<span
																	className={cn(
																		"px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
																		t.is_void
																			? "bg-red-50 text-red-600 border-red-100"
																			: "bg-emerald-50 text-emerald-600 border-emerald-100",
																	)}
																>
																	{t.is_void ? "Voided" : "Active"}
																</span>
															</td>
															<td className="px-6 py-4 text-right text-xs font-black text-slate-900">
																₱
																{t.total_amount.toLocaleString(undefined, {
																	minimumFractionDigits: 2,
																})}
															</td>
														</tr>
													))}
													{todayMetrics.transactions.length === 0 && (
														<tr>
															<td
																colSpan={5}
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
													{todayMetrics.totalItemsCount > 0
														? (
																(todayMetrics.voidedItemsCount /
																	todayMetrics.totalItemsCount) *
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
														width: `${todayMetrics.totalItemsCount > 0 ? (todayMetrics.voidedItemsCount / todayMetrics.totalItemsCount) * 100 : 0}%`,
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
							filteredInsertItems={(() => {
								if (!editData) return [];
								const healthRows = inventoryHealth?.data || [];

								return healthRows
									.filter((inv: any) => {
										const term = insertQuery.toLowerCase();
										const matches = term
											? inv.product_name.toLowerCase().includes(term) ||
												inv.warehouse_name.toLowerCase().includes(term) ||
												inv.product_id.toLowerCase().includes(term)
											: true;

										return matches && inv.quantity > 0;
									})
									.slice(0, 10)
									.map((inv: any) => {
										// Find price from products list
										const productInfo = products.find(
											(p: any) =>
												String(p.product_id) === String(inv.product_id),
										);
										return {
											...inv,
											price: productInfo?.price || inv.price || 0,
										};
									});
							})()}
							onInsertItem={(inventoryItem) => {
								if (!editData) return;

								const existing = editData.items.find(
									(i: any) =>
										i.inventory_id === inventoryItem.inventory_id &&
										i.product_id === inventoryItem.product_id,
								);
								if (existing) {
									setEditData({
										...editData,
										items: editData.items.map((i: any) =>
											i.inventory_id === inventoryItem.inventory_id &&
											i.product_id === inventoryItem.product_id
												? { ...i, quantity: i.quantity + 1 }
												: i,
										),
									});
								} else {
									setEditData({
										...editData,
										items: [
											...editData.items,
											{
												inventory_id: inventoryItem.inventory_id,
												product_id: inventoryItem.product_id,
												product_name: `${inventoryItem.product_name} (${inventoryItem.warehouse_name})`,
												price: inventoryItem.price || 0,
												quantity: 1,
											},
										],
									});
								}
								setShowInsertSearch(false);
								setInsertQuery("");
							}}
							onVoid={async () => {
								if (!editData) return;

								// 7-day policy check
								const txDate = new Date(
									editData.created_at || editData.date_time,
								);
								const now = new Date();
								const diffDays = Math.ceil(
									Math.abs(now.getTime() - txDate.getTime()) /
										(1000 * 60 * 60 * 24),
								);

								if (diffDays > 7) {
									toast.error(
										"Transaction exceeds 7-day refund/exchange policy.",
									);
									return;
								}

								try {
									const subtotal = editData.items.reduce(
										(sum: number, i: any) => sum + i.price * i.quantity,
										0,
									);
									const tax = Math.round(subtotal * (taxPercentage / 100));
									const total = subtotal + tax + (editData.delivery_fee || 0);
									const hasChanges = editData.original_total !== total;
									const isRefund = editData.items.length === 0;

									// 1. Close Modal first to prevent UI overlap
									const transactionId = editData.id;
									const warehouseId = editData.fulfillment_warehouse_id;
									const orderType = editData.order_type;
									const deliveryFee = editData.delivery_fee;
									const items = editData.items;

									setEditData(null);

									// 2. Execute Void (Archiving + Replenishment)
									const voidSuccess = await handleVoidReceipt(
										transactionId,
										hasChanges && !isRefund,
									);

									if (!voidSuccess) return;

									// 3. Handle replacement if necessary
									if (!isRefund && hasChanges) {
										// CREATE a new replacement order for Exchange
										const newOrderData = {
											order_type: orderType || "instore",
											fulfillment_warehouse_id: warehouseId || "1",
											cashier_id: user?.staff_id || "SYSTEM",
											subtotal,
											tax_amount: tax,
											delivery_fee: deliveryFee || 0,
											total_amount: total,
											amount_given: total,
											change_amount: 0,
											payment_method: editData.payment_method || 0,
											order_items: items.map((item: any) => ({
												inventory_id: item.inventory_id,
												product_id: item.product_id,
												quantity: item.quantity,
												unit_price: item.price,
												total_price: item.price * item.quantity,
											})),
										};

										await createTransaction(newOrderData).unwrap();
										toast.success(
											`Exchange completed for #${transactionId}. New transaction created.`,
										);
									}
								} catch (err: any) {
									console.error("Void flow failed:", err);
									toast.error(
										err.data?.message ||
											"Failed to complete transaction adjustment.",
									);
								}
							}}
							onPrint={handlePrintReceipt}
							onExport={handleExport} // Current filtered view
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

			<ExportSignerModal
				isOpen={isSignerModalOpen}
				onClose={() => setIsSignerModalOpen(false)}
				onConfirm={confirmSigner}
			/>
		</div>
	);
}
