import { useState, useMemo, useEffect } from "react";
import {
	DollarSign,
	Truck,
	Receipt,
	Wallet,
	Bell,
	History,
	Box,
	User as UserIcon,
	LayoutGrid,
	Terminal,
} from "lucide-react";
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
import * as B from "../../core/styles/BaseComponents.styles";
import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import { AlertCircle } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import MessageDrawer from "./ui/MessageDrawer";
import { DataTable } from "./ui/DataTable";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	TooltipProvider,
} from "./ui/tooltip";
import { Info } from "lucide-react";
import * as S from "./Dashboard.styles";

interface MetricItem {
	metric: string;
	value: string;
	icon: any;
	change?: string;
	description: string;
	color?: string;
}

const MetricCard = ({ item }: { item: MetricItem }) => {
	const Icon = item.icon;
	return (
		<B.StatCard className="relative overflow-hidden group">
			<div className="space-y-4 w-full">
				<div className="flex items-center justify-between">
					<div className="p-2 rounded-xl border border-primary/10 bg-primary/5 text-primary transition-all duration-300 group-hover:scale-110">
						<Icon size={16} />
					</div>
					{item.change && (
						<B.Badge
							variant={item.change.startsWith("+") ? "success" : "danger"}
						>
							{item.change}
						</B.Badge>
					)}
				</div>
				<div className="space-y-1">
					<div className="flex items-center gap-1.5 label text-cq-2xs truncate font-medium opacity-70">
						{item.metric}
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger asChild>
									<Info
										size={10}
										className="cursor-help opacity-40 hover:opacity-100 transition-opacity"
									/>
								</TooltipTrigger>
								<TooltipContent side="top">
									<p className="w-48 text-cq-xs">{item.description}</p>
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					</div>
					<div className="value truncate text-cq-xl break-all font-bold">
						{item.value}
					</div>
				</div>
			</div>
		</B.StatCard>
	);
};

const Dashboard = () => {
	const [isMessagesOpen, setIsMessagesOpen] = useState(false);
	const [selectedActivity, setSelectedActivity] = useState<any>(null);

	const {
		data: stats,
		isLoading: statsLoading,
		isError: statsError,
		error: statsErrorInfo,
	} = useGetDashboardStatsQuery();

	const {
		data: activity,
		isLoading: activityLoading,
		isError: activityError,
		error: activityErrorInfo,
	} = useGetRecentActivityQuery();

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
				metric: "Operational Revenue",
				value: stats ? `₱${(stats.revenue_today || 0).toLocaleString()}` : "₱0",
				change: stats?.revenue_change,
				icon: DollarSign,
				description:
					"Gross value of all non-voided sales transactions recorded today.",
			},
			{
				metric: "Net Profit (Today)",
				value: stats
					? `₱${(stats.net_profit_today || 0).toLocaleString()}`
					: "₱0",
				change: stats?.profit_change,
				icon: Wallet,
				description:
					"Immediate fiscal gain: (Today's Sales Revenue) - (Expenses logged today).",
			},
			{
				metric: "Cash on Hand",
				value: stats ? `₱${(stats.cash_balance || 0).toLocaleString()}` : "₱0",
				icon: Receipt,
				description:
					"Total aggregated cash availability across all institutional accounts.",
			},
			{
				metric: "Aggregate Revenue",
				value: stats ? `₱${(stats.total_revenue || 0).toLocaleString()}` : "₱0",
				icon: LayoutGrid,
				description:
					"Cumulative gross revenue recorded across the entire system history.",
			},
			{
				metric: "Accounts Receivable",
				value: stats
					? `₱${(stats.accounts_receivable || 0).toLocaleString()}`
					: "₱0",
				icon: UserIcon,
				description:
					"Outstanding institutional credits and pending customer payments.",
			},
			{
				metric: "Accounts Payable",
				value: stats
					? `₱${(stats.accounts_payable || 0).toLocaleString()}`
					: "₱0",
				icon: History,
				description: "Outstanding obligations and pending supplier invoices.",
			},
		],
		[stats],
	);

	const logisticsMetrics = useMemo(
		() => [
			{
				metric: "Logistics Queue",
				value: (stats?.orders_today || 0).toString(),
				change: stats?.orders_change,
				icon: Truck,
				description:
					"Real-time count of active orders currently in the fulfillment pipeline.",
			},
			{
				metric: "Inventory Scarcity",
				value: (stats?.low_stock_items || 0).toString(),
				change: stats?.stock_change,
				icon: Box,
				color: (stats?.low_stock_items || 0) > 0 ? "red" : undefined,
				description:
					"Count of product SKUs whose inventory has fallen below the critical threshold.",
			},
			{
				metric: "Restock Requests",
				value: (stats?.pending_restock_requests || 0).toString(),
				icon: Bell,
				description:
					"Total number of pending restock requests awaiting administrative approval.",
			},
			{
				metric: "Inbound POs",
				value: (stats?.inbound_purchase_orders || 0).toString(),
				icon: History,
				description:
					"Total number of active purchase orders currently in 'Ordered' status.",
			},
		],
		[stats],
	);

	const operationMetrics = useMemo(
		() => [
			{
				metric: "Active Warehouses",
				value: (stats?.warehouses_count || 0).toString(),
				icon: LayoutGrid,
				description:
					"Total number of operational warehouses currently active in the system.",
			},
			{
				metric: "Registered Products",
				value: (stats?.products_count || 0).toString(),
				icon: Box,
				description:
					"Total number of unique products registered in the inventory registry.",
			},
			{
				metric: "Walk-in Revenue",
				value: stats
					? `₱${(stats.walk_in_revenue_today || 0).toLocaleString()}`
					: "₱0",
				icon: UserIcon,
				description:
					"Total revenue generated from walk-in retail transactions today.",
			},
			{
				metric: "Delivery Revenue",
				value: stats
					? `₱${(stats.delivery_revenue_today || 0).toLocaleString()}`
					: "₱0",
				icon: Truck,
				description:
					"Total revenue generated from delivery-based orders today.",
			},
		],
		[stats],
	);

	const recentTransactions = activity?.recent_transactions || [];

	const [isMobile, setIsMobile] = useState(false);
	useEffect(() => {
		const checkMobile = () => setIsMobile(window.innerWidth < 1024);
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
	}, []);

	const tabs = [
		{
			id: "overview",
			label: "System Overview",
			icon: LayoutGrid,
			content: (
				<div className="p-8 space-y-12 overflow-auto h-full custom-scrollbar">
					<div className="space-y-6">
						<S.SectionHeader>Global Operational Status</S.SectionHeader>

						{statsError && (
							<Alert variant="destructive" className="mb-6">
								<AlertCircle className="h-4 w-4" />
								<AlertTitle>Critical Hub Failure</AlertTitle>
								<AlertDescription>
									Unable to synchronize with core financial metrics.
								</AlertDescription>
							</Alert>
						)}

						{statsLoading ? (
							<div className="space-y-12">
								{[1, 2, 3].map((section) => (
									<div key={section} className="space-y-6">
										<Skeleton className="h-6 w-48" />
										<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
											{Array.from({ length: 4 }).map((_, i) => (
												<B.StatCard key={i}>
													<div className="space-y-4 w-full">
														<Skeleton className="h-8 w-8 rounded-xl" />
														<div className="space-y-2">
															<Skeleton className="h-3 w-2/3" />
															<Skeleton className="h-6 w-1/2" />
														</div>
													</div>
												</B.StatCard>
											))}
										</div>
									</div>
								))}
							</div>
						) : (
							<div className="space-y-12">
								{/* Finance Section */}
								<div className="space-y-6">
									<S.SectionHeader>Institutional Finance</S.SectionHeader>
									<B.Grid columns={{ default: 1, md: 2, lg: 3 }} gap="1rem">
										{financeMetrics.map((item, idx) => (
											<MetricCard key={idx} item={item} />
										))}
									</B.Grid>
								</div>

								{/* Logistics Section */}
								<div className="space-y-6">
									<S.SectionHeader>Logistics & Procurement</S.SectionHeader>
									<B.Grid columns={{ default: 1, md: 2, lg: 4 }} gap="1rem">
										{logisticsMetrics.map((item, idx) => (
											<MetricCard key={idx} item={item} />
										))}
									</B.Grid>
								</div>

								{/* Operations Section */}
								<div className="space-y-6">
									<S.SectionHeader>
										Warehouse & Transactional Oversight
									</S.SectionHeader>
									<B.Grid columns={{ default: 1, md: 2, lg: 4 }} gap="1rem">
										{operationMetrics.map((item, idx) => (
											<MetricCard key={idx} item={item} />
										))}
									</B.Grid>
								</div>
							</div>
						)}
					</div>
				</div>
			),
		},
		{
			id: "audit",
			label: "Global Audit Stream",
			icon: Terminal,
			content: (
				<div className="h-full">
					<DataTable
						data={globalAuditLogs || []}
						isLoading={auditLoading}
						isError={auditError}
						errorMessage="The global audit stream is currently disconnected."
						columns={[
							{
								header: "Timestamp",
								accessorKey: "created_at",
								cell: ({ row }: any) => (
									<span>{new Date(row.created_at).toLocaleString()}</span>
								),
							},
							{
								header: "Domain Hub",
								accessorKey: "table_name",
								cell: ({ row }: any) => (
									<span className="font-black uppercase opacity-60">
										{row.table_name}
									</span>
								),
							},
							{
								header: "System Action",
								accessorKey: "action",
								cell: ({ row }: any) => (
									<B.Badge variant="info">{row.action}</B.Badge>
								),
							},
							{ header: "Responsible Staff", accessorKey: "performed_by" },
						]}
						onRowClick={(row: any) => setSelectedAuditLog(row)}
						className="border-none shadow-none"
					/>
				</div>
			),
		},
	];

	return (
		<S.DashboardScope>
			<HubPageLayout
				title="Executive Oversight"
				subtitle="Institutional Governance & Logistics Management"
				tabs={tabs}
				activeTab={activeTab}
				onTabChange={setActiveTab}
				rightActions={
					<div className="flex items-center gap-3">
						<B.Badge
							variant="primary"
							className="gap-2 px-4 py-2 border-[#081C3D]/10 bg-[#081C3D]/5 text-[#081C3D]"
						>
							<div className="h-2 w-2 rounded-full bg-[#081C3D] animate-pulse" />
							SYSTEM LINK ACTIVE
						</B.Badge>
						<B.IconButton onClick={() => setIsMessagesOpen(true)}>
							<Bell size={18} />
						</B.IconButton>
					</div>
				}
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
