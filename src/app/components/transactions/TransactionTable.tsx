import { Calendar, User, Truck, Store, ArrowUpDown, Search } from "lucide-react";
import * as S from "../TransactionHistory.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

import { TransactionTableProps } from "./TransactionTable.types";

interface ExtendedTransactionTableProps extends TransactionTableProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  filterType: string;
  setFilterType: (val: string) => void;
  onOpenTaxModal?: () => void;
}

const TransactionTable = ({
  transactions,
  selectedId,
  onSelect,
  staffInformation,
  searchQuery,
  setSearchQuery,
  filterType,
  setFilterType,
  onOpenTaxModal,
}: ExtendedTransactionTableProps) => {
  return (
    <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden border-t-4 border-t-blue-600">
      <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <B.Input 
              placeholder="Filter by Order ID or Cashier..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-[11px] font-bold border-slate-200 bg-white"
            />
          </div>
          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-blue-400 cursor-pointer"
          >
            <option value="all">Every Channel</option>
            <option value="instore">In-Store Only</option>
            <option value="delivery">Deliveries</option>
          </select>
        </div>
        
        <div className="flex items-center gap-2">
           <B.Button variant="outline" size="sm" className="h-9 gap-2 bg-white text-[10px] font-black uppercase tracking-widest" onClick={onOpenTaxModal}>
              Tax Config
           </B.Button>
        </div>
      </div>
      <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-gray-200">
      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-20 bg-gray-50/95 backdrop-blur-sm border-b border-gray-200">
          <tr>
            <th className="px-6 py-4 text-left">
               <button className="flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900">
                  Transaction ID
                  <ArrowUpDown size={12} className="opacity-30" />
               </button>
            </th>
            <th className="px-6 py-4 text-left">
               <button className="flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900">
                  Type
                  <ArrowUpDown size={12} className="opacity-30" />
               </button>
            </th>
            <th className="px-6 py-4 text-left">
               <button className="flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900">
                  Date & Time
                  <ArrowUpDown size={12} className="opacity-30" />
               </button>
            </th>
            <th className="px-6 py-4 text-left">
               <button className="flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900">
                  Cashier
                  <ArrowUpDown size={12} className="opacity-30" />
               </button>
            </th>
            <th className="px-6 py-4 text-right">
               <button className="flex items-center gap-1 ml-auto text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-900">
                  Amount
                  <ArrowUpDown size={12} className="opacity-30" />
               </button>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {transactions.map((transaction) => {
            const cashier = staffInformation.find((info) => info.staff_id === transaction.cashier_id);
            const isSelected = selectedId === transaction.id;
            
            return (
              <tr 
                key={transaction.id}
                onClick={() => onSelect(transaction.id)}
                className={`group cursor-pointer transition-all hover:bg-slate-50 ${isSelected ? 'bg-blue-50/50' : ''}`}
              >
                <td className="px-6 py-4">
                  <span className={`font-mono text-xs font-black transition-colors ${isSelected ? 'text-blue-600' : 'text-slate-900'}`}>
                    {transaction.id}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <B.Badge variant={transaction.type === "delivery" ? "info" : "success"}>
                      {transaction.type === "delivery" ? <Truck size={12} /> : <Store size={12} />}
                      {transaction.type}
                    </B.Badge>
                    {transaction.is_void && (
                      <B.Badge variant="danger">void</B.Badge>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-500">
                    {transaction.date_time ? new Date(transaction.date_time).toLocaleString() : "N/A"}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-black text-slate-700">
                    {cashier ? `${cashier.firstname} ${cashier.lastname}` : transaction.cashier_id}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className={`text-sm font-black transition-colors ${isSelected ? 'text-blue-600' : 'text-slate-900'}`}>
                    ₱ {(transaction.total / 100).toFixed(2)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </div>
  );
};

export default TransactionTable;
