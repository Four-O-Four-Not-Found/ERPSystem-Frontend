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
			center: [10.1, 123.6],
			zoom: 12,
			zoomControl: false,
		});

		const tileLayer = L.tileLayer(
			mode === "dark"
				? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
				: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
			{
				attribution: "© CARTO",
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
		[100, 500, 1000].forEach((d) => {
			setTimeout(() => {
				map.invalidateSize();
			}, d);
		});

		return () => {
			map.remove();
			mapRef.current = null;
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
					: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
			tileLayerRef.current.setUrl(newUrl);
		}
	}, [mode]);

	// Update Markers
	useEffect(() => {
		if (isReady && mapRef.current && markersLayerRef.current) {
			markersLayerRef.current.clearLayers();

			hotspots.forEach((spot: any) => {
				const lat = parseFloat(String(spot.lat)) || 10.1067;
				const lng = parseFloat(String(spot.lng)) || 123.6394;
				const radius = parseFloat(String(spot.radius_meters)) || 500;
				const color = spot.color || "#f97316";

				L.circle([lat, lng], {
					color: color,
					fillColor: color,
					fillOpacity: 0.15,
					radius: radius,
					weight: 1,
					dashArray: "3, 3",
				}).addTo(markersLayerRef.current!);

				L.circleMarker([lat, lng], {
					radius: Math.min((spot.density || 1) * 5 + 5, 20),
					fillColor: color,
					color: "#fff",
					weight: 2,
					fillOpacity: 1,
				})
					.bindTooltip(
						`<div class="p-1 font-black text-[10px] uppercase">${spot.name || "Hub"}: ${spot.density || 0} Orders</div>`,
					)
					.addTo(markersLayerRef.current!);
			});
		}
	}, [hotspots, isReady]);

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
