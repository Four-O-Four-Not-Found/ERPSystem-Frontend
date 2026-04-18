import React, { useState } from 'react';
import { 
  Truck, 
  MapPin, 
  Phone, 
  PackageCheck, 
  Clock, 
  Navigation,
  CheckCircle2,
  MoreVertical,
  Calendar,
  AlertCircle,
  ChevronRight
} from "lucide-react";
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { DataTable, Column as TableColumn } from "../../../app/components/ui/DataTable";
import * as B from "../../../core/styles/BaseComponents.styles";
import { LayoutGrid, List } from "lucide-react";

interface DeliveryItem {
  id: string;
  customer: string;
  address: string;
  status: 'pending' | 'transit' | 'delivered';
  priority: 'high' | 'normal';
  weight: string;
}

const COLUMNS = [
  { id: 'pending', label: 'Queued for Dispatch', icon: Clock, color: 'text-slate-400' },
  { id: 'transit', label: 'In Transit / Logistics', icon: Navigation, color: 'text-blue-500' },
  { id: 'delivered', label: 'Successfully Delivered', icon: CheckCircle2, color: 'text-emerald-500' },
];

export default function DeliveryBoard() {
  const [activeView, setActiveView] = useState<'sales' | 'procurement'>('sales');
  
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

  const currentItems = activeView === 'sales' ? salesItems : poItems;

  return (
    <DeviceGuard allowed="desktop">
      <DndProvider backend={HTML5Backend}>
        <div className="h-full flex flex-col bg-slate-50">
          <div className="p-8 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-8">
                <div>
                   <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-1">Dispatch <span className="text-blue-600">Control</span></h1>
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node-Logistics-01 // Real-time Operations</p>
                </div>

                <div className="flex bg-slate-200/50 p-1 rounded-2xl gap-1 border border-slate-200">
                    <button 
                      onClick={() => setActiveView('sales')}
                      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeView === 'sales' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                        Sales Deliveries
                    </button>
                    <button 
                      onClick={() => setActiveView('procurement')}
                      className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeView === 'procurement' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                        Purchase Orders
                    </button>
                </div>
            </div>
            <div className="flex gap-4">
                  <div className="flex bg-slate-200/50 p-1 rounded-2xl gap-1 border border-slate-200">
                    <button 
                      onClick={() => setViewMode('kanban')}
                      className={`p-2 rounded-xl transition-all ${
                        viewMode === 'kanban' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      }`}
                      title="Kanban Board"
                    >
                        <LayoutGrid size={18} />
                    </button>
                    <button 
                      onClick={() => setViewMode('table')}
                      className={`p-2 rounded-xl transition-all ${
                        viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      }`}
                      title="Table View"
                    >
                        <List size={18} />
                    </button>
                  </div>
                  <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-slate-200 text-slate-900 shadow-sm hover:bg-slate-50 transition-all">
                    <Calendar size={16} className="text-blue-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Schedule Map</span>
                  </button>
            </div>
          </div>

          {viewMode === 'kanban' ? (
            <div className="flex-1 grid grid-cols-3 gap-8 p-8 overflow-hidden">
               {COLUMNS.map(col => (
                 <Column 
                    key={col.id} 
                    id={col.id} 
                    label={activeView === 'procurement' && col.id === 'delivered' ? 'Received at Warehouse' : col.label} 
                    icon={col.icon} 
                    color={col.color}
                    items={currentItems.filter(i => i.status === col.id)}
                    onMove={moveCard}
                    onSelect={setSelectedItem}
                 />
               ))}
            </div>
          ) : (
            <div className="flex-1 p-8 overflow-hidden flex flex-col">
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
                    sortable: true,
                    cell: ({ row }) => (
                      <div className="text-xs font-black text-slate-900 uppercase tracking-tight">{row.customer}</div>
                    )
                  },
                  {
                    header: "Logistics Status",
                    accessorKey: "status",
                    sortable: true,
                    cell: ({ row }) => {
                      const col = COLUMNS.find(c => c.id === row.status);
                      const Icon = col?.icon || Clock;
                      return (
                        <B.Badge variant={row.status === 'delivered' ? 'success' : row.status === 'transit' ? 'info' : 'default'}>
                          <Icon size={12} />
                          {row.status}
                        </B.Badge>
                      );
                    }
                  },
                  {
                    header: "Weight",
                    accessorKey: "weight",
                    cell: ({ row }) => <span className="text-[11px] font-bold text-slate-500">{row.weight}</span>
                  },
                  {
                    header: "Priority",
                    accessorKey: "priority",
                    sortable: true,
                    cell: ({ row }) => (
                      <B.Badge variant={row.priority === 'high' ? 'danger' : 'default'}>
                        {row.priority}
                      </B.Badge>
                    )
                  },
                  {
                    header: "Destination",
                    accessorKey: "address",
                    cell: ({ row }) => <span className="text-[10px] font-medium text-slate-400 line-clamp-1">{row.address}</span>
                  }
                ]}
                onRowClick={(row) => setSelectedItem(row)}
                searchPlaceholder="Search shipmets..."
                className="border-t-4 border-t-blue-600"
              />
            </div>
          )}
        </div>
      </DndProvider>

      {/* Details Drawer (Progressive Disclosure) */}
      <RightDrawer
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.id || ""}
        description="Shipment Detail & Chain of Custody"
      >
        {selectedItem && (
          <div className="space-y-8">
            <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center gap-6">
                <div className="h-16 w-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-900 shadow-sm">
                   <Truck size={32} />
                </div>
                <div>
                   <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{selectedItem.customer}</h3>
                   <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">Node-Fulfillment-Active</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-5 bg-white border border-slate-100 rounded-3xl">
                   <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Total Weight</span>
                   <p className="text-lg font-black text-slate-900">{selectedItem.weight}</p>
                </div>
                <div className={`p-5 border rounded-3xl ${selectedItem.priority === 'high' ? 'bg-red-50 border-red-100' : 'bg-white border-slate-100'}`}>
                   <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">Priority Tier</span>
                   <p className={`text-lg font-black ${selectedItem.priority === 'high' ? 'text-red-600' : 'text-slate-900 uppercase'}`}>{selectedItem.priority}</p>
                </div>
            </div>

            <div className="space-y-3">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Logistics Information</h4>
               <div className="p-6 bg-white border border-slate-100 rounded-[2rem] space-y-4">
                  <div className="flex items-start gap-4">
                     <MapPin size={18} className="text-blue-500 mt-1" />
                     <p className="text-sm font-bold text-slate-700">{selectedItem.address}</p>
                  </div>
                  <div className="flex items-center gap-4">
                     <Phone size={18} className="text-emerald-500" />
                     <p className="text-sm font-black text-slate-900">0917-888-2234</p>
                  </div>
               </div>
            </div>

            <button className="w-full py-6 rounded-[2rem] bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-200">
               Generate Gate Pass
            </button>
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
      className={`flex flex-col h-full rounded-[2.5rem] transition-colors ${
        isOver ? 'bg-blue-50/50 outline-2 outline-dashed outline-blue-200' : 'bg-slate-100/50'
      }`}
    >
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
           <div className={`h-10 w-10 rounded-xl bg-white flex items-center justify-center shadow-sm ${color}`}>
              <Icon size={20} />
           </div>
           <div>
              <h2 className="text-xs font-black uppercase tracking-widest text-slate-900">{label}</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{items.length} Shipments</p>
           </div>
        </div>
        <MoreVertical size={16} className="text-slate-400" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4">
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
      className={`bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm cursor-grab active:cursor-grabbing transition-all hover:border-blue-400 hover:shadow-xl group ${
        isDragging ? 'opacity-20 grayscale scale-95' : 'opacity-100'
      }`}
    >
       <div className="flex justify-between items-start mb-4">
          <div className="flex flex-col">
             <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{item.id}</span>
             <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-tight line-clamp-1">{item.customer}</h3>
          </div>
          {item.priority === 'high' && (
             <div className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_red]" />
          )}
       </div>

       <div className="flex items-start gap-2 mb-6">
          <MapPin size={12} className="text-slate-300 mt-0.5" />
          <p className="text-[10px] font-medium text-slate-500 line-clamp-2 leading-relaxed">{item.address}</p>
       </div>

       <div className="flex items-center justify-between pt-4 border-t border-slate-50 text-[10px] font-black uppercase tracking-widest">
          <div className="flex items-center gap-1.5 text-slate-400">
             <PackageCheck size={14} />
             {item.weight}
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500">
             Details
             <ChevronRight size={10} />
          </div>
       </div>
    </div>
  );
};
