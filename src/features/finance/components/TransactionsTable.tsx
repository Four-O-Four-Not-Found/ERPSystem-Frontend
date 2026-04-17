interface Transaction {
  id: string;
  type: string;
  description: string;
  amount: string;
  date: string;
  status: string;
}

interface TransactionsTableProps {
  transactions: Transaction[];
}

export default function TransactionsTable({ transactions }: TransactionsTableProps) {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-400">
      <div className="border-b border-slate-100 p-6 flex items-center justify-between bg-slate-50/30">
        <div>
          <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Recent Transactions</h3>
          <p className="text-sm font-medium text-slate-500">Log of all financial movements and status updates.</p>
        </div>
        <button className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50">View Statement</button>
      </div>
      <div className="max-h-[50vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200">
        <table className="w-full border-separate border-spacing-0">
          <thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm shadow-[0_1px_0_0_rgba(226,232,240,1)]">
            <tr className="text-left">
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">ID</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Movement</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Description</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Date</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Amount</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((txn) => {
              const isRevenue = txn.type.toLowerCase() === "revenue";
              const isCompleted = txn.status.toLowerCase() === "completed";

              return (
                <tr key={txn.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-mono text-[11px] font-black text-slate-400">{txn.id}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${isRevenue ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {txn.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{txn.description}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-slate-500">{txn.date}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`text-sm font-black ${isRevenue ? 'text-slate-900' : 'text-rose-600'}`}>
                      {txn.amount}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <div className={`h-1.5 w-1.5 rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                        <span className={`text-[10px] font-black uppercase tracking-widest ${isCompleted ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {txn.status}
                        </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
