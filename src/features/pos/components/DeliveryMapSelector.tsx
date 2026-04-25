import { useState, useEffect, useRef } from "react";
import { MapPin, Move } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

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
	hotspots?: {
		lat: number;
		lng: number;
		name?: string;
		isMonitored?: boolean;
	}[];
	currentLocation?: { lat: number; lng: number };
}

const DeliveryMapSelector = ({
	onLocationSelect,
	hotspots = [],
	currentLocation,
}: DeliveryMapSelectorProps) => {
	const mapRef = useRef<L.Map | null>(null);
	const markerRef = useRef<L.Marker | null>(null);
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const hotspotsLayerRef = useRef<L.LayerGroup | null>(null);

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
		L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
			attribution:
				'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
		}).addTo(map);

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

		// Create a layer group for hotspots
		hotspotsLayerRef.current = L.layerGroup().addTo(map);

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
			hotspotsLayerRef.current = null;
		};
	}, []);

	// Update position if currentLocation changes externally
	useEffect(() => {
		if (mapRef.current && markerRef.current && currentLocation) {
			markerRef.current.setLatLng([currentLocation.lat, currentLocation.lng]);
			mapRef.current.setView([currentLocation.lat, currentLocation.lng], 16);
		}
	}, [currentLocation]);

	// Update hotspots when data changes
	useEffect(() => {
		if (!mapRef.current || !hotspotsLayerRef.current) return;

		hotspotsLayerRef.current.clearLayers();

		if (hotspots && hotspots.length > 0) {
			hotspots.forEach((spot) => {
				const isMonitored = spot.isMonitored;
				const marker = L.circleMarker([spot.lat, spot.lng], {
					radius: isMonitored ? 8 : 5,
					fillColor: isMonitored ? "#ef4444" : "#3b82f6", // Red for monitored, Blue for others
					color: "#fff",
					weight: isMonitored ? 2 : 1,
					opacity: 1,
					fillOpacity: isMonitored ? 0.8 : 0.4,
				});

				if (spot.name) {
					marker.bindTooltip(
						`<b>${spot.name}</b>${isMonitored ? " <span style='color:red;'>(Monitored)</span>" : ""}`,
						{
							permanent: false,
							direction: "top",
							className: "custom-hotspot-tooltip",
						},
					);
				}

				marker.addTo(hotspotsLayerRef.current!);
			});
		}
	}, [hotspots]);

	return (
		<div className="space-y-3 h-full flex flex-col">
			{/* Interactive Map */}
			<div className="relative group flex-1 min-h-0">
				<div
					ref={mapContainerRef}
					className="h-full w-full rounded-xl overflow-hidden border-2 border-blue-50 z-0 shadow-inner"
				/>
				<div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-sm text-[10px] flex items-center gap-2 z-[1000] border border-blue-50 pointer-events-none">
					<Move size={12} className="text-blue-600" />
					<span className="font-semibold text-gray-700">
						Drag marker to pinpoint exact house
					</span>
				</div>
			</div>

			<div className="flex items-start gap-2 p-2 bg-blue-50/50 rounded-lg border border-blue-100/50">
				<MapPin size={14} className="text-blue-500 mt-0.5 shrink-0" />
				<p className="text-[10px] text-blue-700 leading-relaxed font-medium">
					Start by searching for a nearby landmark below. Then, drag the blue
					marker exactly to where the order should be delivered.
				</p>
			</div>
		</div>
	);
};

export default DeliveryMapSelector;
