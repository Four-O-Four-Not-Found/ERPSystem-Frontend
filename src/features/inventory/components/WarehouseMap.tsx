import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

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
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<L.Map | null>(null);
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

			L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
				attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
			}).addTo(mapRef.current);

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
				// mapRef.current.remove(); // Removing this to prevent re-init issues in some React strict modes
				// Only remove if strictly necessary
			}
		};
	}, [parsedLat, parsedLon, onLocationSelect]);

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
		<div className="relative w-full rounded-2xl border border-slate-100 overflow-hidden shadow-inner bg-slate-50">
			<div 
				ref={mapContainerRef} 
				style={{ height }} 
				className="z-0"
			/>
			<div className="absolute top-4 left-4 z-10 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg border border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-widest shadow-sm">
				Live Operation Mapping
			</div>
		</div>
	);
}
