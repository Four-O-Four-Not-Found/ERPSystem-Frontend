import { useState, useEffect, useRef, useMemo } from "react";
import {
	Truck,
	Map as MapIcon,
	Navigation,
	History,
	Activity,
	Clock,
	MapPin,
	CheckCircle2,
	AlertCircle,
	Download,
} from "lucide-react";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { useGetAllDeliveriesQuery, DeliveryTicket } from "../api/deliveryApi";
import {
	useGetPurchaseOrdersQuery,
	useGetSuppliersQuery,
} from "../../suppliers/api/supplierApi";
import { POTable } from "../../suppliers/components/POTable";
import { ClipboardList } from "lucide-react";
import POManifestDrawer from "../../suppliers/components/POManifestDrawer";
import {
	useGetPurchaseOrderByIdQuery,
	useUpdatePurchaseOrderStatusMutation,
} from "../../suppliers/api/supplierApi";

// Real-time Hotspot Configuration - Carcar City Focus
const BARANGAY_HUBS: Record<
	string,
	{ lat: number; lng: number; color: string }
> = {
	BOLINAWAN: { lat: 10.0885, lng: 123.6331, color: "#f97316" },
	BUENAVISTA: { lat: 10.1652, lng: 123.5855, color: "#f59e0b" },
	CALIDNGAN: { lat: 10.1725, lng: 123.6286, color: "#ef4444" },
	"CAN-ASUJAN": { lat: 10.128, lng: 123.664, color: "#3b82f6" },
	GUADALUPE: { lat: 10.1093, lng: 123.6076, color: "#10b981" },
	LIBURON: { lat: 10.1221, lng: 123.6339, color: "#8b5cf6" },
	NAPO: { lat: 10.1378, lng: 123.6267, color: "#ec4899" },
	OCANA: { lat: 10.1171, lng: 123.6548, color: "#06b6d4" },
	PERRELOS: { lat: 10.1215, lng: 123.6455, color: "#6366f1" },
	"POBLACION I": { lat: 10.1052, lng: 123.6397, color: "#14b8a6" },
	"POBLACION II": { lat: 10.1, lng: 123.637, color: "#f43f5e" },
	"POBLACION III": { lat: 10.0963, lng: 123.6433, color: "#ea580c" },
	TUYOM: { lat: 10.0766, lng: 123.6417, color: "#fbbf24" },
	VALENCIA: { lat: 10.1459, lng: 123.6192, color: "#2dd4bf" },
	VALLADOLID: { lat: 10.091, lng: 123.6496, color: "#a855f7" },
};

export default function AdminDeliveriesPage() {
	const [activeTab, setActiveTab] = useState("fulfillment");
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedDelivery, setSelectedDelivery] =
		useState<DeliveryTicket | null>(null);
	const { data: deliveriesRaw, isLoading: deliveriesLoading } =
		useGetAllDeliveriesQuery();
	const { data: allPOsResponse, isLoading: posLoading } =
		useGetPurchaseOrdersQuery({ pageNumber: 1, pageSize: 200 });
	const { data: suppliersData } = useGetSuppliersQuery({
		pageNumber: 1,
		pageSize: 100,
	});

	const [poSearchQuery, setPoSearchQuery] = useState("");
	const [selectedPOId, setSelectedPOId] = useState<string | null>(null);

	const { data: selectedPO, isLoading: poLoading } =
		useGetPurchaseOrderByIdQuery(selectedPOId!, { skip: !selectedPOId });

	const [updatePOStatus, { isLoading: isUpdating }] =
		useUpdatePurchaseOrderStatusMutation();

	const handleMarkAsReceived = async (id: string, quantity: number) => {
		try {
			await updatePOStatus({
				id,
				status: "received",
				actualQuantityReceived: quantity,
			}).unwrap();
			toast.success("Purchase order marked as received and inventory updated.");
		} catch (err: any) {
			toast.error(err.data?.message || "Failed to update purchase order");
		}
	};

	const procurementData = useMemo(() => {
		return allPOsResponse?.data || [];
	}, [allPOsResponse]);

	const mapRef = useRef<L.Map | null>(null);
	const mapContainerRef = useRef<HTMLDivElement>(null);

	const activeDeliveries = useMemo(() => {
		const raw = deliveriesRaw || [];
		if (!searchQuery) return raw;
		return raw.filter(
			(d: any) =>
				d.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
				d.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
				d.delivery_info_id.toString().includes(searchQuery),
		);
	}, [deliveriesRaw, searchQuery]);

	// Dynamic Hotspot Aggregator - Refined
	const hotspots = useMemo(() => {
		const counts: Record<string, number> = {};
		activeDeliveries.forEach((d: any) => {
			const loc = (d.location || "").toUpperCase();
			Object.keys(BARANGAY_HUBS).forEach((brgy: string) => {
				if (loc.includes(brgy)) {
					counts[brgy] = (counts[brgy] || 0) + 1;
				}
			});
		});

		return Object.keys(BARANGAY_HUBS)
			.map((brgy) => ({
				name: brgy,
				...BARANGAY_HUBS[brgy],
				density: counts[brgy] || 0,
			}))
			.filter((spot) => spot.density > 0)
			.sort((a, b) => b.density - a.density);
	}, [activeDeliveries]);

	const drivers = useMemo(() => {
		const unique = new Set(
			activeDeliveries.map((d: any) => d.driver).filter(Boolean),
		);
		return Array.from(unique).map((name: any) => ({
			name,
			load: activeDeliveries.filter((d: any) => d.driver === name).length,
		}));
	}, [activeDeliveries]);

	const center = { lat: 10.1052, lng: 123.6397 };

	useEffect(() => {
		if (
			activeTab === "hotspots" &&
			mapContainerRef.current &&
			!mapRef.current
		) {
			const map = L.map(mapContainerRef.current, {
				zoomControl: false,
				attributionControl: false,
			}).setView([center.lat, center.lng], 13);

			L.tileLayer(
				"https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
				{ maxZoom: 19 },
			).addTo(map);

			hotspots.forEach((spot: any) => {
				L.circle([spot.lat, spot.lng], {
					color: spot.color,
					fillColor: spot.color,
					fillOpacity: 0.25,
					radius: Math.min(spot.density * 450, 1800),
					stroke: false,
				}).addTo(map);

				const minRadius = 6;
				const maxRadius = 25;
				const calculatedRadius = Math.max(
					minRadius,
					Math.min(spot.density * 5, maxRadius),
				);

				L.circleMarker([spot.lat, spot.lng], {
					radius: calculatedRadius,
					fillColor: spot.color,
					color: "#fff",
					weight: 2,
					opacity: 1,
					fillOpacity: 1,
				})
					.bindTooltip(
						`<div class="p-2 font-black uppercase text-[9px] tracking-widest">${spot.name}: ${spot.density} Deliveries</div>`,
						{ direction: "top", className: "premium-map-tooltip" },
					)
					.addTo(map);
			});

			mapRef.current = map;
		}

		if (activeTab !== "hotspots" && mapRef.current) {
			mapRef.current.remove();
			mapRef.current = null;
		}

		return () => {
			if (mapRef.current) {
				mapRef.current.remove();
				mapRef.current = null;
			}
		};
	}, [activeTab, hotspots, center.lat, center.lng]);

	const tabs = [
		{
			id: "procurement",
			label: "Purchase Orders",
			icon: ClipboardList,
			content: (
				<div className="h-full bg-background/5 space-y-4">
					<POTable
						orders={procurementData}
						onOrderClick={setSelectedPOId}
						searchQuery={poSearchQuery}
						onSearchChange={setPoSearchQuery}
						isLoading={posLoading}
					/>
				</div>
			),
		},
		{
			id: "fulfillment",
			label: "Fulfillment Desk",
			icon: Truck,
			content: (
				<div className="h-full bg-background/5 space-y-4">
					<div className="flex justify-end px-6 pt-4">
						<B.Button
							variant="outline"
							onClick={() => {
								exportService.exportDeliveriesToPDF(
									activeDeliveries,
									"Active Fulfillment Report",
								);
								toast.success("Logistics report exported");
							}}
							className="h-10 px-4 text-[10px] font-black uppercase tracking-widest gap-2"
						>
							<Download size={14} />
							Export Logistics PDF
						</B.Button>
					</div>
					<DataTable
						data={activeDeliveries}
						isLoading={deliveriesLoading}
						searchQuery={searchQuery}
						onSearchChange={setSearchQuery}
						searchPlaceholder="Filter fulfillment desk..."
						columns={[
							{
								header: "Delivery ID",
								accessorKey: "delivery_info_id",
								sortable: true,
								cell: ({ row }: any) => (
									<span className="text-[10px] font-black text-mutedForeground">
										#{row.delivery_info_id}
									</span>
								),
							},
							{
								header: "Order ID",
								accessorKey: "recipient",
								sortable: true,
								cell: ({ row }: any) => (
									<span className="text-[11px] font-bold text-foreground">
										{row.recipient}
									</span>
								),
							},
							{
								header: "Drop-off Location",
								accessorKey: "location",
								sortable: true,
								cell: ({ row }: any) => (
									<span className="text-[10px] font-bold uppercase text-mutedForeground">
										{row.location}
									</span>
								),
							},
							{
								header: "Assigned Driver",
								accessorKey: "driver",
								sortable: true,
								cell: ({ row }: any) => (
									<span className="text-[10px] font-bold uppercase text-mutedForeground">
										{row.driver || "Unassigned"}
									</span>
								),
							},
							{
								header: "Status",
								accessorKey: "delivery_status",
								sortable: true,
								cell: ({ row }: any) => (
									<span
										className={cn(
											"rounded border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest",
											row.delivery_status === "in_transit"
												? "border-primary/20 bg-primary/10 text-primary"
												: row.delivery_status === "pending"
													? "border-amber-500/20 bg-amber-500/10 text-amber-600"
													: row.delivery_status === "delivered"
														? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
														: "border-border bg-muted text-mutedForeground",
										)}
									>
										{row.delivery_status}
									</span>
								),
							},
						]}
						onRowClick={(row) => setSelectedDelivery(row)}
						className="border-none shadow-none"
					/>
				</div>
			),
		},
		{
			id: "hotspots",
			label: "Logistics Hotspots",
			icon: MapIcon,
			content: (
				<div className="flex h-full flex-col space-y-8 bg-background/5 p-4 sm:p-8">
					<div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
						<div>
							<h3 className="text-xs font-black uppercase tracking-tight text-foreground">
								Geo-Spatial Delivery Density
							</h3>
							<p className="mt-1 text-[10px] font-bold uppercase text-mutedForeground">
								Real-time heat visualization of fulfillment concentration
							</p>
						</div>
						<div className="flex flex-wrap items-center gap-4">
							<div className="flex items-center gap-2">
								<div className="h-2 w-2 rounded-full bg-rose-500" />
								<span className="text-[9px] font-black uppercase text-mutedForeground">
									Critical Mass
								</span>
							</div>
							<div className="flex items-center gap-2">
								<div className="h-2 w-2 rounded-full bg-amber-500" />
								<span className="text-[9px] font-black uppercase text-mutedForeground">
									Active Flow
								</span>
							</div>
						</div>
					</div>

					<div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-3xl border border-border bg-card shadow-[0_18px_45px_rgba(15,23,42,0.12)]">
						<div
							ref={mapContainerRef}
							className="absolute inset-0 z-0 bg-muted/30"
						/>

						{/* Overlay Info Card */}
						<div className="absolute bottom-4 left-4 z-[1000] max-w-[220px] space-y-3 rounded-2xl border border-border bg-background/90 p-5 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-700 sm:bottom-10 sm:left-10 sm:p-6">
							<div className="flex items-center gap-2 text-rose-400">
								<Activity size={14} />
								<span className="text-[10px] font-black uppercase tracking-widest text-foreground">
									Hotspot Intelligence
								</span>
							</div>
							{hotspots.length > 0 ? (
								<>
									<p className="text-[11px] font-black uppercase leading-tight text-foreground">
										{hotspots[0].name} Hub at Peak Volume
									</p>
									<div className="h-1 w-full overflow-hidden rounded-full bg-muted">
										<div
											className="h-full bg-rose-500"
											style={{
												width: `${Math.min(hotspots[0].density * 20, 100)}%`,
											}}
										/>
									</div>
								</>
							) : (
								<p className="text-[11px] font-black uppercase leading-tight text-foreground">
									No Active Hotspots Detected
								</p>
							)}
						</div>
					</div>
				</div>
			),
		},
		{
			id: "fleet",
			label: "Fleet Oversight",
			icon: Navigation,
			content: (
				<div className="grid h-full auto-rows-max grid-cols-1 gap-4 overflow-auto p-4 custom-scrollbar md:grid-cols-2 md:gap-6 md:p-8 lg:grid-cols-3">
					{/* Driver Oversight Cards */}
					{drivers.map((driver: any, idx: number) => (
						<div
							key={idx}
							className="rounded-2xl border border-border bg-card p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1"
						>
							<div className="flex items-center justify-between mb-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
									<MapPin size={20} />
								</div>
								<span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-600">
									Deployment Active
								</span>
							</div>
							<h4 className="truncate text-xs font-black uppercase text-foreground">
								{driver.name || "Assigned Driver"}
							</h4>
							<div className="mt-4 space-y-2">
								<div className="flex items-center justify-between text-[10px]">
									<span className="font-bold uppercase text-mutedForeground">
										Load Allocation
									</span>
									<span className="font-black tracking-widest text-foreground">
										{driver.load} ACTIVE UNITS
									</span>
								</div>
								<div className="h-1 w-full overflow-hidden rounded-full bg-muted">
									<div
										className="h-full bg-primary"
										style={{ width: `${Math.min(driver.load * 20, 100)}%` }}
									/>
								</div>
							</div>
						</div>
					))}
					{drivers.length === 0 && (
						<div className="col-span-full py-12 text-center">
							<p className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
								No Active Personnel Found in Logistics Pipeline
							</p>
						</div>
					)}
				</div>
			),
		},
	];

	return (
		<>
			<HubPageLayout
				tabs={tabs}
				activeTab={activeTab}
				onTabChange={setActiveTab}
			/>
			{/* PO Manifest Drawer */}
			<POManifestDrawer
				selectedPOId={selectedPOId}
				purchaseOrder={selectedPO}
				status={selectedPO?.status || "pending"}
				onClose={() => setSelectedPOId(null)}
				poItems={selectedPO?.order_items || []}
				isLoading={poLoading}
				onMarkAsReceived={handleMarkAsReceived}
				isUpdating={isUpdating}
			/>

			<RightDrawer
				isOpen={!!selectedDelivery}
				onClose={() => setSelectedDelivery(null)}
				title="Delivery Intelligence"
				description={`Unit Trace: #${selectedDelivery?.delivery_info_id}`}
			>
				{selectedDelivery && <DeliveryDetailView delivery={selectedDelivery} />}
			</RightDrawer>
		</>
	);
}

const DeliveryDetailView = ({ delivery }: { delivery: DeliveryTicket }) => {
	return (
		<div className="space-y-8">
			{/* Status Header */}
			<div className="rounded-2xl border border-border bg-muted/20 p-6">
				<div className="flex items-center justify-between mb-4">
					<span className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
						Transaction Lifecycle
					</span>
					<span
						className={cn(
							"rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-widest",
							delivery.delivery_status === "delivered"
								? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
								: "border-primary/20 bg-primary/10 text-primary",
						)}
					>
						{delivery.delivery_status}
					</span>
				</div>
				<h4 className="text-sm font-black uppercase text-foreground">
					Order #{delivery.recipient}
				</h4>
				<p className="mt-2 text-[10px] font-bold uppercase text-mutedForeground">
					Scheduled for:{" "}
					{delivery.scheduled_date
						? new Date(delivery.scheduled_date).toLocaleDateString()
						: "Unscheduled"}
				</p>
			</div>

			{/* Order Items */}
			<div className="space-y-4">
				<h5 className="text-[10px] font-black uppercase tracking-widest text-primary">
					Manifest_Inventory
				</h5>
				<div className="divide-y divide-border rounded-2xl border border-border bg-card overflow-hidden">
					{delivery.order_items && delivery.order_items.length > 0 ? (
						delivery.order_items.map((item: any, idx: number) => (
							<div key={idx} className="flex items-center justify-between p-4">
								<div className="min-w-0 flex-1">
									<p className="truncate text-xs font-black uppercase text-foreground">
										{item.product_name || item.name || "Unknown Item"}
									</p>
									<p className="text-[9px] font-bold text-mutedForeground">
										SKU: {item.sku || item.product_id}
									</p>
								</div>
								<div className="ml-4 text-right">
									<p className="text-xs font-black text-foreground">
										x{item.quantity}
									</p>
									<p className="text-[9px] font-bold text-primary">
										₱{Number(item.price || 0).toLocaleString()}
									</p>
								</div>
							</div>
						))
					) : (
						<div className="p-6 text-center italic text-[10px] text-mutedForeground uppercase tracking-widest">
							No manifest data available for this unit
						</div>
					)}
				</div>
			</div>

			{/* Delivery Proof */}
			{(delivery.delivery_status === "delivered" ||
				(delivery.proofs && delivery.proofs.length > 0)) && (
				<div className="space-y-4">
					<h5 className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
						Verification_Proofs
					</h5>
					<div className="grid grid-cols-1 gap-4">
						{delivery.proofs && delivery.proofs.length > 0 ? (
							delivery.proofs.map((proof: any, idx: number) => (
								<div key={idx} className="space-y-2">
									<div className="aspect-video relative rounded-2xl border border-border bg-muted overflow-hidden">
										<img
											src={proof.photo_urls}
											alt={`Proof ${idx + 1}`}
											className="h-full w-full object-cover"
											onError={(e: any) => {
												e.target.src = "/others/no-image.png";
											}}
										/>
									</div>
									<div className="flex items-center justify-between px-2">
										<span className="text-[9px] font-black uppercase text-mutedForeground">
											Captured: {new Date(proof.created_at).toLocaleString()}
										</span>
										<span className="text-[9px] font-black uppercase text-emerald-600">
											VALIDATED
										</span>
									</div>
									{proof.notes && (
										<p className="px-2 text-[10px] font-medium text-mutedForeground italic">
											"{proof.notes}"
										</p>
									)}
								</div>
							))
						) : (
							<div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-8 text-center">
								<CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500/40 mb-3" />
								<p className="text-[10px] font-black uppercase tracking-widest text-emerald-600/60">
									Marked as Delivered
								</p>
								<p className="mt-1 text-[9px] font-bold text-mutedForeground uppercase">
									No visual proof captured for this legacy record
								</p>
							</div>
						)}
					</div>
				</div>
			)}

			<div className="rounded-2xl border border-border bg-slate-50 p-6">
				<div className="flex items-center gap-3 text-amber-500 mb-2">
					<AlertCircle size={14} />
					<span className="text-[10px] font-black uppercase tracking-widest">
						Logistics Warning
					</span>
				</div>
				<p className="text-[10px] font-medium text-mutedForeground leading-relaxed">
					Ensure all physical manifests match the digital trace before verifying
					settlement.
				</p>
			</div>
		</div>
	);
};
