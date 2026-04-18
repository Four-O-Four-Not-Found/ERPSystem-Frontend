import React, { useState } from 'react';
import { 
  Truck, 
  MapPin, 
  Phone, 
  PackageCheck, 
  Clock, 
  ChevronRight,
  Navigation,
  CheckCircle2
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import { useGetActiveDeliveriesQuery, useUpdateDeliveryStatusMutation, DeliveryTicket } from "../api/deliveryApi";

export default function DeliveryBoard() {
  const { data: tickets = [], isLoading } = useGetActiveDeliveriesQuery();
  const [updateStatus] = useUpdateDeliveryStatusMutation();
  const [activeTab, setActiveTab] = useState<'pending' | 'transit' | 'delivered'>('pending');

  const filteredTickets = tickets.filter(t => t.status === activeTab);

  const mockTickets: DeliveryTicket[] = [
    { order_id: 'ORD-5501', customer: 'Janine Doe', address: '123 Aurora Blvd, QC', phone: '09171234567', status: 'pending', priority: 'express' },
    { order_id: 'ORD-5502', customer: 'Roberto San', address: 'Bypass Rd, Depot Area', phone: '09187654321', status: 'transit', priority: 'normal', assigned_driver: 'Leo' },
    { order_id: 'ORD-5503', customer: 'Sari-Sari Store A', address: 'Kamuning St, QC', phone: '09199998888', status: 'delivered', priority: 'normal' },
  ];

  const currentTickets = tickets.length > 0 ? filteredTickets : mockTickets.filter(t => t.status === activeTab);

  return (
    <DeviceGuard allowed="mobile">
      <B.PageContainer className="p-0 bg-slate-50 min-h-screen">
        {/* Mobile Header */}
        <div className="pt-12 px-6 pb-6 bg-white border-b border-slate-200">
           <h1 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-1">Logistics <span className="text-blue-600">Hub</span></h1>
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dispatch Node-04 // Real-time Tracking</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-2 bg-white border-b border-slate-200 sticky top-0 z-10 overflow-x-auto no-scrollbar">
            {[
                { id: 'pending', label: 'Dispatch', icon: Clock },
                { id: 'transit', label: 'Transit', icon: Navigation },
                { id: 'delivered', label: 'History', icon: CheckCircle2 }
            ].map((tab) => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all whitespace-nowrap ${
                    activeTab === tab.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'
                  }`}
                >
                    <tab.icon size={16} />
                    <span className="text-xs font-black uppercase tracking-widest">{tab.label}</span>
                </button>
            ))}
        </div>

        {/* Tickets Stream */}
        <div className="p-4 space-y-4 pb-24">
            {isLoading ? (
                <div className="py-20 text-center text-xs font-black uppercase text-slate-300">Synchronizing...</div>
            ) : currentTickets.length === 0 ? (
                <div className="py-20 text-center">
                    <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                         <Truck size={32} />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400">No active tickets in this queue</p>
                </div>
            ) : (
                currentTickets.map((ticket) => (
                    <div key={ticket.order_id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm relative overflow-hidden active:scale-[0.98] transition-all">
                        {ticket.priority === 'express' && (
                            <div className="absolute top-0 right-0 p-1 bg-red-600 rounded-bl-xl">
                                <span className="text-[8px] font-black text-white uppercase px-2">Express</span>
                            </div>
                        )}
                        
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">{ticket.customer}</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{ticket.order_id}</p>
                            </div>
                            <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                <Truck size={18} />
                            </div>
                        </div>

                        <div className="space-y-3 mb-6">
                            <div className="flex items-start gap-3">
                                <MapPin size={16} className="text-blue-500 mt-0.5" />
                                <p className="text-xs font-medium text-slate-600 leading-relaxed">{ticket.address}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone size={16} className="text-emerald-500" />
                                <p className="text-xs font-bold text-slate-900">{ticket.phone}</p>
                            </div>
                        </div>

                        {activeTab === 'pending' && (
                            <button 
                                onClick={() => updateStatus({ order_id: ticket.order_id, status: 'transit' })}
                                className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-slate-200 flex items-center justify-center gap-2"
                            >
                                Dispatch Order
                                <ChevronRight size={14} />
                            </button>
                        )}

                        {activeTab === 'transit' && (
                            <button 
                                onClick={() => updateStatus({ order_id: ticket.order_id, status: 'delivered' })}
                                className="w-full py-4 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-100 flex items-center justify-center gap-2"
                            >
                                Mark as Delivered
                                <PackageCheck size={14} />
                            </button>
                        )}

                        {activeTab === 'delivered' && (
                           <div className="flex items-center justify-center py-2 gap-2 text-emerald-600 opacity-50">
                               <PackageCheck size={14} />
                               <span className="text-[10px] font-black uppercase tracking-widest">Handed to Recipient</span>
                           </div>
                        )}
                    </div>
                ))
            )}
        </div>
      </B.PageContainer>
    </DeviceGuard>
  );
}
