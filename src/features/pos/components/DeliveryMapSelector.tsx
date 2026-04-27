import { useState, useEffect, useRef } from "react";
import { MapPin, Move } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useThemeMode } from "../../../core/context/ThemeContext";
import { cn } from "../../../app/components/ui/utils";

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
	iconRetinaUrl:
		"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
	iconUrl:
		"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
	shadowUrl:
		"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface DeliveryMapSelectorProps {
	onLocationSelect: (
		address: string,
		distance: number,
		coordinates: { lat: number; lng: number },
	) => void;
	currentLocation?: { lat: number; lng: number };
}

const DeliveryMapSelector = ({
	onLocationSelect,
	currentLocation,
}: DeliveryMapSelectorProps) => {
	const { mode } = useThemeMode();
	const mapRef = useRef<L.Map | null>(null);
	const tileLayerRef = useRef<L.TileLayer | null>(null);
	const markerRef = useRef<L.Marker | null>(null);
	const mapContainerRef = useRef<HTMLDivElement>(null);

	// Store location: Carcar City, Cebu
	const storeLocation = { lat: 10.1067, lng: 123.6394 };

	const calculateDistance = (
		lat1: number,
		lon1: number,
		lat2: number,
		lon2: number,
	): number => {
		const R = 6371; // Radius of the Earth in km
		const dLat = toRad(lat2 - lat1);
		const dLon = toRad(lon2 - lon1);
		const a =
			Math.sin(dLat / 2) * Math.sin(dLat / 2) +
			Math.cos(toRad(lat1)) *
				Math.cos(toRad(lat2)) *
				Math.sin(dLon / 2) *
				Math.sin(dLon / 2);
		const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
		return R * c;
	};

	const toRad = (value: number): number => {
		return (value * Math.PI) / 180;
	};

	const updateLocation = async (
		lat: number,
		lng: number,
		forcedAddress?: string,
	) => {
		const distance = calculateDistance(
			storeLocation.lat,
			storeLocation.lng,
			lat,
			lng,
		);

		if (forcedAddress) {
			onLocationSelect(forcedAddress, distance, { lat, lng });
			return;
		}

		// Reverse geocoding to get address
		try {
			const response = await fetch(
				`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
			);
			const data = await response.json();
			const address =
				data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

			onLocationSelect(address, distance, { lat, lng });
		} catch (error) {
			onLocationSelect(`${lat.toFixed(6)}, ${lng.toFixed(6)}`, distance, {
				lat,
				lng,
			});
		}
	};

	// Initialize map
	useEffect(() => {
		if (!mapContainerRef.current || mapRef.current) return;

		// Create map
		const map = L.map(mapContainerRef.current).setView(
			[storeLocation.lat, storeLocation.lng],
			13,
		);

		// Add tile layer
		const tileLayer = L.tileLayer(
			mode === "dark"
				? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
				: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
			{
				attribution: "© CARTO",
			},
		).addTo(map);

		tileLayerRef.current = tileLayer;

		// Create draggable marker
		const marker = L.marker([storeLocation.lat, storeLocation.lng], {
			draggable: true,
		}).addTo(map);

		// Handle marker drag
		marker.on("dragend", () => {
			const position = marker.getLatLng();
			updateLocation(position.lat, position.lng);
		});

		// Handle map click
		map.on("click", (e) => {
			marker.setLatLng(e.latlng);
			updateLocation(e.latlng.lat, e.latlng.lng);
		});

		mapRef.current = map;
		markerRef.current = marker;

		// Initial sync if currentLocation is provided
		if (currentLocation) {
			marker.setLatLng([currentLocation.lat, currentLocation.lng]);
			map.setView([currentLocation.lat, currentLocation.lng], 16);
		}

		// Cleanup
		return () => {
			if (mapRef.current) {
				mapRef.current.remove();
				mapRef.current = null;
			}
			markerRef.current = null;
		};
	}, []);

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

	// Update position if currentLocation changes externally
	useEffect(() => {
		if (mapRef.current && markerRef.current && currentLocation) {
			markerRef.current.setLatLng([currentLocation.lat, currentLocation.lng]);
			mapRef.current.setView([currentLocation.lat, currentLocation.lng], 16);
		}
	}, [currentLocation]);

	return (
		<div className="space-y-3 h-full flex flex-col">
			{/* Interactive Map */}
			<div className="relative group flex-1 min-h-0">
				<div
					ref={mapContainerRef}
					className={cn(
						"h-full w-full rounded-xl overflow-hidden border-2 z-0 shadow-inner",
						mode === "dark" ? "border-slate-800" : "border-blue-50",
					)}
				/>
				<div
					className={cn(
						"absolute top-2 left-2 backdrop-blur-sm px-3 py-2 rounded-lg shadow-sm text-[10px] flex items-center gap-2 z-[1000] border pointer-events-none",
						mode === "dark"
							? "bg-slate-900/90 border-slate-800 text-slate-300"
							: "bg-white/90 border-blue-50 text-gray-700",
					)}
				>
					<Move
						size={12}
						className={mode === "dark" ? "text-primary" : "text-blue-600"}
					/>
					<span className="font-semibold">
						Drag marker to pinpoint exact house
					</span>
				</div>
			</div>

			<div
				className={cn(
					"flex items-start gap-2 p-2 rounded-lg border",
					mode === "dark"
						? "bg-primary/5 border-primary/10"
						: "bg-blue-50/50 border-blue-100/50",
				)}
			>
				<MapPin
					size={14}
					className={cn(
						"mt-0.5 shrink-0",
						mode === "dark" ? "text-primary" : "text-blue-500",
					)}
				/>
				<p
					className={cn(
						"text-[10px] leading-relaxed font-medium",
						mode === "dark" ? "text-slate-300" : "text-blue-700",
					)}
				>
					Start by searching for a nearby landmark below. Then, drag the blue
					marker exactly to where the order should be delivered.
				</p>
			</div>
		</div>
	);
};

export default DeliveryMapSelector;
