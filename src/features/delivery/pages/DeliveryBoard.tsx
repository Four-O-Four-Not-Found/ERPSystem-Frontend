import React, { useState, useEffect } from 'react';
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
  CheckCircle
} from "lucide-react";
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { motion, useMotionValue, useTransform } from "framer-motion";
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
    <DeviceGuard allowed="any">
      <DndProvider backend={HTML5Backend}>
        <div className="h-full flex flex-col bg-slate-50 p-4 lg:p-8 pt-4 pb-24">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-6">
                <div className="flex bg-slate-200/50 p-1.5 rounded-2xl gap-1 border border-slate-200 shadow-sm w-full lg:w-auto">
                    <button 
                      onClick={() => setActiveView('sales')}
                      className={cn(
                        "flex-1 lg:px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        activeView === 'sales' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
                      )}
                    >
                        Sales
                    </button>
                    <button 
                      onClick={() => setActiveView('procurement')}
                      className={cn(
                        "flex-1 lg:px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        activeView === 'procurement' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
                      )}
                    >
                        Procurement
                    </button>
                </div>
            </div>
            
            <div className="flex gap-4">
                  <div className="flex flex-1 lg:flex-none bg-slate-200/50 p-1.5 rounded-2xl gap-1 border border-slate-200 shadow-sm">
                    <button 
                      onClick={() => setViewMode('kanban')}
                      className={cn(
                        "flex-1 lg:p-2 rounded-xl transition-all flex items-center justify-center",
                        viewMode === 'kanban' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      )}
                    >
                        <LayoutGrid size={18} />
                    </button>
                    <button 
                      onClick={() => setViewMode('table')}
                      className={cn(
                        "flex-1 lg:p-2 rounded-xl transition-all flex items-center justify-center",
                        viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                      )}
                    >
                        <List size={18} />
                    </button>
                  </div>
            </div>
          </div>

          <UniversalTableHeader 
            searchTerm={searchQuery}
            onSearchChange={setSearchQuery}
            showAdd={false}
            searchPlaceholder="Filter logistics..."
          />

          <div className="mt-6 flex-1 overflow-hidden min-h-0">
            {isMobile ? (
              <div className="h-full overflow-y-auto space-y-4 pr-1">
                 <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Swipe Left/Right to Update</span>
                 </div>
                 {currentItems.map(item => (
                   <SwipeableCard 
                     key={item.id} 
                     item={item} 
                     onSelect={setSelectedItem}
                     onUpdate={handleUpdateStatus}
                   />
                 ))}
              </div>
            ) : (
                viewMode === 'kanban' ? (
                    <div className="h-full grid grid-cols-3 gap-8">
                    {COLUMNS.map(col => (
                        <Column 
                            key={col.id} 
                            id={col.id} 
                            label={activeView === 'procurement' && col.id === 'delivered' ? 'Received' : col.label} 
                            icon={col.icon} 
                            color={col.color}
                            items={currentItems.filter(i => i.status === col.id)}
                            onMove={handleUpdateStatus}
                            onSelect={setSelectedItem}
                        />
                    ))}
                    </div>
                ) : (
                    <div className="h-full flex flex-col bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
                    <DataTable 
                        data={currentItems}
                        columns={[
                        { header: "Shipment ID", accessorKey: "id" },
                        { header: "Customer / Supplier", accessorKey: "customer" },
                        { header: "Status", accessorKey: "status" },
                        { header: "Priority", accessorKey: "priority" }
                        ]}
                        onRowClick={(row) => setSelectedItem(row)}
                    />
                    </div>
                )
            )}
          </div>
        </div>
      </DndProvider>

      <RightDrawer
        isOpen={!!selectedItem}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.id || "Shipment Detail"}
        description="Delivery Logistics Context"
        footer={
            <div className="flex gap-3 w-full">
                <B.Button variant="outline" className="flex-1">Assign Driver</B.Button>
                <B.Button variant="primary" className="flex-1">Print Pass</B.Button>
            </div>
        }
      >
        {selectedItem && (
          <div className="space-y-6">
            <div className="p-6 bg-slate-50 rounded-3xl flex items-center gap-4">
                <Truck size={24} className="text-slate-400" />
                <div>
                   <h3 className="text-sm font-black text-slate-900 uppercase">{selectedItem.customer}</h3>
                   <p className="text-[10px] font-bold text-slate-400">{selectedItem.address}</p>
                </div>
            </div>
          </div>
        )}
      </RightDrawer>
    </DeviceGuard>
  );
}

const SwipeableCard = ({ item, onSelect, onUpdate }: any) => {
  const x = useMotionValue(0);
  const background = useTransform(x, [-100, 0, 100], ["#ef4444", "#ffffff", "#10b981"]);

  const handleDragEnd = (_: any, info: any) => {
    if (info.offset.x > 100) {
      onUpdate(item.id, 'delivered');
    } else if (info.offset.x < -100) {
      // Incident logic
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-slate-200">
      <motion.div 
        className="absolute inset-0 flex items-center justify-between px-8 text-white font-black uppercase text-[10px] tracking-widest"
        style={{ background }}
      >
        <div className="flex items-center gap-2">
           <CheckCircle size={20} />
           Delivered
        </div>
        <div className="flex items-center gap-2">
           Issue
           <AlertCircle size={20} />
        </div>
      </motion.div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -100, right: 100 }}
        style={{ x }}
        onDragEnd={handleDragEnd}
        onClick={() => onSelect(item)}
        className="relative z-10 bg-white p-6 border-b border-slate-100 active:scale-[0.98] transition-all"
      >
         <div className="flex justify-between items-start mb-2">
            <div>
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.id}</span>
               <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter line-clamp-1">{item.customer}</h3>
            </div>
            <B.Badge variant={item.status === 'delivered' ? 'success' : item.status === 'transit' ? 'info' : 'default'}>
               {item.status}
            </B.Badge>
         </div>
         <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 mt-2">
            <MapPin size={14} className="text-blue-500" />
            <span className="truncate">{item.address}</span>
         </div>
      </motion.div>
    </div>
  );
};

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
      className={cn(
        "flex flex-col h-full rounded-[3rem] transition-all",
        isOver ? 'bg-blue-50 border-2 border-dashed border-blue-200' : 'bg-slate-100/40'
      )}
    >
      <div className="p-6 flex items-center gap-4">
         <div className={cn("h-10 w-10 rounded-xl bg-white flex items-center justify-center shadow-sm", color)}>
            <Icon size={20} />
         </div>
         <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-900">{label}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pt-0 space-y-3">
        {items.map((item: any) => (
          <BoardCard key={item.id} item={item} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
};

const BoardCard = ({ item, onSelect }: { item: DeliveryItem, onSelect: (i: DeliveryItem) => void }) => {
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
      className={cn(
        "bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm cursor-grab active:cursor-grabbing hover:border-blue-400 transition-all",
        isDragging && "opacity-20"
      )}
    >
       <div className="flex justify-between items-start mb-3 text-left">
          <div className="flex flex-col">
             <span className="text-[8px] font-black uppercase text-slate-400 mb-1">{item.id}</span>
             <h3 className="text-[11px] font-black text-slate-900 uppercase line-clamp-1">{item.customer}</h3>
          </div>
       </div>
       <div className="flex items-start gap-2 text-[10px] font-medium text-slate-500">
          <MapPin size={10} className="mt-0.5 shrink-0" />
          <p className="line-clamp-1">{item.address}</p>
       </div>
    </div>
  );
};
