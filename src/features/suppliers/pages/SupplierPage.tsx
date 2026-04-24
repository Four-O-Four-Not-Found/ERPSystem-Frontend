import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router";
import { LayoutGrid, History, Users, ClipboardList } from "lucide-react";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { AuditLog } from "../../audit/api/auditApi";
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
		performanceList,
		selectedPerformance,
		linkedProductsCount,
		linkedProductNames,
		restockRequests,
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

	const procurementData = useMemo(() => {
		return allPurchaseOrders || [];
	}, [allPurchaseOrders]);

	const vendorSummary = useMemo(() => {
		const totalSpend = allPurchaseOrders.reduce(
			(acc: any, po: any) => acc + Number(po.total_amount || 0),
			0,
		);

		// 1. Avg Delivery Days for ALL suppliers
		const receivedPOs = allPurchaseOrders.filter(
			(po: any) => po.status === "received",
		);
		const receivedRestocks = (restockRequests || []).filter(
			(r: any) => r.received_date,
		);

		const combinedReceived = [
			...receivedPOs.map((po) => ({
				start: po.created_at,
				end: po.received_date || po.received_at || po.updated_at,
			})),
			...receivedRestocks.map((r) => ({
				start: r.created_at,
				end: r.received_date,
			})),
		];

		let totalDays = 0;
		combinedReceived.forEach((item) => {
			const start = new Date(item.start);
			const end = new Date(item.end as string);
			totalDays += Math.max(
				0,
				Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)),
			);
		});

		const avgDelivery =
			combinedReceived.length > 0 ? totalDays / combinedReceived.length : 0;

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
			label: "Vendors",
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
			id: "kanban",
			label: "Orders",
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
	];

	return (
		<HubPageLayout tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab}>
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
							Update
						</B.Button>
						<B.Button
							variant="secondary"
							onClick={() => setIsDetailDrawerOpen(false)}
							className="flex-1 text-[11px] font-black uppercase tracking-widest"
						>
							Close
						</B.Button>
					</div>
				}
			>
				<SupplierDetails
					supplier={selectedSupplier}
					performance={selectedPerformance}
					linkedProducts={linkedProductNames}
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
