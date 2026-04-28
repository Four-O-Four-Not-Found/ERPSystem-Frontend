import React from 'react';
import {
	faTruck,
	faCircleCheck,
	faPlus,
	faEllipsisVertical,
	faLayerGroup,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as B from "../../../core/styles/BaseComponents.styles";

interface PurchaseOrder {
  id: string;
  supplier_name: string;
  total_amount: number;
  status: 'pending' | 'received';
  date: string;
  item_count: number;
}

interface POColumnProps {
  title: string;
  status: PurchaseOrder['status'];
  orders: PurchaseOrder[];
  icon: React.ReactNode;
  colorClass: string;
  onCardClick: (id: string) => void;
}

const POColumn: React.FC<POColumnProps> = ({ title, status, orders, icon, colorClass, onCardClick }) => {
  return (
    <div className="flex flex-col w-full h-[600px] bg-slate-50/50 rounded-2xl border border-slate-100 flex-shrink-0">
      {/* Column Header */}
      <div className="p-4 flex items-center justify-between border-b border-white/50">
        <div className="flex items-center gap-3">
          <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${colorClass}`}>
            {icon}
          </div>
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">{title}</h3>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{orders.length} ACTIVE BATCHES</p>
          </div>
        </div>
        <button className="h-8 w-8 rounded-lg hover:bg-white transition-colors flex items-center justify-center text-slate-300">
          <FontAwesomeIcon icon={faPlus} style={{ fontSize: "16px" }} />
        </button>
      </div>

      {/* Cards Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {orders.map((po) => (
          <div 
            key={po.id} 
            onClick={() => onCardClick(po.id)}
            className="group relative bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-300 transition-all cursor-pointer active:scale-[0.98]"
          >
             <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] font-black text-slate-900 uppercase bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                  {po.id}
                </span>
                <button className="text-slate-200 group-hover:text-slate-400 transition-colors">
                  <FontAwesomeIcon icon={faEllipsisVertical} style={{ fontSize: "14px" }} />
                </button>
             </div>

             <h4 className="text-xs font-black text-slate-900 mb-1 truncate">{po.supplier_name}</h4>
             <div className="flex items-center gap-2 mb-4">
                <FontAwesomeIcon icon={faLayerGroup} style={{ fontSize: "12px" }} className="text-slate-300" />
                <span className="text-[10px] font-medium text-slate-400">{po.item_count} Items Manifested</span>
             </div>

             <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Value</span>
                  <span className="text-xs font-black text-slate-900">₱{(po.total_amount ?? 0).toLocaleString()}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Lead</span>
                  <span className="text-xs font-black text-emerald-600">4d</span>
                </div>
             </div>

             {/* Progress indicator at bottom */}
             <div className="absolute bottom-0 left-4 right-4 h-1 rounded-full bg-slate-50 overflow-hidden transform translate-y-1/2">
                <div className={`h-full opacity-50 ${
                  status === 'received' ? 'bg-emerald-500 w-full' : 'bg-blue-500 w-1/2'
                }`} />
             </div>
          </div>
        ))}
        
        {orders.length === 0 && (
          <div className="h-32 rounded-2xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center">
            <p className="text-[9px] font-black uppercase tracking-widest text-slate-200">Empty Queue</p>
          </div>
        )}
      </div>
    </div>
  );
};

interface POKanbanBoardProps {
  orders: PurchaseOrder[];
  onOrderClick: (id: string) => void;
}

const POKanbanBoard: React.FC<POKanbanBoardProps> = ({ orders, onOrderClick }) => {
  const columns: { title: string; status: PurchaseOrder['status']; icon: any; color: string }[] = [
    { title: 'Pending', status: 'pending', icon: <FontAwesomeIcon icon={faTruck} style={{ fontSize: "16px" }} />, color: 'bg-blue-50 text-blue-600 border border-blue-100' },
    { title: 'Received', status: 'received', icon: <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: "16px" }} />, color: 'bg-emerald-50 text-emerald-600 border border-emerald-100' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full pb-8">
      {columns.map((col) => (
        <POColumn
          key={col.status}
          title={col.title}
          status={col.status}
          icon={col.icon}
          colorClass={col.color}
          orders={orders.filter(o => o.status === col.status)}
          onCardClick={onOrderClick}
        />
      ))}
    </div>
  );
};

export default POKanbanBoard;
