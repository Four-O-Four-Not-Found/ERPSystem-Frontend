import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { cn } from "../../../app/components/ui/utils";
import { useThemeMode } from "../../../core/context/ThemeContext";

// Fix for Leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
	iconRetinaUrl:
		"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
	iconUrl:
		"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
	shadowUrl:
		"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface HotspotMapProps {
	hotspots: any[];
	className?: string;
	height?: string;
}

export default function HotspotMap({
	hotspots,
	className,
	height = "450px",
}: HotspotMapProps) {
	const { mode } = useThemeMode();
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<L.Map | null>(null);
	const tileLayerRef = useRef<L.TileLayer | null>(null);
	const markersLayerRef = useRef<L.LayerGroup | null>(null);
	const [isReady, setIsReady] = useState(false);

	useEffect(() => {
		if (!mapContainerRef.current) return;

		// Initialize Map
		const map = L.map(mapContainerRef.current, {
			center: [10.1151, 123.6399],
			zoom: 14,
			zoomControl: false,
		});

		const tileLayer = L.tileLayer(
			mode === "dark"
				? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
				: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
			{
				attribution: "© OpenStreetMap contributors © CARTO",
			},
		);

		tileLayer.on("tileerror", () => {
			L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(
				map,
			);
		});

		tileLayer.addTo(map);
		tileLayerRef.current = tileLayer;

		const markers = L.layerGroup().addTo(map);
		markersLayerRef.current = markers;
		mapRef.current = map;
		setIsReady(true);

		// Force invalidation
		const timers = [100, 500, 1000].map((d) => {
			return setTimeout(() => {
				if (mapRef.current) {
					mapRef.current.invalidateSize();
				}
			}, d);
		});

		return () => {
			timers.forEach((t) => clearTimeout(t));
			if (mapRef.current) {
				mapRef.current.remove();
				mapRef.current = null;
			}
			markersLayerRef.current = null;
			setIsReady(false);
		};
	}, []);

	// Update Theme
	useEffect(() => {
		if (mapRef.current && tileLayerRef.current) {
			const newUrl =
				mode === "dark"
					? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
					: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
			tileLayerRef.current.setUrl(newUrl);
		}
	}, [mode]);

	// Update Markers
	useEffect(() => {
		if (isReady && mapRef.current && markersLayerRef.current) {
			markersLayerRef.current.clearLayers();
			const bounds: L.LatLngExpression[] = [];

			hotspots.forEach((spot: any) => {
				const lat = parseFloat(String(spot.lat || spot.latitude));
				const lng = parseFloat(String(spot.lng || spot.longitude));

				if (isNaN(lat) || isNaN(lng)) return;
				bounds.push([lat, lng]);

				const radius = parseFloat(String(spot.radius_meters)) || 500;
				const color = spot.color || "#2563eb";
				const name = spot.name || spot.warehouse_name || "Hub";
				const isWarehouse = spot.type === "WAREHOUSE";

				if (!isWarehouse) {
					// Outer ripple for Hotspots
					L.circle([lat, lng], {
						color: color,
						fillColor: color,
						fillOpacity: 0.1,
						radius: radius * 1.5,
						weight: 1,
						dashArray: "5, 10",
					}).addTo(markersLayerRef.current!);
				} else {
					// Different style for Warehouse Hubs
					L.circle([lat, lng], {
						color: "#1e4f85",
						fillColor: "#1e4f85",
						fillOpacity: 0.05,
						radius: 1000,
						weight: 1,
					}).addTo(markersLayerRef.current!);
				}

				// Inner solid point
				L.circleMarker([lat, lng], {
					radius: isWarehouse ? 10 : 8,
					fillColor: isWarehouse ? "#0f172a" : color,
					color: mode === "dark" ? (isWarehouse ? "#3b82f6" : "#1e293b") : "#fff",
					weight: 2,
					fillOpacity: 1,
				})
					.bindTooltip(
						`<div class="p-2 min-w-[120px]">
							<div class="font-black text-[10px] uppercase ${isWarehouse ? "text-blue-500" : "text-primary"} border-b border-border pb-1 mb-1">
								${isWarehouse ? "Warehouse Hub" : "Hotspot"}: ${name}
							</div>
							<div class="text-[9px] font-bold text-mutedForeground uppercase tracking-wider">
								${isWarehouse ? "Strategic Operations Hub" : `Density: ${spot.density || 0} Units`}
							</div>
							<div class="text-[8px] font-medium text-slate-400 mt-1">
								${lat.toFixed(4)}, ${lng.toFixed(4)}
							</div>
						</div>`,
						{ permanent: false, direction: "top", opacity: 0.9 },
					)
					.addTo(markersLayerRef.current!);
			});

			if (bounds.length > 0 && mapRef.current) {
				mapRef.current.fitBounds(L.latLngBounds(bounds), {
					padding: [50, 50],
					maxZoom: 15,
				});
			}
		}
	}, [hotspots, isReady, mode]);

	return (
		<div
			className={cn(
				"relative w-full rounded-2xl overflow-hidden border border-border shadow-inner",
				mode === "dark" ? "bg-slate-900" : "bg-slate-100",
				className,
			)}
			style={{ height }}
		>
			<div ref={mapContainerRef} className="h-full w-full" />
			{!isReady && (
				<div
					className={cn(
						"absolute inset-0 flex items-center justify-center backdrop-blur-sm z-[1000]",
						mode === "dark" ? "bg-slate-900/50" : "bg-white/50",
					)}
				>
					<span
						className={cn(
							"text-[10px] font-black uppercase tracking-widest animate-pulse",
							mode === "dark" ? "text-white/40" : "text-slate-900/40",
						)}
					>
						Initializing Geo-Spatial Engine...
					</span>
				</div>
			)}
		</div>
	);
}
