import { useState, useMemo } from "react";
import {
	LayoutGrid,
	History,
	Users,
	ClipboardList,
	MessageSquare,
} from "lucide-react";
import { cn } from "../../../app/components/ui/utils";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { DataTable } from "../../../app/components/ui/DataTable";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import {
	useGetAllSupplierMessagesQuery,
	useGetPurchaseOrderByIdQuery,
} from "../api/supplierApi";
import SupplierTable from "../components/SupplierTable";
import POKanbanBoard from "../components/POKanbanBoard";
import SupplierDetails from "../components/SupplierDetails";
import { useSuppliersPage } from "../hooks/useSuppliersPage";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import * as B from "../../../core/styles/BaseComponents.styles";
import { toast } from "sonner";

// Decoupled Components
import SupplierOverview from "../components/SupplierOverview";
import SupplierComms from "../components/SupplierComms";
import POManifestDrawer from "../components/POManifestDrawer";
import SupplierModals from "../components/SupplierModals";

export default function ProcurementPage() {
	const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
	const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

	const {
		suppliers,
		purchaseOrders,
		selectedSupplier,
		selectedSupplierId,
		setSelectedSupplierId,
		searchQuery,
		setSearchQuery,
		allPurchaseOrders,
		selectedPerformance,
		performanceList,
		linkedProductsCount,
		isSupplierModalOpen,
		setIsSupplierModalOpen,
		supplierForm,
		setSupplierForm,
		handleSaveSupplier,
		openAddModal,
	} = useSuppliersPage();

	const [activeTab, setActiveTab] = useState("overview");
	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);

	// Real supplier messages from DB
	const { data: messages = [], isLoading: messagesLoading } =
		useGetAllSupplierMessagesQuery();

	// Real PO items from DB
	const { data: selectedPO, isLoading: poItemsLoading } =
		useGetPurchaseOrderByIdQuery(selectedPOId as string, {
			skip: !selectedPOId,
		});
	const poItems = selectedPO?.order_items ?? [];

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "suppliers",
	});

	const vendorSummary = useMemo(() => {
		const totalSpend = performanceList.reduce(
			(acc: any, p: any) => acc + (p.total_spend || 0),
			0,
		);
		const avgDelivery =
			performanceList.length > 0
				? performanceList.reduce(
						(acc: any, p: any) => acc + (p.avg_delivery_days || 0),
						0,
					) / performanceList.length
				: 0;
		const activePOs = allPurchaseOrders.filter(
			(po: any) => po.status !== "received" && po.status !== "cancelled",
		).length;

		return [
			{
				metric: "Strategic Vendor Depth",
				value: suppliers.length.toString(),
				status: "OPTIMAL",
			},
			{
				metric: "Network Reliability Index (Spend)",
				value: `₱${totalSpend.toLocaleString()}`,
				status: "SYSTEM",
			},
			{
				metric: "Pending Vouchers (Active)",
				value: activePOs.toString(),
				status: "PENDING",
			},
			{
				metric: "Supply Chain Latency (Avg Days)",
				value: `${avgDelivery.toFixed(1)}d`,
				status: "SYSTEM",
			},
		];
	}, [suppliers, allPurchaseOrders, performanceList]);

	const handleReplyToMessage = (message: any) => {
		const supplier = suppliers.find(
			(item: any) => item.supplier_id === message.supplier_id,
		);
		if (!supplier?.email) {
			toast.error("No supplier email is available for this message.");
			return;
		}
		const subject = encodeURIComponent(
			`Re: Supplier Message ${String(message.message_id).slice(0, 8)}`,
		);
		const body = encodeURIComponent(
			`\n\n--- Original message ---\n${message.message_body || ""}`,
		);
		window.location.href = `mailto:${supplier.email}?subject=${subject}&body=${body}`;
	};

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: LayoutGrid,
			content: <SupplierOverview vendorSummary={vendorSummary} />,
		},
		{
			id: "registry",
			label: "Vendor Registry",
			icon: Users,
			content: (
				<SupplierTable
					suppliers={suppliers}
					selectedId={selectedSupplierId}
					onSelect={(id: number) => {
						setSelectedSupplierId(id);
						setIsDetailDrawerOpen(true);
					}}
					onViewDetails={(s: any) => {
						setSelectedSupplierId(s.supplier_id);
						setIsDetailDrawerOpen(true);
					}}
					searchQuery={searchQuery}
					onSearchChange={setSearchQuery}
					onOnboardClick={openAddModal}
					isLoading={false}
				/>
			),
		},
		{
			id: "kanban",
			label: "Purchase Orders",
			icon: ClipboardList,
			content: (
				<POKanbanBoard
					orders={allPurchaseOrders.map((o: any) => ({
						...o,
						id: o.po_id,
						supplier_name: o.supplier?.supplier_name || "Unknown Vendor",
						total_amount: Number(o.total_amount || 0),
						date: o.created_at || new Date().toISOString(),
						item_count: (o.order_items || []).length,
					}))}
					onOrderClick={(id) => setSelectedPOId(id)}
				/>
			),
		},
		{
			id: "communications",
			label: "Supplier Comms",
			icon: MessageSquare,
			content: (
				<SupplierComms
					messages={messages}
					isLoading={messagesLoading}
					onReply={handleReplyToMessage}
				/>
			),
		},
		{
			id: "audit",
			label: "Audit Stream",
			icon: History,
			content: (
				<DataTable
					data={auditLogs || []}
					isLoading={auditLoading}
					columns={[
						{
							header: "TIMEDATE",
							accessorKey: "created_at",
							cell: ({ row }: any) => (
								<span className="text-[10px] font-bold text-slate-500 uppercase">
									{new Date(row.created_at).toLocaleString()}
								</span>
							),
						},
						{
							header: "RECORD ID",
							accessorKey: "record_id",
							cell: ({ row }: any) => (
								<span className="font-mono text-[10px] font-black text-blue-500 uppercase tracking-tight">
									#{row.record_id}
								</span>
							),
						},
						{
							header: "ACTION",
							accessorKey: "action",
							cell: ({ row }: any) => (
								<span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest">
									{row.action}
								</span>
							),
						},
						{
							header: "PERFORMED BY",
							accessorKey: "performed_by",
							cell: ({ row }: any) => (
								<span className="text-[11px] font-black text-slate-900 uppercase">
									{row.performed_by}
								</span>
							),
						},
					]}
					onRowClick={(row: any) => setSelectedAuditLog(row)}
				/>
			),
		},
	];

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
			<AuditLogDrawer
				log={selectedAuditLog}
				onClose={() => setSelectedAuditLog(null)}
			/>

			<RightDrawer
				isOpen={isDetailDrawerOpen && !!selectedSupplier}
				onClose={() => setIsDetailDrawerOpen(false)}
				title={selectedSupplier?.supplier_name || "Vendor Profile"}
				description="Strategic vendor profile and performance overview."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsDetailDrawerOpen(false)}
							className="flex-1"
						>
							Close Profile
						</B.Button>
					</div>
				}
			>
				<SupplierDetails
					supplier={selectedSupplier}
					performance={selectedPerformance}
					linkedProductsCount={linkedProductsCount}
				/>
			</RightDrawer>

			<SupplierModals
				isSupplierModalOpen={isSupplierModalOpen}
				setIsSupplierModalOpen={setIsSupplierModalOpen}
				supplierForm={supplierForm}
				setSupplierForm={setSupplierForm}
				handleSaveSupplier={handleSaveSupplier}
			/>

			<POManifestDrawer
				selectedPOId={selectedPOId}
				onClose={() => setSelectedPOId(null)}
				poItems={poItems}
				isLoading={poItemsLoading}
			/>
		</HubPageLayout>
	);
}
