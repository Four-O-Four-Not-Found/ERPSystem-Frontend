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
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";

import { useGetAllDeliveriesQuery } from "../api/deliveryApi";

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
	const { data: deliveriesRaw, isLoading: deliveriesLoading } =
		useGetAllDeliveriesQuery();

	const mapRef = useRef<L.Map | null>(null);
	const mapContainerRef = useRef<HTMLDivElement>(null);

	const activeDeliveries = useMemo(() => {
		const raw = deliveriesRaw || [];
		if (!searchQuery) return raw;
		return raw.filter(
			(d) =>
				d.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
				d.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
				d.delivery_info_id.toString().includes(searchQuery),
		);
	}, [deliveriesRaw, searchQuery]);

	// Dynamic Hotspot Aggregator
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

		// Ensure all barangays are represented even if they have 0 deliveries
		return Object.keys(BARANGAY_HUBS).map((brgy) => ({
			name: brgy,
			...BARANGAY_HUBS[brgy],
			density: counts[brgy] || 0,
		}));
	}, [activeDeliveries]);

	// Dynamic Fleet Oversight
	const drivers = useMemo(() => {
		const unique = new Set(
			activeDeliveries.map((d: any) => d.driver).filter(Boolean),
		);
		return Array.from(unique).map((name: any) => ({
			name,
			load: activeDeliveries.filter((d: any) => d.driver === name).length,
		}));
	}, [activeDeliveries]);

	// Carcar City, Cebu coordinates (Poblacion I Center)
	const center = { lat: 10.1052, lng: 123.6397 };

	useEffect(() => {
		if (
			activeTab === "hotspots" &&
			mapContainerRef.current &&
			!mapRef.current
		) {
			// Initialize map
			const map = L.map(mapContainerRef.current, {
				zoomControl: false,
				attributionControl: false,
			}).setView([center.lat, center.lng], 13);

			L.tileLayer(
				"https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
				{
					maxZoom: 19,
				},
			).addTo(map);

			hotspots.forEach((spot: any) => {
				// Heat Circle - Only visible if there is density
				if (spot.density > 0) {
					L.circle([spot.lat, spot.lng], {
						color: spot.color,
						fillColor: spot.color,
						fillOpacity: 0.3,
						radius: Math.min(spot.density * 500, 2000), // Scaled by real volume
						stroke: false,
					}).addTo(map);
				}

				// Core Pulse
				L.circleMarker([spot.lat, spot.lng], {
					radius: 6,
					fillColor: spot.color,
					color: "#fff",
					weight: 2,
					opacity: 1,
					fillOpacity: 1,
				})
					.bindTooltip(
						`<div class="p-2 font-black uppercase text-[9px] tracking-widest">${spot.name}: ${spot.density} Deliveries</div>`,
						{
							direction: "top",
							className: "premium-map-tooltip",
						},
					)
					.addTo(map);
			});

			mapRef.current = map;
		}

		// Cleanup when leaving tab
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
			id: "fulfillment",
			label: "Fulfillment Desk",
			icon: Truck,
			content: (
				<div className="h-full bg-background/5">
					<DataTable
						data={activeDeliveries}
						isLoading={deliveriesLoading}
						searchQuery={searchQuery}
						onSearchChange={setSearchQuery}
						searchPlaceholder="Filter fulfillment desk..."
						columns={[
							{
								header: "ID",
								accessorKey: "delivery_info_id",
								sortable: true,
								cell: ({ row }: any) => (
									<span className="font-black text-mutedForeground">
										#{row.delivery_info_id}
									</span>
								),
							},
							{
								header: "Recipient",
								accessorKey: "recipient",
								sortable: true,
								cell: ({ row }: any) => (
									<span className="font-bold text-foreground">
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
								header: "Assigned Agent",
								accessorKey: "driver",
								sortable: true,
							},
							{
								header: "Logistics Status",
								accessorKey: "delivery_status",
								sortable: true,
								cell: ({ row }: any) => (
									<span
										className={cn(
											"rounded border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest",
											row.delivery_status === "in_transit"
												? "border-primary/20 bg-primary/10 text-primary"
												: row.delivery_status === "pending"
													? "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-300"
													: row.delivery_status === "delivered"
														? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
														: "border-border bg-muted text-mutedForeground",
										)}
									>
										{row.delivery_status}
									</span>
								),
							},
							{
								header: "Priority",
								accessorKey: "priority",
								sortable: true,
								cell: ({ row }: any) => (
									<span
										className={cn(
											"text-[9px] font-black uppercase",
											row.priority === "express"
												? "text-rose-500 dark:text-rose-300"
												: "text-mutedForeground",
										)}
									>
										{row.priority}
									</span>
								),
							},
						]}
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

					<div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-3xl border border-border bg-card shadow-[0_18px_45px_rgba(15,23,42,0.12)] dark:shadow-[0_22px_50px_rgba(0,0,0,0.45)]">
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
							className="rounded-2xl border border-border bg-card p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 dark:shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
						>
							<div className="flex items-center justify-between mb-4">
								<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
									<MapPin size={20} />
								</div>
								<span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-300">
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
		<HubPageLayout
			tabs={tabs}
			activeTab={activeTab}
			onTabChange={setActiveTab}
		/>
	);
}
