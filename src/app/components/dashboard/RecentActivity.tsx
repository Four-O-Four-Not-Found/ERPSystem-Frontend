import { AlertTriangle } from "lucide-react";
import * as S from "../Dashboard.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import { SkeletonBase } from "../ui/skeleton";

interface Transaction {
  id: string;
  customer: string;
  amount: number;
  status: string;
  time: string;
}

interface StockItem {
  sku: string;
  name: string;
  stock: number;
  min: number;
  warehouse: string;
}

interface RecentActivityProps {
  transactions: Transaction[];
  lowStockItems: StockItem[];
  loading?: boolean;
}

const RecentActivity = ({ transactions, lowStockItems, loading }: RecentActivityProps) => {
  if (loading) {
    return (
      <B.Grid columns={{ default: 1, lg: 2 }} gap="1.5rem">
        {[1, 2].map((card) => (
          <B.Card key={card} padding="0">
             <S.ReportHeader>
               <SkeletonBase width="40%" height="20px" />
             </S.ReportHeader>
             <div className="p-5">
               {[1, 2, 3, 4, 5].map((row) => (
                 <div key={row} className="flex gap-4 mb-4">
                   <SkeletonBase width="20%" height="16px" />
                   <SkeletonBase width="40%" height="16px" />
                   <SkeletonBase width="20%" height="16px" />
                   <SkeletonBase width="20%" height="16px" />
                 </div>
               ))}
             </div>
          </B.Card>
        ))}
      </B.Grid>
    );
  }

  return (
    <B.Grid columns={{ default: 1, lg: 2 }} gap="1.5rem">
      <B.Card padding="0">
        <S.ReportHeader>
          <h3 className="font-medium text-gray-900">Recent Transactions</h3>
        </S.ReportHeader>
        <div className="overflow-x-auto">
          <S.StyledTable>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((txn) => (
                <tr key={txn.id}>
                  <td>{txn.id}</td>
                  <td>{txn.customer}</td>
                  <td className="font-medium">₱{(txn.amount || 0).toLocaleString()}</td>
                  <td><S.StatusBadge status={txn.status}>{txn.status}</S.StatusBadge></td>
                </tr>
              ))}
            </tbody>
          </S.StyledTable>
        </div>
      </B.Card>

      <B.Card padding="0">
        <S.ReportHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-orange-500" />
            <h3 className="font-medium text-gray-900">Low Stock Alerts</h3>
          </div>
        </S.ReportHeader>
        <div className="overflow-x-auto">
          <S.StyledTable>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Stock</th>
                <th>Warehouse</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.map((item) => (
                <tr key={item.sku}>
                  <td className="font-mono">{item.sku}</td>
                  <td>{item.name}</td>
                  <td>
                    <span className="font-medium text-orange-600">{item.stock}/{item.min}</span>
                  </td>
                  <td>{item.warehouse}</td>
                </tr>
              ))}
            </tbody>
          </S.StyledTable>
        </div>
      </B.Card>
    </B.Grid>
  );
};

export default RecentActivity;
