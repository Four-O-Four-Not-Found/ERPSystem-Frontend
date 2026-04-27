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

	const parsedLat = parseFloat(String(lat)) || 14.5995; // Default to Manila
	const parsedLon = parseFloat(String(lon)) || 120.9842;

	useEffect(() => {
		if (!mapContainerRef.current) return;

		// Initialize map if not already done
		if (!mapRef.current) {
			mapRef.current = L.map(mapContainerRef.current, {
				center: [parsedLat, parsedLon],
				zoom: 13,
				zoomControl: false,
			});

			const tileLayer = L.tileLayer(
				mode === "dark"
					? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
					: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
				{
					attribution: "© CARTO",
				},
			).addTo(mapRef.current);

			tileLayerRef.current = tileLayer;

			L.control.zoom({ position: "bottomright" }).addTo(mapRef.current);

			if (onLocationSelect) {
				mapRef.current.on("click", (e: L.LeafletMouseEvent) => {
					const { lat, lng } = e.latlng;
					onLocationSelect(lat, lng);
				});
			}
		}

		// Update view when lat/lon change
		if (mapRef.current) {
			mapRef.current.setView([parsedLat, parsedLon], mapRef.current.getZoom());
		}

		// Update marker
		if (markerRef.current) {
			markerRef.current.setLatLng([parsedLat, parsedLon]);
		} else {
			const icon = L.icon({
				iconUrl:
					"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
				iconRetinaUrl:
					"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
				shadowUrl:
					"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
				iconSize: [25, 41],
				iconAnchor: [12, 41],
			});
			if (mapRef.current) {
				markerRef.current = L.marker([parsedLat, parsedLon], { icon }).addTo(
					mapRef.current,
				);
			}
		}

		// Cleanup on unmount
		return () => {
			if (mapRef.current) {
				mapRef.current.remove();
				mapRef.current = null;
			}
		};
	}, [parsedLat, parsedLon, onLocationSelect]);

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
