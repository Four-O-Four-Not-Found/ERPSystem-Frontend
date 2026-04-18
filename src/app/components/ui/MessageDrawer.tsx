import React from 'react';
import { 
  MessageSquare, 
  Send, 
  User, 
  Clock, 
  CheckCheck,
  Search,
  AlertCircle
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import SlidePanel from "./SlidePanel";

interface Message {
  id: string;
  sender: string;
  content: string;
  time: string;
  status: 'read' | 'unread' | 'sent';
  type: 'supplier' | 'customer' | 'system';
}

interface MessageDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const MessageDrawer: React.FC<MessageDrawerProps> = ({ isOpen, onClose }) => {
  const [activeFilter, setActiveFilter] = React.useState<'all' | 'suppliers' | 'alerts'>('all');

  const mockMessages: Message[] = [
    { id: '1', sender: 'Industrial Hardware', content: 'Voucher VCH-1002 has been dispatched. Est arrival Oct 26.', time: '10:45 AM', status: 'unread', type: 'supplier' },
    { id: '2', sender: 'Global Electronics', content: 'Inventory low for Capacitor X-10. Suggest immediate restock.', time: 'Yesterday', status: 'read', type: 'system' },
    { id: '3', sender: 'Metro Steel Co.', content: 'Revised pricing for Q4 is now available in the catalog.', time: '2 days ago', status: 'read', type: 'supplier' },
  ];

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
            {mockMessages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`p-5 rounded-3xl border transition-all cursor-pointer ${
                    msg.status === 'unread' ? 'bg-white border-blue-100 shadow-xl shadow-blue-50/50 ring-1 ring-blue-50' : 'bg-slate-50/50 border-slate-100 opacity-80'
                  }`}
                >
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                                msg.type === 'supplier' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                            }`}>
                                {msg.type === 'supplier' ? <MessageSquare size={18} /> : <AlertCircle size={18} />}
                            </div>
                            <div>
                                <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight">{msg.sender}</h4>
                                <div className="flex items-center gap-2">
                                    <Clock size={10} className="text-slate-400" />
                                    <span className="text-[9px] font-medium text-slate-400 uppercase">{msg.time}</span>
                                </div>
                            </div>
                        </div>
                        {msg.status === 'unread' && (
                            <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_blue]" />
                        )}
                    </div>
                    
                    <p className="text-xs font-medium text-slate-600 leading-relaxed mb-4">
                        {msg.content}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">
                             Ref: Node-Dispatch
                        </span>
                        <div className="flex items-center gap-1 text-blue-500">
                            <span className="text-[9px] font-black uppercase tracking-widest">Reply</span>
                            <Send size={10} />
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {/* Quick Send (Persistent) */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-md border-t border-slate-100">
            <div className="relative group">
                <input 
                    placeholder="Broadcast to floor staff..." 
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
