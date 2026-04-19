import { useState, useEffect, useRef } from "react";
import { 
  Truck, 
  Map as MapIcon, 
  Navigation, 
  History, 
  Activity, 
  Clock, 
  MapPin,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";

// Mock data for deliveries
const activeDeliveries = [
  { id: "DLV-901", customer: "Industrial Hardware Co.", destination: "Mandaluyong, MM", status: "transit", driver: "Juan M.", eta: "14:20" },
  { id: "DLV-902", customer: "Global Build Ltd.", destination: "Quezon City, MM", status: "pending", driver: "Maria S.", eta: "15:45" },
  { id: "DLV-903", customer: "Metro Depot", destination: "Pasay, MM", status: "transit", driver: "Pedro G.", eta: "14:10" },
  { id: "DLV-904", customer: "South Const.", destination: "Parañaque, MM", status: "pending", driver: "Antonio B.", eta: "16:00" },
];

export default function AdminDeliveriesPage() {
  const [activeTab, setActiveTab] = useState("hotspots");
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Metro Manila coordinates
  const center = { lat: 14.5995, lng: 121.0365 };

  useEffect(() => {
    if (activeTab === 'hotspots' && mapContainerRef.current && !mapRef.current) {
        // Initialize map
        const map = L.map(mapContainerRef.current, {
            zoomControl: false,
            attributionControl: false
        }).setView([center.lat, center.lng], 11);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19,
        }).addTo(map);

        // Define Hotspots (Makati, QC, Manila)
        const hotspots = [
            { name: "Makati Central", lat: 14.5547, lng: 121.0244, density: 82, color: '#ef4444' }, // Rose/Red
            { name: "Quezon City Hub", lat: 14.6760, lng: 121.0437, density: 45, color: '#f59e0b' }, // Amber
            { name: "Manila Port", lat: 14.5995, lng: 120.9842, density: 30, color: '#3b82f6' }, // Blue
        ];

        hotspots.forEach(spot => {
            // Heat Circle
            L.circle([spot.lat, spot.lng], {
                color: spot.color,
                fillColor: spot.color,
                fillOpacity: 0.3,
                radius: spot.density * 50,
                stroke: false
            }).addTo(map);

            // Core Pulse
            L.circleMarker([spot.lat, spot.lng], {
                radius: 6,
                fillColor: spot.color,
                color: '#fff',
                weight: 2,
                opacity: 1,
                fillOpacity: 1
            }).bindTooltip(`<div class="p-2 font-black uppercase text-[9px] tracking-widest">${spot.name}: ${spot.density} Deliveries</div>`, {
                direction: 'top',
                className: 'premium-map-tooltip'
            }).addTo(map);
        });

        mapRef.current = map;
    }

    // Cleanup when leaving tab
    if (activeTab !== 'hotspots' && mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
    }

    return () => {
        if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
        }
    };
  }, [activeTab]);

  const tabs = [
    {
      id: "fulfillment",
      label: "Fulfillment Desk",
      icon: Truck,
      content: (
        <div className="h-full bg-slate-50/10">
           <DataTable 
             data={activeDeliveries}
             columns={[
                { header: "ID", accessorKey: "id", cell: ({row}: any) => <span className="font-black text-slate-400">#{row.id}</span> },
                { header: "Client Entity", accessorKey: "customer", cell: ({row}: any) => <span className="font-bold text-slate-900">{row.customer}</span> },
                { header: "Drop-off Node", accessorKey: "destination", cell: ({row}: any) => <span className="text-[10px] font-bold text-slate-500 uppercase">{row.destination}</span> },
                { header: "Assigned Agent", accessorKey: "driver" },
                { 
                    header: "Logistics Status", 
                    accessorKey: "status",
                    cell: ({row}: any) => (
                        <span className={cn(
                            "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border",
                            row.status === 'transit' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-slate-100 text-slate-400 border-slate-200'
                        )}>
                            {row.status}
                        </span>
                    )
                },
                { header: "ETA Pulse", accessorKey: "eta", cell: ({row}: any) => (
                    <div className="flex items-center gap-2 font-mono text-[10px] font-black text-blue-500">
                        <Clock size={12} />
                        {row.eta}
                    </div>
                )}
             ]}
             className="border-none shadow-none"
           />
        </div>
      )
    },
    {
      id: "hotspots",
      label: "Logistics Hotspots",
      icon: MapIcon,
      content: (
        <div className="h-full flex flex-col p-8 space-y-8 bg-slate-50/30">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">Geo-Spatial Delivery Density</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Real-time heat visualization of fulfillment concentration</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-rose-500" />
                        <span className="text-[9px] font-black text-slate-400 uppercase">Critical Mass</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-amber-500" />
                        <span className="text-[9px] font-black text-slate-400 uppercase">Active Flow</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden flex items-center justify-center">
                <div ref={mapContainerRef} className="absolute inset-0 z-0 bg-slate-50" />
                
                {/* Overlay Info Card */}
                <div className="absolute bottom-10 left-10 p-6 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl space-y-3 max-w-[200px] z-[1000] animate-in slide-in-from-bottom-5 duration-700">
                    <div className="flex items-center gap-2 text-rose-400">
                        <Activity size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Global Peak Alert</span>
                    </div>
                    <p className="text-[11px] font-black text-white uppercase leading-tight">MAKATI-CENTRAL Node at 145% Capacity</p>
                    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full w-4/5 bg-rose-500" />
                    </div>
                </div>
            </div>
        </div>
      )
    },
    {
      id: "fleet",
      label: "Fleet Oversight",
      icon: Navigation,
      content: (
        <div className="h-full p-8 grid grid-cols-3 gap-6 auto-rows-max overflow-auto custom-scrollbar">
            {/* Driver Oversight Cards */}
            {["Juan M.", "Maria S.", "Pedro G.", "Antonio B.", "Santi L."].map((driver, idx) => (
                <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:translate-y-[-4px] transition-all duration-300">
                    <div className="flex items-center justify-between mb-4">
                        <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                            <MapPin size={20} />
                        </div>
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full">Active Nav</span>
                    </div>
                    <h4 className="text-xs font-black text-slate-900 uppercase truncate">{driver}</h4>
                    <div className="mt-4 space-y-2">
                        <div className="flex items-center justify-between text-[10px]">
                            <span className="font-bold text-slate-400 uppercase">Load Status</span>
                            <span className="font-black text-slate-900 tracking-widest">3 / 5 PARCELS</span>
                        </div>
                        <div className="h-1 w-full bg-slate-50 rounded-full overflow-hidden">
                            <div className="h-full w-3/5 bg-blue-500" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
      )
    }
  ];

  return (
    <HubPageLayout
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    />
  );
}
