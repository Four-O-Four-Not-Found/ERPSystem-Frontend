import React from 'react';
import { 
  Plus, 
  Search, 
  Download,
  Filter,
  ArrowDownRight,
  MoreHorizontal
} from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Transaction as FinanceTransaction } from "../api/financeApi";

export interface IExpenseLedgerProps {
  expenses: FinanceTransaction[];
  loading: boolean;
  isAdmin: boolean;
  onUpdateStatus?: (id: string | number, status: string) => void;
  onSelect?: (expense: FinanceTransaction) => void;
}

export default function ExpenseLedger({ expenses, loading, isAdmin, onUpdateStatus, onSelect }: IExpenseLedgerProps) {
  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Table Header / Actions */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <B.Input 
              placeholder="Search expenses (e.g. Meralco, Payroll)..." 
              className="pl-10 h-10 text-xs"
            />
          </div>
          <button className="h-10 px-4 rounded-xl border border-slate-200 bg-white text-slate-600 flex items-center gap-2 hover:bg-slate-50 transition-all font-bold text-xs">
            <Filter size={14} />
            Category
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button className="h-10 px-4 rounded-xl border border-slate-200 bg-white text-slate-600 flex items-center gap-2 hover:bg-slate-50 transition-all font-bold text-xs">
            <Download size={14} />
            Export
          </button>
          <button className="h-10 px-4 rounded-xl bg-slate-900 text-white flex items-center gap-2 hover:bg-slate-800 transition-all font-bold text-xs shadow-lg shadow-slate-200">
            <Plus size={14} />
            Add Custom Expense
          </button>
        </div>
      </div>

      {/* Grid Table */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Date & Time</th>
              <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Description</th>
              <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Category</th>
              <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Amount</th>
              <th className="text-left px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
              <th className="text-right px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((expense) => (
              <tr 
                key={expense.id} 
                className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                onClick={() => onSelect?.(expense)}
              >
                <td className="px-6 py-4">
                  <p className="text-xs font-bold text-slate-900">
                    {expense.date ? new Date(expense.date).toLocaleDateString() : "N/A"}
                  </p>
                  <p className="text-[10px] font-medium text-slate-400">
                    {expense.date ? new Date(expense.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "--:--"}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-slate-900 uppercase tracking-tight">{expense.description}</span>
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">ID: {expense.id}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase">
                    Utility
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5">
                    <ArrowDownRight size={14} className="text-rose-500" />
                    <span className="text-sm font-black text-rose-600">₱{parseFloat(expense.amount).toLocaleString()}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className={`h-1.5 w-1.5 rounded-full ${expense.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    <span className={`text-[10px] font-black uppercase tracking-widest ${
                      expense.status === 'completed' ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      {expense.status}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {isAdmin && expense.status === 'pending' && (
                      <>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onUpdateStatus?.(expense.id, 'approved'); }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onUpdateStatus?.(expense.id, 'rejected'); }}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 transition-all"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && expenses.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
            <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
              <Download size={32} className="text-slate-200" />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-slate-400 leading-relaxed">
              Expense ledger is clean.<br/>Scan a restock or add a manual entry.
            </p>
          </div>
        )}
      </div>

      {/* Footer / Summary */}
      <div className="bg-slate-900 p-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Monthly Burn</span>
            <span className="text-sm font-black">₱24,500.00</span>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div className="flex flex-col">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Active Items</span>
            <span className="text-sm font-black">{expenses.length} Records</span>
          </div>
        </div>
        <div className="flex gap-2">
           <button className="px-3 py-1 rounded-lg border border-slate-700 text-[10px] font-black uppercase hover:bg-slate-800 transition-colors">Prev</button>
           <button className="px-3 py-1 rounded-lg border border-slate-700 text-[10px] font-black uppercase hover:bg-slate-800 transition-colors">Next</button>
        </div>
      </div>
    </div>
  );
}
