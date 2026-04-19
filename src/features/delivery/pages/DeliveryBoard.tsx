import React, { useState, useEffect } from "react";
import { 
  Truck, 
  MapPin, 
  Phone, 
  PackageCheck, 
  Clock, 
  Navigation,
  CheckCircle2,
  Calendar,
  ChevronRight,
  LayoutGrid, 
  List,
  AlertCircle,
  CheckCircle,
  Package
} from "lucide-react";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../../app/components/ui/tabs";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { DataTable } from "../../../app/components/ui/DataTable";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";

interface DeliveryItem {
  id: string;
  customer: string;
  address: string;
  status: 'pending' | 'transit' | 'delivered';
  priority: 'high' | 'normal';
  weight: string;
}

const COLUMNS = [
  { id: 'pending', label: 'Queued', icon: Clock, color: 'text-slate-400' },
  { id: 'transit', label: 'In Transit', icon: Navigation, color: 'text-blue-500' },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle2, color: 'text-emerald-500' },
];

export default function DeliveryBoard() {
  const [activeView, setActiveView] = useState<'sales' | 'procurement'>('sales');
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [selectedItem, setSelectedItem] = useState<DeliveryItem | null>(null);

  const [salesItems, setSalesItems] = useState<DeliveryItem[]>([
    { id: 'ORD-1021', customer: 'Industrial Hardware Co.', address: 'Mandaluyong, Metro Manila', status: 'pending', priority: 'high', weight: '45.2kg' },
    { id: 'ORD-1022', customer: 'Roberto San', address: 'Bypass Rd, Depot Area', status: 'transit', priority: 'normal', weight: '12.0kg' },
    { id: 'ORD-1023', customer: 'Sari-Sari Store A', address: 'Kamuning St, QC', status: 'pending', priority: 'normal', weight: '5.5kg' },
  ]);

  const [poItems, setPoItems] = useState<DeliveryItem[]>([
    { id: 'PO-2001', customer: 'Steel & Alloy Suppliers', address: 'Port Area, Manila', status: 'pending', priority: 'high', weight: '1,200kg' },
    { id: 'PO-2002', customer: 'Fastener Direct', address: 'Caloocan City', status: 'transit', priority: 'normal', weight: '85kg' },
  ]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleUpdateStatus = (id: string, newStatus: any) => {
    if (activeView === 'sales') {
        setSalesItems((prev: DeliveryItem[]) => prev.map((item: DeliveryItem) => item.id === id ? { ...item, status: newStatus } : item));
    } else {
        setPoItems((prev: DeliveryItem[]) => prev.map((item: DeliveryItem) => item.id === id ? { ...item, status: newStatus } : item));
    }
  };

  const currentItems = (activeView === 'sales' ? salesItems : poItems).filter((i: DeliveryItem) => 
    i.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.customer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DeviceGuard allowed="any">
        <div className="h-full flex flex-col bg-slate-50/50 p-4 lg:p-8 pt-4 pb-24 overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 shrink-0">
            <div className="flex items-center gap-6">
                <div>
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Logistics Overview</h2>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Cross-Border Fulfillment Governance</p>
                </div>
                <div className="flex bg-white p-1 rounded-2xl gap-1 border border-slate-100 shadow-sm transition-all duration-300">
                    <button 
                      onClick={() => setActiveView('sales')}
                      className={cn(
                        "flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        activeView === 'sales' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-600'
                      )}
                    >
                        <Package size={14} />
                        Fulfillment
                    </button>
                    <button 
                      onClick={() => setActiveView('procurement')}
                      className={cn(
                        "flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        activeView === 'procurement' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-600'
                      )}
                    >
                        <Truck size={14} />
                        Inbound
                    </button>
                </div>
            </div>
          </div>

          <UniversalTableHeader 
            searchTerm={searchQuery}
            onSearchChange={setSearchQuery}
            showAdd={false}
            searchPlaceholder="Filter logistics chain..."
          />

          <div className="mt-8 flex-1 overflow-hidden min-h-0">
                <Tabs defaultValue="pending" className="h-full flex flex-col bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-slate-50 flex items-center justify-between shrink-0">
                        <TabsList className="bg-slate-50 p-1 rounded-lg">
                            {COLUMNS.map(col => (
                                <TabsTrigger 
                                    key={col.id} 
                                    value={col.id}
                                    className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm"
                                >
                                    <div className="flex items-center gap-2">
                                        <col.icon size={12} className={col.color} />
                                        {activeView === 'procurement' && col.id === 'delivered' ? 'Received' : col.label}
                                    </div>
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        <div className="flex items-center gap-2 pr-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Chain:</span>
                            <span className="text-[10px] font-black text-blue-500 uppercase">{activeView}</span>
                        </div>
                    </div>
                    {COLUMNS.map(col => (
                        <TabsContent key={col.id} value={col.id} className="flex-1 m-0 min-h-0 overflow-hidden">
                            <DataTable 
                                data={currentItems.filter(i => i.status === col.id)}
                                columns={[
                                    { header: "Reference ID", accessorKey: "id" },
                                    { header: "Entity", accessorKey: "customer" },
                                    { header: "Destination", accessorKey: "address" },
                                    { 
                                        header: "Load", 
                                        accessorKey: "weight",
                                        cell: ({row}: any) => <span className="font-mono text-[11px]">{row.weight}</span>
                                    },
                                    { 
                                        header: "Status", 
                                        accessorKey: "status",
                                        cell: ({row}: any) => (
                                            <span className={cn(
                                                "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                                row.status === 'delivered' ? 'bg-emerald-50 text-emerald-500' : 
                                                row.status === 'transit' ? 'bg-blue-50 text-blue-500' : 'bg-slate-100 text-slate-400'
                                            )}>
                                                {row.status}
                                            </span>
                                        )
                                    }
                                ]}
                                onRowClick={(row: any) => setSelectedItem(row)}
                                className="border-none shadow-none"
                            />
                        </TabsContent>
                    ))}
                </Tabs>
          </div>
        </div>

      <RightDrawer
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.id || "Shipment Detail"}
        description="Delivery Logistics Context"
        footer={
            <div className="flex gap-3 w-full">
                <B.Button variant="outline" className="flex-1 py-3 text-[10px] font-black uppercase">Assign Driver</B.Button>
                <B.Button variant="primary" className="flex-1 py-3 text-[10px] font-black uppercase">Print Pass</B.Button>
            </div>
        }
      >
        {selectedItem && (
          <div className="space-y-6">
            <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-4">
                <Truck size={20} className="text-slate-400" />
                <div>
                   <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">{selectedItem.customer}</h3>
                   <p className="text-[9px] font-bold text-slate-400 mt-1">{selectedItem.address}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white border border-slate-100 rounded-lg">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Distance</span>
                    <div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
                        <MapPin size={14} className="text-blue-500" />
                        14.5 km
                    </div>
                </div>
                <div className="p-4 bg-white border border-slate-100 rounded-lg">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Gas Market Price</span>
                    <div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
                        <CheckCircle size={14} className="text-emerald-500" />
                        ₱62.40/L
                    </div>
                </div>
                <div className="p-4 bg-white border border-slate-100 rounded-lg">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Assigned Driver</span>
                    <div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
                        <Phone size={14} className="text-blue-500" />
                        {selectedItem.status === 'delivered' ? 'Juan M.' : 'Unassigned'}
                    </div>
                </div>
                <div className="p-4 bg-white border border-slate-100 rounded-lg">
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Preferred Window</span>
                    <div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
                        <Clock size={14} className="text-blue-500" />
                        14:00 - 16:00
                    </div>
                </div>
            </div>
          </div>
        )}
      </RightDrawer>
    </DeviceGuard>
  );
}
