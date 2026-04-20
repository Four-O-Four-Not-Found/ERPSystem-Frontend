import React from 'react';
import { 
  MessageSquare, 
  Send, 
  User, 
  Clock, 
  CheckCheck,
  Search,
  AlertCircle,
  Loader2,
  Bell
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import SlidePanel from "./SlidePanel";
import { useGetSupplierMessagesQuery } from "../../../features/suppliers/api/supplierApi";
import { useGetNotificationsQuery, useMarkAsReadMutation } from "../../../core/api/notificationApi";

interface MessageDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const MessageDrawer: React.FC<MessageDrawerProps> = ({ isOpen, onClose }) => {
  const [activeFilter, setActiveFilter] = React.useState<'all' | 'suppliers' | 'alerts'>('all');
  
  // Real API integration
  const { data: supplierMessages = [], isLoading: isSuppliersLoading } = useGetSupplierMessagesQuery(1, { 
    skip: !isOpen 
  });

  const { data: systemNotifications = [], isLoading: isNotificationsLoading } = useGetNotificationsQuery(undefined, {
    skip: !isOpen
  });

  const [markAsRead] = useMarkAsReadMutation();

  const isLoading = isSuppliersLoading || isNotificationsLoading;

  const filteredMessages = React.useMemo(() => {
    if (activeFilter === 'suppliers') return supplierMessages;
    if (activeFilter === 'alerts') return systemNotifications;
    // Combine for 'all'
    const combined = [
        ...supplierMessages.map((m: any) => ({ ...m, source: 'supplier' })),
        ...systemNotifications.map((n: any) => ({ 
            id: n.notification_id,
            isRead: n.is_read,
            type: n.type,
            senderName: "System",
            sentAt: n.created_at,
            content: n.message,
            title: n.title,
            source: 'system',
            linkTo: n.link_to
        }))
    ];
    return combined.sort((a, b) => new Date(b.sentAt || b.created_at).getTime() - new Date(a.sentAt || a.created_at).getTime());
  }, [activeFilter, supplierMessages, systemNotifications]);

  return (
    <SlidePanel 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Communication Hub"
      description="Unified message stream from partners and system nodes."
    >
      <div className="flex flex-col h-full bg-slate-50/30">
        {/* Filter Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl gap-1 mb-6 border border-slate-200">
            {['all', 'suppliers', 'alerts'].map((f) => (
                <button 
                  key={f}
                  onClick={() => setActiveFilter(f as any)}
                  className={`flex-1 py-2 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${
                    activeFilter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                    {f}
                </button>
            ))}
        </div>

        {/* Message Stream */}
        <div className="flex-1 space-y-4 overflow-y-auto no-scrollbar pb-24">
            {isLoading ? (
                <div className="flex flex-col items-center justify-center h-40 opacity-40">
                    <Loader2 className="animate-spin mb-2" size={24} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Hydrating Stream...</span>
                </div>
            ) : filteredMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 opacity-20 grayscale">
                    <MessageSquare size={48} className="mb-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">No Incoming Transmissions</span>
                </div>
            ) : (
                filteredMessages.map((msg: any) => (
                    <div 
                      key={msg.id} 
                      onClick={() => !msg.isRead && msg.source === 'system' && markAsRead(msg.id)}
                      className={`p-5 rounded-3xl border transition-all cursor-pointer ${
                        !msg.isRead ? 'bg-white border-blue-100 shadow-xl shadow-blue-50/50 ring-1 ring-blue-50' : 'bg-slate-50/50 border-slate-100 opacity-80'
                      }`}
                    >
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                                    msg.source === 'supplier' ? 'bg-blue-50 text-blue-600' : 'bg-indigo-50 text-indigo-600'
                                }`}>
                                    {msg.source === 'supplier' ? <MessageSquare size={18} /> : <Bell size={18} />}
                                </div>
                                <div className="max-w-[150px]">
                                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight truncate">{msg.senderName || msg.title || "Unknown"}</h4>
                                    <div className="flex items-center gap-2">
                                        <Clock size={10} className="text-slate-400" />
                                        <span className="text-[9px] font-medium text-slate-400 uppercase">
                                          {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            {!msg.isRead && (
                                <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_blue]" />
                            )}
                        </div>
                        
                        <p className="text-xs font-medium text-slate-600 leading-relaxed mb-4">
                            {msg.content}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">
                                 {msg.source === 'system' ? `Ref: ${msg.type}` : `Ref: Node-Supplier`}
                            </span>
                            {msg.source === 'supplier' ? (
                                <div className="flex items-center gap-1 text-blue-500">
                                    <span className="text-[9px] font-black uppercase tracking-widest">Reply</span>
                                    <Send size={10} />
                                </div>
                            ) : msg.linkTo && (
                                <div className="flex items-center gap-1 text-indigo-500">
                                    <span className="text-[9px] font-black uppercase tracking-widest">View Details</span>
                                    <Send size={10} />
                                </div>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>

        {/* Quick Send (Persistent) */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-md border-t border-slate-100">
            <div className="relative group">
                <input 
                    placeholder="Broadcast to partner node..." 
                    className="w-full h-14 pl-6 pr-14 rounded-2xl bg-slate-100 border-none text-xs font-medium focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-200">
                    <Send size={16} />
                </button>
            </div>
        </div>
      </div>
    </SlidePanel>
  );
};

export default MessageDrawer;
