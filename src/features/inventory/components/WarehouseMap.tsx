import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useThemeMode } from "../../../core/context/ThemeContext";
import { cn } from "../../../app/components/ui/utils";

interface WarehouseMapProps {
	lat: string | number;
	lon: string | number;
	onLocationSelect?: (lat: number, lon: number) => void;
	height?: string;
}

export default function WarehouseMap({
	lat,
	lon,
	onLocationSelect,
	height = "250px",
}: WarehouseMapProps) {
	const { mode } = useThemeMode();
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<L.Map | null>(null);
	const tileLayerRef = useRef<L.TileLayer | null>(null);
	const markerRef = useRef<L.Marker | null>(null);

	const parsedLat = parseFloat(String(lat)) || 10.1151; // Default to Carcar City
	const parsedLon = parseFloat(String(lon)) || 123.6399;

	// Initialize map
	useEffect(() => {
		if (!mapContainerRef.current) return;

		const map = L.map(mapContainerRef.current, {
			center: [parsedLat, parsedLon],
			zoom: 15,
			zoomControl: false,
		});

		const tileLayer = L.tileLayer(
			mode === "dark"
				? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
				: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
			{
				attribution: "© OpenStreetMap contributors © CARTO",
			},
		).addTo(map);

		tileLayerRef.current = tileLayer;
		L.control.zoom({ position: "bottomright" }).addTo(map);

		mapRef.current = map;

		return () => {
			map.remove();
			mapRef.current = null;
			tileLayerRef.current = null;
			markerRef.current = null;
		};
	}, []);

	// Handle Location & Marker Updates
	useEffect(() => {
		if (!mapRef.current) return;

		const map = mapRef.current;

		// If the coordinates are the default Carcar ones, don't force zoom 15 if user has zoomed out
		// but if it's a new location (e.g. Moalboal), we want to zoom in on it.
		map.setView([parsedLat, parsedLon], 15);

		if (markerRef.current) {
			map.removeLayer(markerRef.current);
		}

		markerRef.current = (L as any)
			.circleMarker([parsedLat, parsedLon], {
				radius: 12,
				fillColor: "#2563eb",
				color: "#fff",
				weight: 4,
				opacity: 1,
				fillOpacity: 1,
				zIndexOffset: 1000,
			})
			.addTo(map);

		// Force a size invalidation to ensure map tiles load in drawers
		const timer = setTimeout(() => {
			if (mapRef.current) {
				mapRef.current.invalidateSize();
			}
		}, 200);

		return () => clearTimeout(timer);
	}, [parsedLat, parsedLon]);

	// Handle Click selection
	useEffect(() => {
		if (!mapRef.current || !onLocationSelect) return;

		const handleMapClick = (e: L.LeafletMouseEvent) => {
			const { lat, lng } = e.latlng;
			onLocationSelect(lat, lng);
		};

		mapRef.current.on("click", handleMapClick);
		return () => {
			mapRef.current?.off("click", handleMapClick);
		};
	}, [onLocationSelect]);

	// Handle theme update
	useEffect(() => {
		if (mapRef.current && tileLayerRef.current) {
			const newUrl =
				mode === "dark"
					? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
					: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
			tileLayerRef.current.setUrl(newUrl);
		}
	}, [mode]);

	// Handle resize
	useEffect(() => {
		const timer = setTimeout(() => {
			if (mapRef.current) {
				mapRef.current.invalidateSize();
			}
		}, 100);
		return () => clearTimeout(timer);
	}, []);

	return (
		<div
			className={cn(
				"relative w-full rounded-2xl border overflow-hidden shadow-inner",
				mode === "dark"
					? "border-slate-800 bg-slate-900"
					: "border-slate-100 bg-slate-50",
			)}
		>
			<div ref={mapContainerRef} style={{ height }} className="z-0" />
			<div
				className={cn(
					"absolute top-4 left-4 z-10 px-3 py-1.5 backdrop-blur-sm rounded-lg border text-[10px] font-black uppercase tracking-widest shadow-sm",
					mode === "dark"
						? "bg-slate-900/90 border-slate-800 text-slate-400"
						: "bg-white/90 border-slate-100 text-slate-500",
				)}
			>
				Live Operation Mapping
			</div>
		</div>
	);
}
