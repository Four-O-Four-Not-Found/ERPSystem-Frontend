interface AccountItem {
  name: string;
  amount: string;
  dueDate: string;
  status: string;
}

interface AccountsTableProps {
  title: string;
  subtitle: string;
  data: AccountItem[];
  type: "payable" | "receivable";
}

export default function AccountsTable({ title, subtitle, data, type }: AccountsTableProps) {
  const isPayable = type === "payable";

  return (
    <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-400">
      <div className="border-b border-slate-100 p-6 bg-slate-50/30">
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{title}</h3>
        <p className="text-sm font-medium text-slate-500">{subtitle}</p>
      </div>
      <div className="max-h-[40vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200">
        <table className="w-full border-separate border-spacing-0">
          <thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm shadow-[0_1px_0_0_rgba(226,232,240,1)]">
            <tr className="text-left">
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                {isPayable ? "Vendor" : "Customer"}
              </th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Amount</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Due Date</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((item, index) => {
              const isOverdue = item.status.toLowerCase() === "overdue";

              return (
                <tr key={index} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{item.name}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-black text-slate-900">{item.amount}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                        <span className={`text-[11px] font-black uppercase tracking-wider ${isOverdue ? 'text-rose-500' : 'text-slate-400'}`}>
                            {isOverdue ? 'Expiring soon' : 'Scheduled'}
                        </span>
                        <span className="text-sm font-bold text-slate-700">{item.dueDate}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${
                        isOverdue ? "bg-rose-50 text-rose-600 border border-rose-100" : "bg-amber-50 text-amber-600 border border-amber-100"
                      }`}
                    >
                      {item.status}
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
}
