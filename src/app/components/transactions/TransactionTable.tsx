import { Calendar, User, Truck, Store } from "lucide-react";
import * as S from "../TransactionHistory.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

interface Transaction {
  id: string;
  type: string;
  date_time: string;
  cashier_id: string;
  total: number;
  is_void: boolean;
  items: any[];
}

interface TransactionTableProps {
  transactions: Transaction[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  staffInformation: any[];
}

const TransactionTable = ({
  transactions,
  selectedId,
  onSelect,
  staffInformation,
}: TransactionTableProps) => {
  return (
    <S.TransactionList>
      {transactions.map((transaction) => {
        const cashier = staffInformation.find((info) => info.staff_id === transaction.cashier_id);
        return (
          <S.TransactionCard 
            key={transaction.id} 
            selected={selectedId === transaction.id}
            onClick={() => onSelect(transaction.id)}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold text-gray-900">{transaction.id}</span>
                  <B.Badge variant={transaction.type === "delivery" ? "info" : "success"}>
                    {transaction.type === "delivery" ? <Truck size={12} /> : <Store size={12} />}
                    {transaction.type}
                  </B.Badge>
                  <B.Badge variant={transaction.is_void ? "danger" : "success"}>
                    {transaction.is_void ? "void" : "active"}
                  </B.Badge>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                  <Calendar size={12} />
                  <span>{new Date(transaction.date_time).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                  <User size={12} />
                  <span>{cashier ? `${cashier.firstname} ${cashier.lastname}` : transaction.cashier_id}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-gray-900">{(transaction.total / 100).toFixed(2)}</div>
                <div className="text-xs text-gray-500 mt-1">{transaction.items.length} rows</div>
              </div>
            </div>
          </S.TransactionCard>
        );
      })}
    </S.TransactionList>
  );
};

export default TransactionTable;
