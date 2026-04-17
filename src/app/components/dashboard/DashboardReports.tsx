import { ShoppingBag, Package, DollarSign, TrendingUp, Download, ChevronUp, ChevronDown } from "lucide-react";
import * as S from "../Dashboard.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

interface DashboardReportsProps {
  expandedReports: string[];
  toggleReport: (report: string) => void;
  onGenerateReport: (type: string) => void;
  salesData: any[];
  inventoryData: any[];
  financialData: any[];
  supplierData: any[];
}

const DashboardReports = ({
  expandedReports,
  toggleReport,
  onGenerateReport,
  salesData,
  inventoryData,
  financialData,
  supplierData,
}: DashboardReportsProps) => {
  return (
    <div className="space-y-4">
      {/* Sales Summary Report */}
      <S.ReportCard>
        <S.ReportHeader>
          <div className="flex items-center gap-3">
            <S.ReportIconBox color="blue">
              <ShoppingBag size={20} />
            </S.ReportIconBox>
            <div>
              <h3 className="font-medium text-gray-900">Sales Summary Report</h3>
              <p className="text-xs text-gray-500 mt-0.5">Monthly revenue and order statistics</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <B.Button variant="primary" onClick={() => onGenerateReport("Sales Summary")}>
              <Download size={16} />
              Export CSV
            </B.Button>
            <B.IconButton onClick={() => toggleReport("sales")}>
              {expandedReports.includes("sales") ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </B.IconButton>
          </div>
        </S.ReportHeader>
        {expandedReports.includes("sales") && (
          <div className="p-5">
            <div className="overflow-x-auto">
              <S.StyledTable>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th className="text-right">Revenue</th>
                    <th className="text-right">Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {salesData.map((item) => (
                    <tr key={item.month}>
                      <td>{item.month}</td>
                      <td className="text-right font-medium">₱{(item.revenue || 0).toLocaleString()}</td>
                      <td className="text-right">{item.orders}</td>
                    </tr>
                  ))}
                </tbody>
              </S.StyledTable>
            </div>
          </div>
        )}
      </S.ReportCard>

      {/* Inventory Report */}
      <S.ReportCard>
        <S.ReportHeader>
          <div className="flex items-center gap-3">
            <S.ReportIconBox color="purple">
              <Package size={20} />
            </S.ReportIconBox>
            <div>
              <h3 className="font-medium text-gray-900">Inventory Report</h3>
              <p className="text-xs text-gray-500 mt-0.5">Current stock levels and warehouse locations</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <B.Button variant="primary" onClick={() => onGenerateReport("Inventory Report")}>
              <Download size={16} />
              Export CSV
            </B.Button>
            <B.IconButton onClick={() => toggleReport("inventory")}>
              {expandedReports.includes("inventory") ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </B.IconButton>
          </div>
        </S.ReportHeader>
        {expandedReports.includes("inventory") && (
          <div className="p-5">
            <div className="overflow-x-auto">
              <S.StyledTable>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product Name</th>
                    <th className="text-right">Stock</th>
                    <th>Warehouse</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryData.map((item) => (
                    <tr key={item.sku}>
                      <td className="font-mono">{item.sku}</td>
                      <td>{item.name}</td>
                      <td className="text-right font-medium">{item.stock}</td>
                      <td>{item.warehouse}</td>
                      <td><S.StatusBadge status={item.status}>{item.status}</S.StatusBadge></td>
                    </tr>
                  ))}
                </tbody>
              </S.StyledTable>
            </div>
          </div>
        )}
      </S.ReportCard>

      {/* Financial Report */}
      <S.ReportCard>
        <S.ReportHeader>
          <div className="flex items-center gap-3">
            <S.ReportIconBox color="green">
              <DollarSign size={20} />
            </S.ReportIconBox>
            <div>
              <h3 className="font-medium text-gray-900">Financial Report</h3>
              <p className="text-xs text-gray-500 mt-0.5">Revenue, expenses, and profit breakdown</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <B.Button variant="primary" onClick={() => onGenerateReport("Financial Report")}>
              <Download size={16} />
              Export CSV
            </B.Button>
            <B.IconButton onClick={() => toggleReport("financial")}>
              {expandedReports.includes("financial") ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </B.IconButton>
          </div>
        </S.ReportHeader>
        {expandedReports.includes("financial") && (
          <div className="p-5">
            <div className="overflow-x-auto">
              <S.StyledTable>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th className="text-right">Revenue</th>
                    <th className="text-right">Expenses</th>
                    <th className="text-right">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {financialData.map((item) => (
                    <tr key={item.month || item.id}>
                      <td>{item.month}</td>
                      <td className="text-right font-medium text-green-600">₱{(item.revenue || 0).toLocaleString()}</td>
                      <td className="text-right font-medium text-red-600">₱{(item.expenses || 0).toLocaleString()}</td>
                      <td className="text-right font-semibold">₱{(item.profit || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </S.StyledTable>
            </div>
          </div>
        )}
      </S.ReportCard>

      {/* Supplier Performance Report */}
      <S.ReportCard>
        <S.ReportHeader>
          <div className="flex items-center gap-3">
            <S.ReportIconBox color="orange">
              <TrendingUp size={20} />
            </S.ReportIconBox>
            <div>
              <h3 className="font-medium text-gray-900">Supplier Performance Report</h3>
              <p className="text-xs text-gray-500 mt-0.5">Ratings, lead times, and delivery metrics</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <B.Button variant="primary" onClick={() => onGenerateReport("Supplier Performance")}>
              <Download size={16} />
              Export CSV
            </B.Button>
            <B.IconButton onClick={() => toggleReport("supplier")}>
              {expandedReports.includes("supplier") ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </B.IconButton>
          </div>
        </S.ReportHeader>
        {expandedReports.includes("supplier") && (
          <div className="p-5">
            <div className="overflow-x-auto">
              <S.StyledTable>
                <thead>
                  <tr>
                    <th>Supplier ID</th>
                    <th>Supplier Name</th>
                    <th className="text-right">Rating</th>
                    <th>Lead Time</th>
                    <th className="text-right">Total Orders</th>
                    <th className="text-right">On-Time %</th>
                  </tr>
                </thead>
                <tbody>
                  {supplierData.map((supplier) => (
                    <tr key={supplier.id}>
                      <td className="font-mono">{supplier.id}</td>
                      <td>{supplier.name}</td>
                      <td className="text-right font-medium">{supplier.rating}/5.0</td>
                      <td>{supplier.leadTime}</td>
                      <td className="text-right">{supplier.orders}</td>
                      <td className="text-right font-medium">{supplier.onTime}%</td>
                    </tr>
                  ))}
                </tbody>
              </S.StyledTable>
            </div>
          </div>
        )}
      </S.ReportCard>
    </div>
  );
};

export default DashboardReports;
