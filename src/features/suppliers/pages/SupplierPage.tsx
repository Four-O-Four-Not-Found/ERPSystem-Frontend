import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router";
import {
	faTableCellsLarge,
	faClockRotateLeft,
	faUsers,
	faClipboardList,
	faTruck,
	faShoppingCart,
	faBox,
	faDownload,
	faTruckFast,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { useAuth } from "../../../app/auth";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { AuditLog } from "../../audit/api/auditApi";
import {
	useGetPurchaseOrderByIdQuery,
	useUpdatePurchaseOrderStatusMutation,
	useGetSuppliersStatsQuery,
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
import LogisticsTracker from "../../inventory/components/LogisticsTracker";

export default function ProcurementPage() {
	const { user } = useAuth();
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

	const { data: stats, isLoading: statsLoading } = useGetSuppliersStatsQuery();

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
		if (statsLoading || !stats) {
			return [
				{ metric: "Total Suppliers", value: "...", status: "LOADING" },
				{ metric: "Monthly PO Spend", value: "...", status: "LOADING" },
				{ metric: "Open Purchase Orders", value: "...", status: "LOADING" },
				{ metric: "Average Delivery Days", value: "...", status: "LOADING" },
			];
		}

		return [
			{
				metric: "Total Suppliers",
				value: (stats?.total_suppliers ?? 0).toString(),
				status: "ACTIVE",
			},
			{
				metric: "Monthly PO Spend",
				value: `₱${(stats?.monthly_purchase_order_spend ?? 0).toLocaleString()}`,
				status: "MONTHLY",
			},
			{
				metric: "Open Purchase Orders",
				value: (stats?.open_purchase_orders ?? 0).toString().padStart(2, "0"),
				status: "OPEN",
			},
			{
				metric: "Average Delivery Days",
				value: `${(stats?.average_delivery_days ?? 0).toFixed(1)}d`,
				status: "AVERAGE",
			},
			{
				metric: "On-Time Delivery Rate",
				value: `${(stats?.on_time_delivery_rate ?? 0).toFixed(1)}%`,
				status:
					(stats?.on_time_delivery_rate ?? 0) >= 80 ? "ACTIVE" : "AVERAGE",
			},
		];
	}, [stats, statsLoading]);

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: faTableCellsLarge,
			content: <SupplierOverview vendorSummary={vendorSummary} />,
		},
		{
			id: "registry",
			label: "Vendors",
			icon: faUsers,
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
			icon: faClipboardList,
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
			id: "monitoring",
			label: "Monitoring",
			icon: faTruckFast,
			content: (
				<div className="h-full overflow-auto p-4 custom-scrollbar sm:p-8">
					<LogisticsTracker />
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
