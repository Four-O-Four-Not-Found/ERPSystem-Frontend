import { useState, useMemo } from "react";
import { ShoppingBag, Package, DollarSign, TrendingUp, Download, ChevronUp, ChevronDown, ExternalLink, Search } from "lucide-react";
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
  const [searchQuery, setSearchQuery] = useState("");

  const handleNavigate = (path: string) => {
    navigate(path);
  };

  const reports = useMemo(() => [
    {
      id: "sales",
      title: "Sales Summary Report",
      description: "Revenue and order statistics",
      icon: <ShoppingBag size={20} />,
      color: "blue",
      path: "/transactions",
      data: salesData,
      render: (data: any[]) => (
        <S.StyledTable>
          <thead>
            <tr>
              <th>Month</th>
              <th className="text-right">Revenue</th>
              <th className="text-right">Orders</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.month}>
                <td>{item.month}</td>
                <td className="text-right font-medium">₱{(item.revenue || 0).toLocaleString()}</td>
                <td className="text-right">{item.orders}</td>
              </tr>
            ))}
          </tbody>
        </S.StyledTable>
      )
    },
    {
      id: "inventory",
      title: "Inventory Report",
      description: "Stock levels and warehouse nodes",
      icon: <Package size={20} />,
      color: "purple",
      path: "/inventory",
      data: inventoryData,
      render: (data: any[]) => (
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
            {data.map((item) => (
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
      )
    },
    {
      id: "financial",
      title: "Financial Report",
      description: "Revenue, expenses, and profit breakdown",
      icon: <DollarSign size={20} />,
      color: "green",
      path: "/finance",
      data: financialData,
      render: (data: any[]) => (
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
            {data.map((item) => (
              <tr key={item.month || item.id}>
                <td>{item.month}</td>
                <td className="text-right font-medium text-green-600">₱{(item.revenue || 0).toLocaleString()}</td>
                <td className="text-right font-medium text-red-600">₱{(item.expenses || 0).toLocaleString()}</td>
                <td className="text-right font-semibold">₱{(item.profit || 0).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </S.StyledTable>
      )
    },
    {
      id: "supplier",
      title: "Supplier Performance",
      description: "Ratings and delivery metrics",
      icon: <TrendingUp size={20} />,
      color: "orange",
      path: "/suppliers",
      data: supplierData,
      render: (data: any[]) => (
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
            {data.map((supplier) => (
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
      )
    }
  ], [salesData, inventoryData, financialData, supplierData]);

  const filteredReports = reports.filter(r => 
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    r.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <B.Input 
            placeholder="Search reports (Inventory, Sales, Finance...)" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 text-xs font-black uppercase tracking-widest border-border bg-card shadow-sm"
          />
        </div>
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          Showing {filteredReports.length} of {reports.length} Reports
        </p>
      </div>

      <div className="space-y-4">
        {filteredReports.map((report) => (
          <S.ReportCard key={report.id}>
            <S.ReportHeader>
              <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNavigate(report.path)}>
                <S.ReportIconBox color={report.color as any}>
                  {report.icon}
                </S.ReportIconBox>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-[10px] uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">{report.title}</h3>
                    <ExternalLink size={12} className="text-muted-foreground/40 group-hover:text-foreground transition-colors" />
                  </div>
                  <p className="text-xs font-black text-foreground mt-0.5">{report.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <B.Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onGenerateReport(report.title); }}>
                  <Download size={14} />
                  CSV
                </B.Button>
                <B.IconButton onClick={(e) => { e.stopPropagation(); toggleReport(report.id); }}>
                  {expandedReports.includes(report.id) ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </B.IconButton>
              </div>
            </S.ReportHeader>
            {expandedReports.includes(report.id) && (
              <div className="p-5">
                <div className="overflow-x-auto">
                  {report.render(report.data)}
                </div>
              </div>
            )}
          </S.ReportCard>
        ))}

        {filteredReports.length === 0 && (
          <div className="py-20 text-center bg-muted/30 rounded-[2rem] border border-dashed border-border">
            <Search className="mx-auto text-muted-foreground/40 mb-4" size={32} />
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">No reports match your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardReports;
