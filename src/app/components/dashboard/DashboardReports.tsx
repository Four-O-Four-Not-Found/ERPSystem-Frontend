import { ShoppingBag, Package, DollarSign, TrendingUp, Download, ChevronUp, ChevronDown, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router";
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
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    navigate(path);
  };
  return (
    <div className="space-y-4">
      {/* Sales Summary Report */}
      <S.ReportCard>
        <S.ReportHeader>
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNavigate("/transactions")}>
            <S.ReportIconBox color="blue">
              <ShoppingBag size={20} />
            </S.ReportIconBox>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-400 group-hover:text-blue-600 transition-colors">Sales Summary Report</h3>
                <ExternalLink size={12} className="text-slate-300 group-hover:text-blue-600 transition-colors" />
              </div>
              <p className="text-xs font-black text-slate-900 mt-0.5">Revenue and order statistics</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <B.Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onGenerateReport("Sales Summary"); }}>
              <Download size={14} />
              CSV
            </B.Button>
            <B.IconButton onClick={(e) => { e.stopPropagation(); toggleReport("sales"); }}>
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
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNavigate("/inventory")}>
            <S.ReportIconBox color="purple">
              <Package size={20} />
            </S.ReportIconBox>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-400 group-hover:text-purple-600 transition-colors">Inventory Report</h3>
                <ExternalLink size={12} className="text-slate-300 group-hover:text-purple-600 transition-colors" />
              </div>
              <p className="text-xs font-black text-slate-900 mt-0.5">Stock levels and warehouse nodes</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <B.Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onGenerateReport("Inventory Report"); }}>
              <Download size={14} />
              CSV
            </B.Button>
            <B.IconButton onClick={(e) => { e.stopPropagation(); toggleReport("inventory"); }}>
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
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNavigate("/finance")}>
            <S.ReportIconBox color="green">
              <DollarSign size={20} />
            </S.ReportIconBox>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-400 group-hover:text-emerald-600 transition-colors">Financial Report</h3>
                <ExternalLink size={12} className="text-slate-300 group-hover:text-emerald-600 transition-colors" />
              </div>
              <p className="text-xs font-black text-slate-900 mt-0.5">Revenue, expenses, and profit breakdown</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <B.Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onGenerateReport("Financial Report"); }}>
              <Download size={14} />
              CSV
            </B.Button>
            <B.IconButton onClick={(e) => { e.stopPropagation(); toggleReport("financial"); }}>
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
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNavigate("/suppliers")}>
            <S.ReportIconBox color="orange">
              <TrendingUp size={20} />
            </S.ReportIconBox>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-400 group-hover:text-orange-600 transition-colors">Supplier Performance</h3>
                <ExternalLink size={12} className="text-slate-300 group-hover:text-orange-600 transition-colors" />
              </div>
              <p className="text-xs font-black text-slate-900 mt-0.5">Ratings and delivery metrics</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <B.Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onGenerateReport("Supplier Performance"); }}>
              <Download size={14} />
              CSV
            </B.Button>
            <B.IconButton onClick={(e) => { e.stopPropagation(); toggleReport("supplier") }}>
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
