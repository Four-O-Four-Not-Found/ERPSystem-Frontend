import { Calendar, User, Truck, Store, ArrowUpDown } from "lucide-react";
import * as S from "../TransactionHistory.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

import { TransactionTableProps } from "./TransactionTable.types";

const TransactionTable = ({
  transactions,
  selectedId,
  onSelect,
  staffInformation,
  headerAction,
}: TransactionTableProps & { headerAction?: React.ReactNode }) => {
  return (
    <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden border-t-4 border-t-blue-600">
      {headerAction && (
        <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
            <div>
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Transaction Log</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Real-time ledger of all terminal operations.</p>
            </div>
            {headerAction}
        </div>
      )}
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
                    {new Date(transaction.date_time).toLocaleString()}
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
