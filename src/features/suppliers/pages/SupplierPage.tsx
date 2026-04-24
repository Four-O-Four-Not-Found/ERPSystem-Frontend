import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router";
import { LayoutGrid, History, Users, ClipboardList } from "lucide-react";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import AuditLogDrawer from "../../audit/components/AuditLogDrawer";
import { DataTable } from "../../../app/components/ui/DataTable";
import { useGetAuditLogsQuery, AuditLog } from "../../audit/api/auditApi";
import {
	useGetPurchaseOrderByIdQuery,
	useUpdatePurchaseOrderStatusMutation,
} from "../api/supplierApi";
import SupplierTable from "../components/SupplierTable";
import SupplierOverview from "../components/SupplierOverview";
import { POTable } from "../components/POTable";
import POManifestDrawer from "../components/POManifestDrawer";
import SupplierModals from "../components/SupplierModals";
import SupplierDetails from "../components/SupplierDetails";
import { useSuppliersPage } from "../hooks/useSuppliersPage";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import * as B from "../../../core/styles/BaseComponents.styles";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import { Truck, ShoppingCart, Package, Download } from "lucide-react";

export default function ProcurementPage() {
	const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
	const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
	const [poSearchQuery, setPoSearchQuery] = useState("");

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
		openEditModal,
		suppliersList,
	} = useSuppliersPage();

	const [searchParams] = useSearchParams();
	const [activeTab, setActiveTab] = useState(
		() => searchParams.get("tab") || "overview",
	);
	useEffect(() => {
		const requestedTab = searchParams.get("tab");
		if (requestedTab) {
			setActiveTab(requestedTab);
		}
	}, [searchParams]);

	const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLog | null>(
		null,
	);

	const [updatePOStatus, { isLoading: isUpdatingPO }] =
		useUpdatePurchaseOrderStatusMutation();

	const handleMarkAsReceived = async (id: string, quantity: number) => {
		try {
			await updatePOStatus({
				id,
				status: "received",
				actualQuantityReceived: quantity,
			}).unwrap();
			toast.success(
				`Purchase Order ${id} marked as received. Inventory replenished.`,
			);
			setSelectedPOId(null);
		} catch (err: any) {
			toast.error(
				err?.data?.message || "Failed to update purchase order status",
			);
		}
	};

	// Real PO items from DB
	const { data: selectedPO, isLoading: poItemsLoading } =
		useGetPurchaseOrderByIdQuery(selectedPOId as string, {
			skip: !selectedPOId,
		});
	const poItems = selectedPO?.order_items ?? [];

	const { data: auditLogs, isLoading: auditLoading } = useGetAuditLogsQuery({
		tableName: "suppliers",
	});

	const procurementData = useMemo(() => {
		return allPurchaseOrders.map((o: any) => {
			const sid = o.supplier_id || o.supplierId || o.SupplierId;
			const supplier = suppliersList.find(
				(s: any) => String(s.supplier_id) === String(sid),
			);
			return {
				...o,
				id: o.po_id,
				supplier_name:
					supplier?.supplier_name ||
					o.supplier?.supplier_name ||
					o.supplier_name ||
					"Unknown Vendor",
				total_amount: Number(o.total_amount || 0),
				actual_quantity_received: o.actual_quantity_received,
				restock_request_id: o.restock_request_id,
				inventory_id: o.inventory_id,
				warehouse_id: o.warehouse_id,
				status_int: o.status_int,
				date: o.created_at || new Date().toISOString(),
				item_count: (o.order_items || []).length,
			};
		});
	}, [allPurchaseOrders, suppliersList]);

	const vendorSummary = useMemo(() => {
		const totalSpend = allPurchaseOrders.reduce(
			(acc: any, po: any) => acc + Number(po.total_amount || 0),
			0,
		);
		const avgDelivery = 0;
		const activePOs = allPurchaseOrders.filter(
			(po: any) => po.status !== "received",
		).length;

		return [
			{
				metric: "Total Suppliers",
				value: suppliers.length.toString(),
				status: "ACTIVE",
			},
			{
				metric: "Purchase Order Spend",
				value: `₱${totalSpend.toLocaleString()}`,
				status: "TOTAL",
			},
			{
				metric: "Open Purchase Orders",
				value: activePOs.toString(),
				status: "OPEN",
			},
			{
				metric: "Average Delivery Days",
				value: `${avgDelivery.toFixed(1)}d`,
				status: "AVERAGE",
			},
		];
	}, [suppliers, allPurchaseOrders]);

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
				<div className="h-full space-y-4">
					<SupplierTable
						suppliers={suppliers}
						selectedId={selectedSupplierId}
						onSelect={(id: string) => {
							setSelectedSupplierId(id);
							setIsDetailDrawerOpen(true);
						}}
						onViewDetails={(s: any) => {
							setSelectedSupplierId(String(s.supplier_id));
							setIsDetailDrawerOpen(true);
						}}
						searchQuery={searchQuery}
						onSearchChange={setSearchQuery}
						onOnboardClick={openAddModal}
						isLoading={false}
					/>
				</div>
			),
		},
		{
			id: "procurement",
			label: "Purchase Orders",
			icon: ClipboardList,
			content: (
				<div className="h-full space-y-4">
					<POTable
						orders={procurementData}
						onOrderClick={(id) => setSelectedPOId(id)}
						searchQuery={poSearchQuery}
						onSearchChange={setPoSearchQuery}
						isLoading={false}
					/>
				</div>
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
							header: "PERFORMED_BY",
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
							variant="primary"
							onClick={() => {
								if (selectedSupplier) {
									openEditModal(selectedSupplier);
									setIsDetailDrawerOpen(false);
								}
							}}
							className="flex-1 text-[11px] font-black uppercase tracking-widest"
						>
							Edit Vendor Profile
						</B.Button>
						<B.Button
							variant="secondary"
							onClick={() => setIsDetailDrawerOpen(false)}
							className="flex-1 text-[11px] font-black uppercase tracking-widest"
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
				purchaseOrder={selectedPO ?? null}
				status={selectedPO?.status || ""}
				onClose={() => setSelectedPOId(null)}
				poItems={poItems}
				isLoading={poItemsLoading}
				onMarkAsReceived={handleMarkAsReceived}
				isUpdating={isUpdatingPO}
			/>
		</HubPageLayout>
	);
}
