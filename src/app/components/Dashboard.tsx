import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router";
import {
	faDollarSign,
	faTruck,
	faReceipt,
	faWallet,
	faBell,
	faClockRotateLeft,
	faBox,
	faUser,
	faTableCellsLarge,
	faTerminal,
	faShieldHalved,
	faArrowTrendUp,
	faBoxesStacked,
	faChevronRight,
	faCircleExclamation,
	faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import HubPageLayout from "./layout/HubPageLayout";
import AuditLogDrawer from "../../features/audit/components/AuditLogDrawer";
import {
	useGetAuditLogsQuery,
	AuditLog,
} from "../../features/audit/api/auditApi";
import {
	useGetDashboardStatsQuery,
	useGetRecentActivityQuery,
} from "../../features/dashboard/api/dashboardApi";
import { useGetAccountsPayableQuery } from "../../features/finance/api/financeApi";
import { useGetWarehousesQuery } from "../../features/inventory/api/inventoryApi";
import * as B from "../../core/styles/BaseComponents.styles";
import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import MessageDrawer from "./ui/MessageDrawer";
import { DataTable } from "./ui/DataTable";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	TooltipProvider,
} from "./ui/tooltip";
import * as S from "./Dashboard.styles";
import { useAuth } from "../auth";
import { Skeleton } from "./ui/skeleton";
import HotspotMap from "../../features/delivery/components/HotspotMap";
import { cn } from "./ui/utils";
interface MetricItem {
	metric: string;
	value: string;
	icon: any;
	change?: string;
	description: string;
	color?: string;
	href?: string;
}

const MetricCard = ({ item }: { item: MetricItem }) => {
	const Icon = item.icon;
	const navigate = useNavigate();
	const isClickable = Boolean(item.href);
	return (
		<div
			role={isClickable ? "button" : undefined}
			tabIndex={isClickable ? 0 : undefined}
			onClick={() => item.href && navigate(item.href)}
			onKeyDown={(event) => {
				if (item.href && (event.key === "Enter" || event.key === " ")) {
					event.preventDefault();
					navigate(item.href);
				}
			}}
			className={`group relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-[0_18px_44px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)] dark:border-[rgba(148,163,184,0.2)] dark:bg-[rgba(22,30,42,0.92)] dark:shadow-[0_24px_60px_rgba(3,8,18,0.35)] dark:hover:border-[rgba(120,167,255,0.28)] ${
				isClickable
					? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1e4f85]/30"
					: ""
			}`}
		>
			<div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0f2747] via-[#1e4f85] to-[#86b6e6]" />
			<div className="space-y-4 w-full">
				<div className="flex items-center justify-between gap-3">
					<div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-[#0f2747] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#eef5fc] dark:border-[rgba(120,167,255,0.22)] dark:bg-[rgba(120,167,255,0.14)] dark:text-[#d5e4ff] dark:group-hover:bg-[rgba(120,167,255,0.2)]">
						<FontAwesomeIcon icon={item.icon} className="text-base" />
					</div>
					{item.change && (
						<B.Badge
							variant={item.change.startsWith("+") ? "success" : "danger"}
						>
							{item.change}
						</B.Badge>
					)}
				</div>
				<div className="space-y-1.5">
					<div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-slate-500 dark:text-[#a6b4c8]">
						{item.metric}
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger asChild>
									<FontAwesomeIcon
										icon={faCircleInfo}
										className="cursor-help opacity-40 hover:opacity-100 transition-opacity text-[10px]"
									/>
								</TooltipTrigger>
								<TooltipContent side="top">
									<p className="w-48 text-cq-xs">{item.description}</p>
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					</div>
					<div className="truncate break-all text-[1.15rem] font-black tracking-tight text-slate-950 dark:text-[#e8eef8] sm:text-2xl md:text-[1.85rem]">
						{item.value}
					</div>
				</div>
			</div>
		</div>
	);
};

const Dashboard = () => {
	const [isMessagesOpen, setIsMessagesOpen] = useState(false);
	const [selectedActivity, setSelectedActivity] = useState<any>(null);
	const { user } = useAuth();
	const navigate = useNavigate();

	const handlePrioritySignalNavigation = (label: string) => {
		if (label === "Revenue") {
			navigate("/admin/finance?tab=sales");
			return;
		}
		if (label === "Low stock alerts") {
			navigate("/admin/inventory");
			return;
		}
		if (label === "Pending approvals") {
			navigate("/admin/inventory?tab=warehouses&subtab=request_orders");
		}
	};

	const {
		data: stats,
		isLoading: statsLoading,
		isError: statsError,
	} = useGetDashboardStatsQuery();

	const { data: activity, isLoading: activityLoading } =
		useGetRecentActivityQuery();
	const { data: warehouses } = useGetWarehousesQuery();

	const { data: payables = [], isLoading: apLoading } =
		useGetAccountsPayableQuery();

	const [activeTab, setActiveTab] = useState("overview");
	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);

	const {
		data: globalAuditLogs,
		isLoading: auditLoading,
		isError: auditError,
		error: auditErrorInfo,
	} = useGetAuditLogsQuery({});

	const financeMetrics = useMemo(
		() => [
			{
				metric: "Revenue (Today)",
				value: stats
					? `₱ ${(stats.revenue_today || 0).toLocaleString()}`
					: "₱ 0",
				icon: faDollarSign,
				description:
					"Gross value of all non-voided sales transactions recorded today.",
				href: "/admin/finance?tab=sales",
			},
			{
				metric: "Net Profit (Monthly)",
				value: stats ? `₱ ${(stats.net_profit || 0).toLocaleString()}` : "₱ 0",
				icon: faWallet,
				description:
					"Actual income remaining after subtracting all operating expenses, taxes, and costs from revenue this month.",
			},
			{
				metric: "Cash Flow Balance",
				value: stats
					? `₱ ${(stats.cash_balance || 0).toLocaleString()}`
					: "₱ 0",
				icon: faReceipt,
				description:
					"Total liquid assets across all accounts (Cash, Card, E-Wallet).",
			},
		],
		[stats],
	);

	const inventoryMetrics = useMemo(
		() => [
			{
				metric: "Inventory Valuation",
				value: stats
					? `₱ ${(stats.inventory_valuation || 0).toLocaleString()}`
					: "₱ 0",
				icon: faBoxesStacked,
				description:
					"Total cost value of all current stock in active warehouses.",
			},
			{
				metric: "Low Stock Alerts",
				value: (stats?.low_stock_items || 0).toString(),
				icon: faCircleExclamation,
				color: (stats?.low_stock_items || 0) > 0 ? "red" : undefined,
				description: "Products currently below their minimum threshold.",
				href: "/admin/inventory",
			},
			{
				metric: "Pending Restocks",
				value: (stats?.pending_restock_requests || 0).toString(),
				icon: faBell,
				description: "Restock requests awaiting administrative approval.",
				href: "/admin/inventory?tab=warehouses&subtab=request_orders",
			},
		],
		[stats],
	);

	const logisticsMetrics = useMemo(
		() => [
			{
				metric: "Daily Sales Count",
				value: (stats?.orders_today || 0).toString(),
				icon: faReceipt,
				description: "Total number of completed orders today.",
			},
			{
				metric: "Average Order Value",
				value: stats
					? `₱ ${(stats.average_order_value || 0).toLocaleString()}`
					: "₱ 0",
				icon: faDollarSign,
				description: "Average gross revenue per order today.",
			},
			{
				metric: "Active Purchase Orders",
				value: (stats?.active_purchase_orders || 0).toString(),
				icon: faClockRotateLeft,
				description: "Active POs currently in progress with suppliers.",
			},
		],
		[stats],
	);

	const operationMetrics = useMemo(
		() => [
			{
				metric: "Active Warehouses",
				value: (stats?.warehouses_count || 0).toString(),
				icon: faTableCellsLarge,
				description: "Operational warehouses currently active in the system.",
			},
			{
				metric: "Available Products",
				value: (stats?.products_count || 0).toString(),
				icon: faBox,
				description:
					"Unique products currently in stock across all managed warehouses.",
			},
		],
		[stats],
	);

	const recentTransactions = activity?.recent_transactions || [];
	const lowStockItems = activity?.low_stock_items || [];
	const groupedLowStock = useMemo(() => {
		const groups: Record<string, typeof lowStockItems> = {};
		lowStockItems.forEach((item) => {
			if (!groups[item.warehouse]) groups[item.warehouse] = [];
			groups[item.warehouse].push(item);
		});
		return groups;
	}, [lowStockItems]);
	const prioritySignals = [
		{
			label: "Revenue (Today)",
			value: stats ? `₱ ${(stats.revenue_today || 0).toLocaleString()}` : "₱ 0",
			icon: faArrowTrendUp,
		},
		{
			label: "Low stock alerts (Today)",
			value: String(stats?.low_stock_items || 0),
			icon: faBoxesStacked,
		},
		{
			label: "Pending approvals",
			value: String(stats?.pending_restock_requests || 0),
			icon: faShieldHalved,
		},
	];

	const [isMobile, setIsMobile] = useState(false);
	useEffect(() => {
		const checkMobile = () => setIsMobile(window.innerWidth < 768);
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
	}, []);

	const tabs = useMemo(
		() => [
			{
				id: "overview",
				label: "Overview",
				icon: faTableCellsLarge,
				content: (
					<div className="h-full overflow-auto custom-scrollbar bg-[linear-gradient(180deg,#f8fbff_0%,#eef4fb_100%)] p-4 dark:bg-[linear-gradient(180deg,#121923_0%,#0f131a_100%)] sm:p-6 lg:p-8">
						<div className="space-y-6 lg:space-y-8">
							<section className="relative overflow-hidden rounded-[2rem] border border-[#cfe0f4] bg-[linear-gradient(135deg,#0f2747_0%,#163760_52%,#224d80_100%)] px-5 py-6 text-white shadow-[0_28px_80px_rgba(15,39,71,0.28)] dark:border-[rgba(104,124,153,0.18)] dark:bg-[#121a25] dark:shadow-[0_24px_60px_rgba(3,8,18,0.35)] sm:px-7 sm:py-7 lg:px-8">
								<div className="pointer-events-none absolute right-[-10%] top-[-20%] h-40 w-40 rounded-full bg-white/10 blur-3xl dark:bg-white/5" />
								<div className="pointer-events-none absolute bottom-[-15%] left-[8%] h-28 w-28 rounded-full bg-[#8ec5ff]/20 blur-2xl dark:bg-[rgba(26,36,51,0.6)]" />
								<div className="relative z-10 grid gap-5">
									<div className="space-y-4">
										<div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[rgba(9,20,38,0.42)] px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-white">
											<FontAwesomeIcon
												icon={faShieldHalved}
												style={{ fontSize: "12px" }}
											/>
											Admin command summary
										</div>
										<div className="space-y-2">
											<h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-4xl">
												Operational control stays readable on every screen.
											</h2>
											<h3 className="hidden">Dashboard Command Centre</h3>
											<p className="text-sm leading-6 text-slate-200 sm:text-[15px]">
												Financial exposure, logistics pressure, and warehouse
												readiness are grouped into a single executive view for{" "}
												{user?.firstname || "admin"}.
											</p>
										</div>
									</div>
								</div>
							</section>

							{isMobile && (
								<section className="grid gap-4">
									<div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)]">
										<div className="mb-4 flex items-center justify-between">
											<h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">
												Admin phone brief
											</h3>
											<B.Badge variant="primary">Mobile first</B.Badge>
										</div>
										<div className="space-y-3">
											<div className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-[rgba(28,37,50,0.92)]">
												<div className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
													Immediate action
												</div>
												<div className="mt-1 text-sm font-bold text-slate-950">
													{(stats?.pending_restock_requests || 0) > 0
														? `${stats?.pending_restock_requests || 0} restock requests need review.`
														: "No pending approval bottlenecks right now."}
												</div>
											</div>
											<div className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-[rgba(28,37,50,0.92)]">
												<div className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
													Inventory risk
												</div>
												<div className="mt-1 text-sm font-bold text-slate-950">
													{(stats?.low_stock_items || 0) > 0
														? `${stats?.low_stock_items || 0} Low stock products require replenishment planning.`
														: "No critical low-stock pressure detected."}
												</div>
											</div>
											<div className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-[rgba(28,37,50,0.92)]">
												<div className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
													Cash snapshot
												</div>
												<div className="mt-1 text-sm font-bold text-slate-950">
													₱ {(stats?.cash_balance || 0).toLocaleString()}{" "}
													available against current expense load.
												</div>
											</div>
										</div>
									</div>

									<div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)]">
										<div className="mb-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500">
											Latest movement
										</div>
										<div className="space-y-3">
											{recentTransactions
												.slice(0, 3)
												.map((transaction, idx) => (
													<div
														key={transaction.id || `transaction-${idx}`}
														className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(28,37,50,0.92)]"
													>
														<div className="flex items-start justify-between gap-3">
															<div>
																<div className="text-sm font-bold text-slate-950">
																	{transaction.customer}
																</div>
																<div className="mt-1 text-[11px] font-medium text-slate-500">
																	{new Date(transaction.time).toLocaleString()}
																</div>
															</div>
															<div className="text-right">
																<div className="text-sm font-black text-[#0f2747] dark:text-white">
																	₱ {transaction.amount.toLocaleString()}
																</div>
																<div className="mt-1 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
																	{transaction.status}
																</div>
															</div>
														</div>
													</div>
												))}
										</div>
									</div>
								</section>
							)}

							<div className="space-y-6">
								{statsError && (
									<Alert variant="destructive" className="mb-6">
										<FontAwesomeIcon
											icon={faCircleExclamation}
											className="h-4 w-4"
										/>
										<AlertTitle>Critical Hub Failure</AlertTitle>
										<AlertDescription>
											Unable to synchronize with core financial metrics.
										</AlertDescription>
									</Alert>
								)}

								{statsLoading ? (
									<div className="space-y-6 p-4">
										<B.Grid columns={{ default: 2, md: 2, lg: 3 }} gap="1rem">
											{[1, 2, 3, 4, 5, 6].map((i) => (
												<Skeleton
													key={i}
													className="h-40 w-full rounded-[1.75rem]"
												/>
											))}
										</B.Grid>
									</div>
								) : (
									<div className="space-y-12">
										{/* Financial Performance */}
										<div className="space-y-6">
											<S.SectionHeader>
												Financial Performance{" "}
												<span className="opacity-50 lowercase font-bold">
													(Mixed)
												</span>
											</S.SectionHeader>
											<B.Grid columns={{ default: 2, md: 2, lg: 3 }} gap="1rem">
												{financeMetrics.map((item, idx) => (
													<MetricCard key={idx} item={item} />
												))}
											</B.Grid>
										</div>

										{/* Inventory Health */}
										<div className="space-y-6">
											<S.SectionHeader>
												Stock & Inventory Health{" "}
												<span className="opacity-50 lowercase font-bold">
													(Real-time)
												</span>
											</S.SectionHeader>
											<B.Grid columns={{ default: 2, md: 2, lg: 3 }} gap="1rem">
												{inventoryMetrics.map((item, idx) => (
													<MetricCard key={idx} item={item} />
												))}
											</B.Grid>
										</div>

										{/* Sales & Procurement Operations */}
										<div className="space-y-6">
											<S.SectionHeader>
												Sales & Procurement Pulse{" "}
												<span className="opacity-50 lowercase font-bold">
													(Today)
												</span>
											</S.SectionHeader>
											<B.Grid columns={{ default: 2, md: 2, lg: 3 }} gap="1rem">
												{logisticsMetrics.map((item, idx) => (
													<MetricCard key={idx} item={item} />
												))}
											</B.Grid>
										</div>

										{/* Infrastructure & Administration */}
										<div className="space-y-6">
											<S.SectionHeader>
												Infrastructure & Administration{" "}
												<span className="opacity-50 lowercase font-bold">
													(Global)
												</span>
											</S.SectionHeader>
											<B.Grid columns={{ default: 2, md: 2, lg: 3 }} gap="1rem">
												{operationMetrics.map((item, idx) => (
													<MetricCard key={idx} item={item} />
												))}
											</B.Grid>
										</div>

										{/* Logistics Intelligence Map */}
										<div className="space-y-6">
											<S.SectionHeader>
												Logistics Intelligence{" "}
												<span className="opacity-50 lowercase font-bold">
													(Geo-Spatial)
												</span>
											</S.SectionHeader>
											<HotspotMap
												hotspots={(warehouses || []).map((w: any) => ({
													name: w.warehouse_name,
													lat: w.latitude,
													lng: w.longitude,
													color: "#2563eb",
													type: "WAREHOUSE",
													radius_meters: 800,
												}))}
												height="400px"
												className="rounded-[2rem] border-slate-200 dark:border-[rgba(148,163,184,0.18)]"
											/>
										</div>

										<div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
											<div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] sm:p-6">
												<div className="mb-4 flex items-center justify-between gap-4">
													<div>
														<div className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">
															Recent transactions
														</div>
														<p className="mt-1 text-sm text-slate-600">
															Daily check of all transactions recorded today.
														</p>
													</div>
													<B.Badge variant="secondary">
														{recentTransactions.length} entries
													</B.Badge>
												</div>
												<div className="space-y-3 max-h-[500px] overflow-auto pr-2 custom-scrollbar">
													{recentTransactions.map((transaction) => (
														<div
															key={transaction.id}
															className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-4 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(28,37,50,0.92)] sm:flex-row sm:items-center sm:justify-between transition-all hover:bg-slate-100 dark:hover:bg-[rgba(28,37,50,1)]"
														>
															<div>
																<div className="text-sm font-bold text-slate-950">
																	{transaction.customer}
																</div>
																<div className="mt-1 text-[11px] font-medium text-slate-500">
																	{new Date(
																		transaction.time,
																	).toLocaleTimeString()}
																</div>
															</div>
															<div className="sm:text-right">
																<div className="text-sm font-black text-[#0f2747] dark:text-white">
																	₱ {transaction.amount.toLocaleString()}
																</div>
																<div className="mt-1 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
																	{transaction.status}
																</div>
															</div>
														</div>
													))}
													{recentTransactions.length === 0 && (
														<div className="py-12 text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
															No transactions recorded yet today.
														</div>
													)}
												</div>
											</div>

											<div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] sm:p-6">
												<div className="mb-4 flex items-center justify-between gap-4">
													<div>
														<div className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">
															Inventory pressure
														</div>
														<p className="mt-1 text-sm text-slate-600">
															Low-stock products surfaced for immediate
															replenishment.
														</p>
													</div>
													<B.Badge
														variant={
															lowStockItems.length > 0 ? "warning" : "success"
														}
													>
														{lowStockItems.length > 0 ? "Attention" : "Stable"}
													</B.Badge>
												</div>
												<div className="space-y-6 max-h-[500px] overflow-auto pr-2 custom-scrollbar">
													{Object.entries(groupedLowStock).map(
														([warehouseName, items]) => (
															<div key={warehouseName} className="space-y-3">
																<div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-[rgba(148,163,184,0.1)]">
																	<h4 className="text-[10px] font-black uppercase tracking-widest text-[#1e4f85] dark:text-[#86b6e6]">
																		{warehouseName}
																	</h4>
																	<span className="text-[10px] font-bold text-slate-400">
																		{items.length} at risk
																	</span>
																</div>
																<div className="space-y-2">
																	{items.map((item, itemIdx) => (
																		<div
																			key={`${item.product_id}-${itemIdx}`}
																			className="rounded-xl border border-slate-50 bg-slate-50/50 px-3 py-3 transition-colors hover:bg-slate-100 dark:border-[rgba(148,163,184,0.08)] dark:bg-[rgba(28,37,50,0.4)] dark:hover:bg-[rgba(28,37,50,0.6)]"
																		>
																			<div className="flex items-start justify-between gap-4">
																				<div>
																					<div className="text-[13px] font-bold text-slate-900 dark:text-[#e8eef8]">
																						{item.name}
																					</div>
																					<div className="mt-0.5 text-[10px] font-medium text-slate-400">
																						ID: {item.product_id}
																					</div>
																				</div>
																				<div className="text-right">
																					<div
																						className={cn(
																							"text-[13px] font-black",
																							item.stock <= 0
																								? "text-rose-600 animate-pulse"
																								: "text-rose-500",
																						)}
																					>
																						{item.stock <= 0
																							? "OUT OF STOCK"
																							: item.stock}
																					</div>
																					<div className="mt-0.5 text-[9px] font-black uppercase text-slate-400">
																						Threshold: {item.min}
																					</div>
																				</div>
																			</div>
																		</div>
																	))}
																</div>
															</div>
														),
													)}
													{lowStockItems.length === 0 && (
														<div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-4 text-sm font-bold text-emerald-700">
															No low-stock items are currently breaching the 15%
															threshold.
														</div>
													)}
												</div>
											</div>
										</div>
									</div>
								)}
							</div>
						</div>
					</div>
				),
			},
			{
				id: "audit",
				label: "Audit",
				icon: faTerminal,
				content: (
					<div className="h-full">
						<DataTable
							data={globalAuditLogs || []}
							isLoading={auditLoading}
							isError={auditError}
							errorMessage="The global audit stream is currently disconnected."
							columns={[
								{
									header: "TableName",
									accessorKey: "tableName",
									cell: ({ row }: any) => (
										<span className="font-black uppercase text-primary/60">
											{row.tableName}
										</span>
									),
								},
								{
									header: "Action",
									accessorKey: "action",
									cell: ({ row }: any) => (
										<B.Badge
											variant="info"
											className="font-black uppercase tracking-widest"
										>
											{row.action}
										</B.Badge>
									),
								},
								{
									header: "User",
									accessorKey: "userId",
									cell: ({ row }: any) => (
										<span className="font-mono text-[10px] font-bold text-slate-500">
											{row.username || row.userId || "system"}
										</span>
									),
								},
								{
									header: "ModifiedData",
									accessorKey: "modifiedData",
									cell: ({ row }: any) => (
										<div className="max-w-[200px] truncate text-[10px] font-medium text-slate-400 italic">
											{row.modifiedData || "No change metadata"}
										</div>
									),
								},
								{
									header: "Timestamp",
									accessorKey: "timestamp",
									cell: ({ row }: any) => (
										<span className="text-[10px] font-bold text-slate-500">
											{new Date(row.timestamp).toLocaleString()}
										</span>
									),
								},
							]}
							onRowClick={(row: any) => setSelectedAuditLog(row)}
							rowIdAccessor="log_id"
							className="border-none shadow-none"
						/>
					</div>
				),
			},
		],
		[
			isMobile,
			stats,
			statsError,
			statsLoading,
			financeMetrics,
			inventoryMetrics,
			logisticsMetrics,
			operationMetrics,
			recentTransactions,
			lowStockItems,
			globalAuditLogs,
			auditLoading,
			auditError,
			user,
		],
	);

	return (
		<S.DashboardScope>
			<HubPageLayout
				title="Dashboard"
				subtitle="Institutional Governance & Logistics Management"
				tabs={tabs}
				activeTab={activeTab}
				onTabChange={setActiveTab}
			>
				<MessageDrawer
					isOpen={isMessagesOpen}
					onClose={() => setIsMessagesOpen(false)}
				/>

				<AuditLogDrawer
					log={selectedAuditLog}
					onClose={() => setSelectedAuditLog(null)}
				/>
			</HubPageLayout>
		</S.DashboardScope>
	);
};

export default Dashboard;
