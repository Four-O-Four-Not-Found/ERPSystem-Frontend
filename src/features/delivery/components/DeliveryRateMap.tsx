import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useThemeMode } from "../../../core/context/ThemeContext";
import { cn } from "../../../app/components/ui/utils";

interface DeliveryRateMapProps {
	lat: string | number;
	lon: string | number;
	radius?: number | null;
	onLocationSelect?: (lat: number, lon: number) => void;
	height?: string;
}

export default function DeliveryRateMap({
	lat,
	lon,
	radius,
	onLocationSelect,
	height = "250px",
}: DeliveryRateMapProps) {
	const { mode } = useThemeMode();
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<L.Map | null>(null);
	const tileLayerRef = useRef<L.TileLayer | null>(null);
	const markerRef = useRef<L.Marker | null>(null);
	const circleRef = useRef<L.Circle | null>(null);

	const parsedLat = parseFloat(String(lat)) || 10.1067;
	const parsedLon = parseFloat(String(lon)) || 123.6394;
	const parsedRadius = parseFloat(String(radius)) || 500;

	// Initialize Map
	useEffect(() => {
		if (!mapContainerRef.current) return;

		const map = L.map(mapContainerRef.current, {
			center: [parsedLat, parsedLon],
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
		).addTo(map);

		tileLayerRef.current = tileLayer;
		mapRef.current = map;

		L.control.zoom({ position: "bottomright" }).addTo(map);

		if (onLocationSelect) {
			map.on("click", (e: L.LeafletMouseEvent) => {
				const { lat, lng } = e.latlng;
				onLocationSelect(lat, lng);
			});
		}

		return () => {
			map.remove();
			mapRef.current = null;
			tileLayerRef.current = null;
			markerRef.current = null;
			circleRef.current = null;
		};
	}, []); // Only run on mount

	// Update view, marker and circle
	useEffect(() => {
		if (!mapRef.current) return;

		const map = mapRef.current;
		const center: L.LatLngExpression = [parsedLat, parsedLon];

		// Update View
		map.setView(center, map.getZoom());

		// Update Marker
		if (markerRef.current) {
			map.removeLayer(markerRef.current);
		}

		markerRef.current = (L as any)
			.circleMarker(center, {
				radius: 12,
				fillColor: mode === "dark" ? "#60a5fa" : "#2563eb",
				color: "#fff",
				weight: 4,
				opacity: 1,
				fillOpacity: 1,
				zIndexOffset: 1000,
			})
			.addTo(map);

		// Update Circle
		if (parsedRadius > 0) {
			if (circleRef.current) {
				circleRef.current.setLatLng(center);
				circleRef.current.setRadius(parsedRadius);
				circleRef.current.setStyle({
					color: "#3b82f6",
					fillColor: "#3b82f6",
					fillOpacity: 0.15,
					weight: 1.5,
					dashArray: "5, 5",
				});
				circleRef.current.bringToFront();
			} else {
				circleRef.current = L.circle(center, {
					radius: parsedRadius,
					color: "#3b82f6",
					weight: 1.5,
					dashArray: "5, 5",
					fillColor: "#3b82f6",
					fillOpacity: 0.15,
				}).addTo(map);
			}
		} else if (circleRef.current) {
			circleRef.current.remove();
			circleRef.current = null;
		}

		// Add a pulsing effect to make the center point unmistakable
		const pulseIcon = L.divIcon({
			className: "radius-pulse",
			html: `
				<div style="
					width: 12px;
					height: 12px;
					background: #3b82f6;
					border-radius: 50%;
					box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
					animation: radius-pulse-anim 2s infinite;
				"></div>
				<style>
					@keyframes radius-pulse-anim {
						0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
						70% { transform: scale(1.1); box-shadow: 0 0 0 15px rgba(59, 130, 246, 0); }
						100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
					}
				</style>
			`,
			iconSize: [20, 20],
			iconAnchor: [10, 10],
		});

		const pulseMarker = L.marker(center, {
			icon: pulseIcon,
			zIndexOffset: -500,
		}).addTo(map);

		return () => {
			pulseMarker.remove();
		};
	}, [parsedLat, parsedLon, parsedRadius, mode]);

	// Update Tile Layer Theme
	useEffect(() => {
		if (tileLayerRef.current) {
			const newUrl =
				mode === "dark"
					? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
					: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
			tileLayerRef.current.setUrl(newUrl);
		}
	}, [mode]);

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
				Zone Definition Scope
			</div>
		</div>
	);
}
