import React, { useState } from 'react';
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
  List
} from "lucide-react";
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { DataTable } from "../../../app/components/ui/DataTable";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import * as B from "../../../core/styles/BaseComponents.styles";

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
  
  const [salesItems, setSalesItems] = useState<DeliveryItem[]>([
    { id: 'ORD-1021', customer: 'Industrial Hardware Co.', address: 'Mandaluyong, Metro Manila', status: 'pending', priority: 'high', weight: '45.2kg' },
    { id: 'ORD-1022', customer: 'Roberto San', address: 'Bypass Rd, Depot Area', status: 'transit', priority: 'normal', weight: '12.0kg' },
    { id: 'ORD-1023', customer: 'Sari-Sari Store A', address: 'Kamuning St, QC', status: 'pending', priority: 'normal', weight: '5.5kg' },
  ]);

  const [poItems, setPoItems] = useState<DeliveryItem[]>([
    { id: 'PO-2001', customer: 'Steel & Alloy Suppliers', address: 'Port Area, Manila', status: 'pending', priority: 'high', weight: '1,200kg' },
    { id: 'PO-2002', customer: 'Fastener Direct', address: 'Caloocan City', status: 'transit', priority: 'normal', weight: '85kg' },
  ]);
  
  const [selectedItem, setSelectedItem] = useState<DeliveryItem | null>(null);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');

  const moveCard = (id: string, newStatus: any) => {
    if (activeView === 'sales') {
        setSalesItems(prev => prev.map(item => item.id === id ? { ...item, status: newStatus } : item));
    } else {
        setPoItems(prev => prev.map(item => item.id === id ? { ...item, status: newStatus } : item));
    }
  };

  const currentItems = (activeView === 'sales' ? salesItems : poItems).filter(i => 
    i.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.customer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DeviceGuard allowed="desktop">
      <DndProvider backend={HTML5Backend}>
        <div className="h-full flex flex-col bg-slate-50 p-8 pt-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-6">
                <div className="flex bg-slate-200/50 p-1.5 rounded-2xl gap-1 border border-slate-200 shadow-sm">
                    <button 
                      onClick={() => setActiveView('sales')}
                      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeView === 'sales' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                        Sales Deliveries
                    </button>
                    <button 
                      onClick={() => setActiveView('procurement')}
                      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeView === 'procurement' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                        Purchase Orders
                    </button>
                </div>
            </div>
            
            <div className="flex gap-4">
                  <div className="flex bg-slate-200/50 p-1.5 rounded-2xl gap-1 border border-slate-200 shadow-sm">
                    <button 
                      onClick={() => setViewMode('kanban')}
                      className={`p-2 rounded-xl transition-all ${
                        viewMode === 'kanban' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                        <LayoutGrid size={18} />
                    </button>
                    <button 
                      onClick={() => setViewMode('table')}
                      className={`p-2 rounded-xl transition-all ${
                        viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                        <List size={18} />
                    </button>
                  </div>
                  <B.Button variant="outline" className="h-full px-6 py-3 rounded-2xl">
                     <Calendar size={16} className="text-blue-500 mr-2" />
                     Schedule Map
                  </B.Button>
            </div>
          </div>

          <UniversalTableHeader 
            searchTerm={searchQuery}
            onSearchChange={setSearchQuery}
            showAdd={false}
            searchPlaceholder="Filter logistics by ID or Customer..."
          />

          <div className="mt-8 flex-1 overflow-hidden min-h-0">
            {viewMode === 'kanban' ? (
                <div className="h-full grid grid-cols-3 gap-8">
                {COLUMNS.map(col => (
                    <Column 
                        key={col.id} 
                        id={col.id} 
                        label={activeView === 'procurement' && col.id === 'delivered' ? 'Received' : col.label} 
                        icon={col.icon} 
                        color={col.color}
                        items={currentItems.filter(i => i.status === col.id)}
                        onMove={moveCard}
                        onSelect={setSelectedItem}
                    />
                ))}
                </div>
            ) : (
                <div className="h-full flex flex-col bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
                <DataTable 
                    data={currentItems}
                    columns={[
                    {
                        header: "Shipment ID",
                        accessorKey: "id",
                        cell: ({ row }) => <span className="font-mono text-[11px] font-black text-slate-400">{row.id}</span>
                    },
                    {
                        header: "Customer / Supplier",
                        accessorKey: "customer",
                        cell: ({ row }) => <div className="text-xs font-black text-slate-900 uppercase tracking-tight">{row.customer}</div>
                    },
                    {
                        header: "Status",
                        accessorKey: "status",
                        cell: ({ row }) => <B.Badge variant={row.status === 'delivered' ? 'success' : row.status === 'transit' ? 'info' : 'default'}>{row.status}</B.Badge>
                    },
                    { header: "Weight", accessorKey: "weight" },
                    {
                        header: "Priority",
                        accessorKey: "priority",
                        cell: ({ row }) => <B.Badge variant={row.priority === 'high' ? 'danger' : 'default'}>{row.priority}</B.Badge>
                    }
                    ]}
                    onRowClick={(row) => setSelectedItem(row)}
                />
                </div>
            )}
          </div>
        </div>
      </DndProvider>

      <RightDrawer
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.id || "Shipment Detail"}
        description="Delivery Logistics & Chain of Custody"
        footer={
            <div className="flex gap-3">
                <B.Button variant="outline" size="md" className="flex-1">Assign Driver</B.Button>
                <B.Button variant="primary" size="md" className="flex-1">Print Gate Pass</B.Button>
            </div>
        }
      >
        {selectedItem && (
          <div className="space-y-8">
            <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex items-center gap-6">
                <div className="h-16 w-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-900 shadow-sm">
                   <Truck size={32} />
                </div>
                <div>
                   <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{selectedItem.customer}</h3>
                   <p className="text-[10px] font-black uppercase tracking-widest text-blue-500 mt-1">LOGISTICS_NODE: {selectedItem.id}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-6 bg-white border border-slate-100 rounded-3xl">
                   <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Net Weight</span>
                   <p className="text-lg font-black text-slate-900">{selectedItem.weight}</p>
                </div>
                <div className={`p-6 border rounded-3xl ${selectedItem.priority === 'high' ? 'bg-red-50 border-red-100' : 'bg-white border-slate-100'}`}>
                   <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Priority</span>
                   <p className={`text-lg font-black ${selectedItem.priority === 'high' ? 'text-red-600' : 'text-slate-900 uppercase'}`}>{selectedItem.priority}</p>
                </div>
            </div>

            <div className="space-y-4">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Destination Context</h4>
               <div className="p-8 bg-white border border-slate-100 rounded-[2.5rem] space-y-6">
                  <div className="flex items-start gap-4">
                     <MapPin size={20} className="text-blue-500 mt-1 shrink-0" />
                     <p className="text-sm font-bold text-slate-700 leading-relaxed">{selectedItem.address}</p>
                  </div>
                  <div className="flex items-center gap-4">
                     <Phone size={20} className="text-emerald-500 shrink-0" />
                     <p className="text-sm font-black text-slate-900 tracking-wider">0917-888-2234</p>
                  </div>
               </div>
            </div>
          </div>
        )}
      </RightDrawer>
    </DeviceGuard>
  );
}

const Column = ({ id, label, icon: Icon, color, items, onMove, onSelect }: any) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'card',
    drop: (item: any) => onMove(item.id, id),
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }), [id, onMove]);

  return (
    <div 
      ref={drop as any}
      className={`flex flex-col h-full rounded-[3rem] transition-all duration-300 ${
        isOver ? 'bg-blue-50 border-2 border-dashed border-blue-200 shadow-inner' : 'bg-slate-100/40'
      }`}
    >
      <div className="p-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
           <div className={`h-12 w-12 rounded-2xl bg-white flex items-center justify-center shadow-lg shadow-slate-200/50 ${color}`}>
              <Icon size={24} />
           </div>
           <div>
              <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-900">{label}</h2>
              <p className="text-[10px] font-bold text-blue-500/60 uppercase tracking-tighter mt-0.5">{items.length} ACTIVE</p>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 pt-0 custom-scrollbar space-y-4">
        {items.map((item: any) => (
          <Card key={item.id} item={item} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
};

const Card = ({ item, onSelect }: { item: DeliveryItem, onSelect: (i: DeliveryItem) => void }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'card',
    item: { id: item.id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }), [item.id]);

  return (
    <div 
      ref={drag as any}
      onClick={() => onSelect(item)}
      className={`bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm cursor-grab active:cursor-grabbing hover:border-blue-400 hover:shadow-xl transition-all group ${
        isDragging ? 'opacity-20 scale-95' : 'opacity-100'
      }`}
    >
       <div className="flex justify-between items-start mb-4">
          <div className="flex flex-col">
             <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{item.id}</span>
             <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight line-clamp-1">{item.customer}</h3>
          </div>
          {item.priority === 'high' && (
             <div className="px-2 py-0.5 rounded-full bg-red-100 text-[8px] font-black text-red-600 uppercase tracking-widest">URGENT</div>
          )}
       </div>

       <div className="flex items-start gap-2 mb-6">
          <MapPin size={12} className="text-slate-300 mt-1 shrink-0" />
          <p className="text-[10px] font-medium text-slate-500 line-clamp-2 leading-relaxed">{item.address}</p>
       </div>

       <div className="flex items-center justify-between pt-4 border-t border-slate-50">
          <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400">
             <PackageCheck size={14} />
             {item.weight}
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-black uppercase text-blue-500">
             Details
             <ChevronRight size={12} />
          </div>
       </div>
    </div>
  );
};
