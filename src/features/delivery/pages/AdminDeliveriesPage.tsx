import { useState, useEffect, useRef, useMemo } from "react";
import {
	faTruck,
	faMap,
	faLocationArrow,
	faClockRotateLeft,
	faChartLine,
	faClock,
	faMapPin,
	faCircleCheck,
	faCircleExclamation,
	faDownload,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toast } from "sonner";
import { useAppSelector } from "../../../app/store";
import { exportService } from "../../../core/services/exportService";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { useGetAllDeliveriesQuery, DeliveryTicket } from "../api/deliveryApi";
import { useGetSuppliersQuery } from "../../suppliers/api/supplierApi";
import { useGetWarehousesQuery } from "../../inventory/api/inventoryApi";
import { useGetStaffQuery } from "../../users/api/staffApi";
import { useAuth } from "../../../app/auth";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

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
	const { user } = useAuth();
	const { startExport, signerModalProps } = useExportWithSigner();
	const [activeTab, setActiveTab] = useState("overview");
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedDelivery, setSelectedDelivery] =
		useState<DeliveryTicket | null>(null);
	const { data: deliveriesRaw, isLoading: deliveriesLoading } =
		useGetAllDeliveriesQuery({ searchTerm: searchQuery });
	const { data: warehouses } = useGetWarehousesQuery();
	const { data: staffData } = useGetStaffQuery({
		pageNumber: 1,
		pageSize: 100,
	});
	const staffInformation = useMemo(() => staffData?.data || [], [staffData]);

	const myWarehouseIds = useMemo(() => {
		if (!user || user.staff_type !== "inventory_manager") return null;
		return (warehouses || [])
			.filter((w: any) => w.manager_id === user.staff_id)
			.map((w: any) => w.warehouse_id);
	}, [user, warehouses]);

	const activeDeliveries = useMemo(() => {
		const raw = deliveriesRaw || [];
		if (!myWarehouseIds || myWarehouseIds.length === 0) return raw;

		return raw.filter((d: any) => {
			// 1. Direct match on the delivery's main warehouse
			if (myWarehouseIds.includes(d.warehouse_id)) return true;

			// 2. Check if any items in the order originate from the manager's warehouses
			const items = d.order_items || d.order?.order_items || [];
			return items.some((item: any) => {
				const itemWarehouseId = String(
					item.warehouse_id || item.warehouseId || "",
				);
				return myWarehouseIds.includes(itemWarehouseId);
			});
		});
	}, [deliveriesRaw, myWarehouseIds]);

	// Dynamic Hotspot Aggregator - Refined with Purok Granularity
	const hotspots = useMemo(() => {
		const brgyCounts: Record<string, number> = {};
		const purokCounts: Record<string, number> = {};

		activeDeliveries.forEach((d: any) => {
			const loc = (d.location || "").toUpperCase();

			// Detect Barangay
			Object.keys(BARANGAY_HUBS).forEach((brgy: string) => {
				if (loc.includes(brgy)) {
					brgyCounts[brgy] = (brgyCounts[brgy] || 0) + 1;

					// Detect Purok within that Barangay
					const purokMatch = loc.match(/PUROK\s*(\d+|[A-Z]+)/);
					if (purokMatch) {
						const purokKey = `${brgy} - ${purokMatch[0]}`;
						purokCounts[purokKey] = (purokCounts[purokKey] || 0) + 1;
					}
				}
			});
		});

		const brgyResults = Object.keys(BARANGAY_HUBS)
			.map((brgy) => ({
				name: brgy,
				type: "BARANGAY",
				...BARANGAY_HUBS[brgy],
				density: brgyCounts[brgy] || 0,
			}))
			.filter((spot) => spot.density > 0);

		const purokResults = Object.keys(purokCounts).map((key) => {
			const [brgy] = key.split(" - ");
			return {
				name: key,
				type: "PUROK",
				...BARANGAY_HUBS[brgy],
				density: purokCounts[key],
			};
		});

		return [...brgyResults, ...purokResults].sort((a, b) => b.density - a.density);
	}, [activeDeliveries]);

	const drivers = useMemo(() => {
		const unique = new Set(
			activeDeliveries.map((d: any) => d.driver).filter(Boolean),
		);
		return Array.from(unique).map((driverId: any) => {
			const staff = staffInformation.find((s: any) => s.staff_id === driverId);
			const displayName = staff
				? `${staff.firstname} ${staff.lastname}`.trim() || staff.username
				: driverId || "Unassigned";

			return {
				id: driverId,
				name: displayName,
				load: activeDeliveries.filter((d: any) => d.driver === driverId).length,
			};
		});
	}, [activeDeliveries, staffInformation]);

	const mapRef = useRef<L.Map | null>(null);
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const markersLayerRef = useRef<L.LayerGroup | null>(null);

	const center = { lat: 10.1052, lng: 123.6397 };

	// Initialize Map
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

			markersLayerRef.current = L.layerGroup().addTo(map);
			mapRef.current = map;
		}

		if (activeTab !== "hotspots" && mapRef.current) {
			mapRef.current.remove();
			mapRef.current = null;
			markersLayerRef.current = null;
		}

		return () => {
			if (mapRef.current) {
				mapRef.current.remove();
				mapRef.current = null;
				markersLayerRef.current = null;
			}
		};
	}, [activeTab, center.lat, center.lng]);

	// Update Markers
	useEffect(() => {
		if (mapRef.current && markersLayerRef.current) {
			markersLayerRef.current.clearLayers();

			hotspots
				.filter((spot: any) => spot.type === "BARANGAY")
				.forEach((spot: any) => {
					L.circle([spot.lat, spot.lng], {
						color: spot.color,
						fillColor: spot.color,
						fillOpacity: 0.25,
						radius: Math.min(spot.density * 450, 1800),
						stroke: false,
					}).addTo(markersLayerRef.current!);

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
						.addTo(markersLayerRef.current!);
				});
		}
	}, [hotspots, activeTab]);

	const tabs = [
		{
			id: "overview",
			label: "Overview",
			icon: faTruck,
			content: (
				<DataTable
					data={activeDeliveries}
					isLoading={deliveriesLoading}
					searchQuery={searchQuery}
					onSearchChange={setSearchQuery}
					searchPlaceholder="Filter logistics chain..."
					rightActions={
						<B.Button
							variant="outline"
							onClick={() => {
								startExport(
									exportService.exportDeliveriesToPDF,
									activeDeliveries,
									"Active Logistics Report",
								);
							}}
							className="h-10 px-4 text-[10px] font-black uppercase tracking-widest gap-2"
						>
							<FontAwesomeIcon icon={faDownload} className="text-xs" />
							Export Logistics PDF
						</B.Button>
					}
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
							cell: ({ row }: any) => {
								const staff = staffInformation.find(
									(s: any) => s.staff_id === row.driver,
								);
								const displayName = staff
									? `${staff.firstname} ${staff.lastname}`.trim() ||
										staff.username
									: row.driver || "Unassigned";

								return (
									<span className="text-[10px] font-bold uppercase text-mutedForeground">
										{displayName}
									</span>
								);
							},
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
			),
		},
		{
			id: "hotspots",
			label: "Hotspots",
			icon: faMap,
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

						{/* Premium Map Legend Overlay */}
						<div className="absolute top-4 right-4 z-[1000] hidden flex-col gap-3 rounded-2xl border border-border bg-background/90 p-4 shadow-2xl backdrop-blur-xl transition-all duration-500 hover:bg-background sm:flex sm:top-10 sm:right-10 w-[180px]">
							<div className="flex items-center gap-2 border-b border-border pb-2 mb-1">
								<FontAwesomeIcon icon={faMap} className="text-[10px] text-primary" />
								<span className="text-[10px] font-black uppercase tracking-widest text-foreground">
									Map Legend
								</span>
							</div>
							<div className="space-y-3">
								<div className="flex items-center gap-3">
									<div className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500/10">
										<div className="h-2 w-2 rounded-full bg-rose-500" />
									</div>
									<div>
										<p className="text-[9px] font-black uppercase text-foreground leading-none">
											Barangay Hub
										</p>
										<p className="text-[8px] font-bold text-mutedForeground uppercase mt-1">
											Regional Centers
										</p>
									</div>
								</div>
								<div className="flex items-center gap-3">
									<div className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/10">
										<div className="h-2 w-2 rounded-full bg-amber-500" />
									</div>
									<div>
										<p className="text-[9px] font-black uppercase text-foreground leading-none">
											Purok Cluster
										</p>
										<p className="text-[8px] font-bold text-mutedForeground uppercase mt-1">
											Sub-area Density
										</p>
									</div>
								</div>
								<div className="pt-2 border-t border-border">
									<p className="text-[8px] font-black uppercase text-mutedForeground mb-2">
										Density Intensity
									</p>
									<div className="h-1.5 w-full rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-rose-700" />
									<div className="flex justify-between mt-1 text-[7px] font-black uppercase text-mutedForeground">
										<span>Active</span>
										<span>Critical</span>
									</div>
								</div>
							</div>
						</div>

						{/* Overlay Info Card */}
						<div className="absolute bottom-4 left-4 z-[1000] w-[260px] space-y-4 rounded-2xl border border-border bg-background/90 p-5 shadow-2xl backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-700 sm:bottom-10 sm:left-10 sm:p-6">
							<div className="flex items-center gap-2 text-rose-400">
								<FontAwesomeIcon icon={faChartLine} className="text-xs" />
								<span className="text-[10px] font-black uppercase tracking-widest text-foreground">
									Density Intelligence
								</span>
							</div>

							{hotspots.length > 0 ? (
								<div className="space-y-4">
									<div>
										<p className="text-[9px] font-black uppercase tracking-widest text-mutedForeground mb-2">
											Primary Hub
										</p>
										<p className="text-[11px] font-black uppercase leading-tight text-foreground">
											{hotspots[0].name}
										</p>
										<div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
											<div
												className="h-full bg-rose-500"
												style={{
													width: `${Math.min(hotspots[0].density * 20, 100)}%`,
												}}
											/>
										</div>
									</div>

									<div className="border-t border-border pt-3">
										<p className="text-[9px] font-black uppercase tracking-widest text-mutedForeground mb-3">
											Top Zones (Brgy & Purok)
										</p>
										<div className="max-h-[120px] overflow-auto pr-2 space-y-2 custom-scrollbar">
											{hotspots.slice(0, 5).map((spot, idx) => (
												<div key={idx} className="flex items-center justify-between">
													<div className="flex items-center gap-2 min-w-0">
														<div
															className={cn(
																"h-1.5 w-1.5 shrink-0 rounded-full",
																spot.type === "BARANGAY" ? "bg-rose-500" : "bg-amber-500"
															)}
														/>
														<span className="truncate text-[10px] font-black uppercase text-foreground/80">
															{spot.name}
														</span>
													</div>
													<span className="text-[10px] font-black text-primary ml-2">
														{spot.density}
													</span>
												</div>
											))}
										</div>
									</div>
								</div>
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
			id: "drivers",
			label: "Drivers",
			icon: faLocationArrow,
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
									<FontAwesomeIcon icon={faMapPin} className="text-lg" />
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
			<RightDrawer
				isOpen={!!selectedDelivery}
				onClose={() => setSelectedDelivery(null)}
				title="Delivery Intelligence"
				description={`Unit Trace: #${selectedDelivery?.delivery_info_id}`}
			>
				{selectedDelivery && (
					<DeliveryDetailView
						delivery={selectedDelivery}
						staffInformation={staffInformation}
					/>
				)}
			</RightDrawer>
			<ExportSignerModal {...signerModalProps} />
		</>
	);
}

const DeliveryDetailView = ({
	delivery,
	staffInformation,
}: {
	delivery: DeliveryTicket;
	staffInformation: any[];
}) => {
	const driverName = useMemo(() => {
		const staff = staffInformation.find(
			(s: any) => s.staff_id === delivery.driver,
		);
		if (!staff) return delivery.driver || "Unassigned";
		return `${staff.firstname} ${staff.lastname}`.trim() || staff.username;
	}, [delivery.driver, staffInformation]);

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
				<div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
					<div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
						<FontAwesomeIcon icon={faTruck} className="text-[10px]" />
					</div>
					<div>
						<p className="text-[9px] font-black uppercase tracking-widest text-mutedForeground">
							Assigned Personnel
						</p>
						<p className="text-[11px] font-black uppercase text-foreground">
							{driverName}
						</p>
					</div>
				</div>
			</div>

			{/* Logistics Metadata */}
			<div className="grid grid-cols-2 gap-3">
				<div className="rounded-2xl border border-border bg-slate-50/50 p-4">
					<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-2">
						Drop Location
					</span>
					<a
						href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(delivery.location || "")}`}
						target="_blank"
						rel="noopener noreferrer"
						className="text-[11px] font-black uppercase text-blue-600 hover:underline block truncate"
					>
						{delivery.location || "N/A"}
					</a>
				</div>
				<div className="rounded-2xl border border-border bg-slate-50/50 p-4">
					<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-2">
						Contact Lead
					</span>
					<p className="text-[11px] font-black uppercase text-foreground">
						{delivery.phone || "N/A"}
					</p>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-3">
				<div className="rounded-2xl border border-border bg-slate-50/50 p-4">
					<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-2">
						Total Weight
					</span>
					<p className="text-[11px] font-black uppercase text-foreground">
						{delivery.total_weight_kg
							? `${delivery.total_weight_kg} KG`
							: "N/A"}
					</p>
				</div>
				<div className="rounded-2xl border border-border bg-slate-50/50 p-4">
					<span className="text-[9px] font-black uppercase tracking-widest text-mutedForeground block mb-2">
						Logistics Fee
					</span>
					<p className="text-[11px] font-black uppercase text-primary">
						₱{Number(delivery.delivery_fee || 0).toLocaleString()}
					</p>
				</div>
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
								<FontAwesomeIcon
									icon={faCircleCheck}
									className="mx-auto h-8 w-8 text-emerald-500/40 mb-3"
								/>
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
					<FontAwesomeIcon icon={faCircleExclamation} className="text-xs" />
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
