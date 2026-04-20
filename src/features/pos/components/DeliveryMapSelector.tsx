import { useState, useEffect, useRef } from "react";
import { MapPin, Move } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface DeliveryMapSelectorProps {
  onLocationSelect: (address: string, distance: number, coordinates: { lat: number; lng: number }) => void;
  hotspots?: { lat: number, lng: number }[];
}

const DeliveryMapSelector = ({ onLocationSelect, hotspots = [] }: DeliveryMapSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const hotspotsLayerRef = useRef<L.LayerGroup | null>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Store location: Carcar City, Cebu
  const storeLocation = { lat: 10.1067, lng: 123.6394 };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const toRad = (value: number): number => {
    return (value * Math.PI) / 180;
  };

  const updateLocation = async (lat: number, lng: number, forcedAddress?: string) => {
    const distance = calculateDistance(storeLocation.lat, storeLocation.lng, lat, lng);

    if (forcedAddress) {
      onLocationSelect(forcedAddress, distance, { lat, lng });
      return;
    }

    // Reverse geocoding to get address
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      const address = data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

      onLocationSelect(address, distance, { lat, lng });
    } catch (error) {
      onLocationSelect(`${lat.toFixed(6)}, ${lng.toFixed(6)}`, distance, { lat, lng });
    }
  };

  // Debounced Search Suggestions
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&addressdetails=1&limit=5&countrycodes=ph&bounded=1&viewbox=123.5,10.2,123.7,10.0`
        );
        const data = await response.json();
        setSuggestions(data);
        setShowSuggestions(data.length > 0);
      } catch (error) {
        console.error("Suggestion fetch error:", error);
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery]);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create map
    const map = L.map(mapContainerRef.current).setView([storeLocation.lat, storeLocation.lng], 13);

    // Add tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    // Create draggable marker
    const marker = L.marker([storeLocation.lat, storeLocation.lng], { draggable: true }).addTo(map);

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

  // Update hotspots when data changes
  useEffect(() => {
    if (!mapRef.current || !hotspotsLayerRef.current) return;

    hotspotsLayerRef.current.clearLayers();

    if (hotspots && hotspots.length > 0) {
      hotspots.forEach(spot => {
        L.circleMarker([spot.lat, spot.lng], {
          radius: 6,
          fillColor: "#3b82f6", // Blue-500
          color: "#fff",
          weight: 1,
          opacity: 0.3,
          fillOpacity: 0.1
        }).addTo(hotspotsLayerRef.current!);
      });
    }
  }, [hotspots]);

  const selectSuggestion = (suggestion: any) => {
    const lat = parseFloat(suggestion.lat);
    const lng = parseFloat(suggestion.lon);
    
    if (mapRef.current && markerRef.current) {
      mapRef.current.setView([lat, lng], 16);
      markerRef.current.setLatLng([lat, lng]);
      updateLocation(lat, lng, suggestion.display_name);
    }
    
    setSearchQuery(suggestion.display_name);
    setShowSuggestions(false);
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search for a landmark (e.g. Carcar Plaza, City Hall)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-3 py-2 border border-blue-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-sm"
          />
          {isSearching && (
            <div className="absolute right-3 top-2.5">
               <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" />
            </div>
          )}
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && (
          <div className="absolute top-full left-0 right-14 mt-1 bg-white border border-blue-100 rounded-lg shadow-xl z-[2000] max-h-48 overflow-y-auto">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                type="button"
                onClick={() => selectSuggestion(suggestion)}
                className="w-full text-left px-4 py-2 hover:bg-blue-50 text-xs border-b border-gray-50 last:border-0 flex flex-col gap-0.5"
              >
                <span className="font-semibold text-blue-900 truncate">{suggestion.display_name.split(',')[0]}</span>
                <span className="text-gray-500 truncate text-[10px]">{suggestion.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Map */}
      <div className="relative group">
        <div ref={mapContainerRef} className="h-64 rounded-xl overflow-hidden border-2 border-blue-50 z-0 shadow-inner" />
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-sm text-[10px] flex items-center gap-2 z-[1000] border border-blue-50 pointer-events-none">
          <Move size={12} className="text-blue-600" />
          <span className="font-semibold text-gray-700">Drag marker to pinpoint exact house</span>
        </div>
      </div>

      <div className="flex items-start gap-2 p-2 bg-blue-50/50 rounded-lg border border-blue-100/50">
        <MapPin size={14} className="text-blue-500 mt-0.5 shrink-0" />
        <p className="text-[10px] text-blue-700 leading-relaxed font-medium">
          Start by searching for a nearby landmark or street. Then, drag the blue marker exactly to where the order should be delivered.
        </p>
      </div>
    </div>
  );
};

export default DeliveryMapSelector;
