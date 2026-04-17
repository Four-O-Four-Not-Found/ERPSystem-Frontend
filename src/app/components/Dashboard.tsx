import { useState } from "react";
import { TrendingUp, TrendingDown, AlertTriangle, DollarSign, ShoppingBag } from "lucide-react";
import * as B from "../../core/styles/BaseComponents.styles";
import KPISection from "./dashboard/KPISection";
import DashboardCharts from "./dashboard/DashboardCharts";
import DashboardReports from "./dashboard/DashboardReports";
import RecentActivity from "./dashboard/RecentActivity";

const Dashboard = () => {
  const [expandedReports, setExpandedReports] = useState<string[]>(["sales"]);

  const handleGenerateReport = (reportType: string) => {
    let csvContent = "";
    let filename = "";

    switch (reportType) {
      case "Sales Summary":
        filename = "sales_summary_report.csv";
        csvContent = "data:text/csv;charset=utf-8,Month,Revenue,Orders\nJanuary,$85000,120\nFebruary,$92000,145\nMarch,$78000,132\nApril,$105000,168\nMay,$88000,151\nJune,$97000,189\n";
        break;
      case "Inventory Report":
        filename = "inventory_report.csv";
        csvContent = "data:text/csv;charset=utf-8,SKU,Product Name,Stock Level,Warehouse,Status\nHW-1001,Cordless Drill Professional,145,WH-A,In Stock\nHW-1002,Hammer Set 5-Piece,45,WH-B,Low Stock\nHW-1003,Screwdriver Kit Precision,234,WH-A,In Stock\nHW-1004,Safety Goggles UV Protection,12,WH-C,Low Stock\nHW-1005,Industrial Bolts M12 (500pk),0,WH-A,Out of Stock\nHW-1006,Wire Stripper Multi-gauge,178,WH-B,In Stock\nHW-1007,Pipe Wrench Heavy Duty 18in,89,WH-A,In Stock\nHW-1008,Circular Saw 1500W,8,WH-C,Low Stock\n";
        break;
      case "Financial Report":
        filename = "financial_report.csv";
        csvContent = "data:text/csv;charset=utf-8,Month,Revenue,Expenses,Profit\nJanuary,$85000,$52000,$33000\nFebruary,$92000,$55000,$37000\nMarch,$78000,$48000,$30000\nApril,$105000,$62000,$43000\nMay,$88000,$51000,$37000\nJune,$97000,$54000,$43000\n";
        break;
      case "Supplier Performance":
        filename = "supplier_performance_report.csv";
        csvContent = "data:text/csv;charset=utf-8,Supplier ID,Supplier Name,Rating,Lead Time,Total Orders,On-Time Delivery %\nSUP-001,Global Hardware Distributors,4.8,5-7 days,245,96%\nSUP-002,ProTools Supply Co,4.6,3-5 days,189,94%\nSUP-003,Industrial Fasteners Ltd,4.9,7-10 days,412,98%\nSUP-004,ElectroPro Wholesale,4.4,4-6 days,156,91%\nSUP-005,Safety First Equipment,4.2,10-14 days,78,88%\n";
        break;
      default:
        return;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleReport = (report: string) => {
    setExpandedReports(prev => 
      prev.includes(report) ? prev.filter(r => r !== report) : [...prev, report]
    );
  };

  const kpiData = [
    { id: "revenue", label: "Total Revenue", value: "$124,580", change: "+12.5%", trend: "up", icon: DollarSign },
    { id: "orders", label: "Orders Today", value: "142", change: "+8.2%", trend: "up", icon: ShoppingBag },
    { id: "stock", label: "Low Stock Items", value: "23", change: "-5", trend: "down", icon: AlertTriangle },
    { id: "profit", label: "Net Profit", value: "$42,180", change: "+15.3%", trend: "up", icon: TrendingUp },
  ];

  const salesData = [
    { id: "jan", month: "Jan", revenue: 45000, orders: 120 },
    { id: "feb", month: "Feb", revenue: 52000, orders: 145 },
    { id: "mar", month: "Mar", revenue: 48000, orders: 132 },
    { id: "apr", month: "Apr", revenue: 61000, orders: 168 },
    { id: "may", month: "May", revenue: 55000, orders: 151 },
    { id: "jun", month: "Jun", revenue: 68000, orders: 189 },
  ];

  const recentTransactions = [
    { id: "TXN-001", customer: "ABC Hardware Ltd", amount: "$1,245.00", status: "completed", time: "10:32 AM" },
    { id: "TXN-002", customer: "BuildPro Supplies", amount: "$3,890.50", status: "completed", time: "10:18 AM" },
    { id: "TXN-003", customer: "Home Depot Center", amount: "$856.00", status: "pending", time: "09:45 AM" },
    { id: "TXN-004", customer: "Tech Tools Inc", amount: "$2,120.75", status: "completed", time: "09:22 AM" },
    { id: "TXN-005", customer: "Construction Co", amount: "$4,567.20", status: "completed", time: "08:55 AM" },
  ];

  const lowStockItems = [
    { sku: "HW-1245", name: "Stainless Steel Screws 2\"", stock: 45, min: 100, warehouse: "WH-A" },
    { sku: "HW-1246", name: "Galvanized Nails 3\"", stock: 12, min: 50, warehouse: "WH-B" },
    { sku: "HW-1247", name: "Copper Pipe 15mm", stock: 15, min: 40, warehouse: "WH-A" },
    { sku: "HW-1248", name: "Electrical Wire 2.5mm", stock: 8, min: 25, warehouse: "WH-C" },
  ];

  const inventoryReportData = [
    { sku: "HW-1001", name: "Cordless Drill Professional", stock: 145, warehouse: "WH-A", status: "In Stock" },
    { sku: "HW-1002", name: "Hammer Set 5-Piece", stock: 45, warehouse: "WH-B", status: "Low Stock" },
    { sku: "HW-1003", name: "Screwdriver Kit Precision", stock: 234, warehouse: "WH-A", status: "In Stock" },
    { sku: "HW-1004", name: "Safety Goggles UV Protection", stock: 12, warehouse: "WH-C", status: "Low Stock" },
    { sku: "HW-1005", name: "Industrial Bolts M12 (500pk)", stock: 0, warehouse: "WH-A", status: "Out of Stock" },
  ];

  const financialReportData = [
    { id: 1, month: "January", revenue: 85000, expenses: 52000, profit: 33000 },
    { id: 2, month: "February", revenue: 92000, expenses: 55000, profit: 37000 },
    { id: 3, month: "March", revenue: 78000, expenses: 48000, profit: 30000 },
    { id: 4, month: "April", revenue: 105000, expenses: 62000, profit: 43000 },
  ];

  const supplierReportData = [
    { id: "SUP-001", name: "Global Hardware Distributors", rating: 4.8, leadTime: "5-7 days", orders: 245, onTime: 96 },
    { id: "SUP-002", name: "ProTools Supply Co", rating: 4.6, leadTime: "3-5 days", orders: 189, onTime: 94 },
    { id: "SUP-003", name: "Industrial Fasteners Ltd", rating: 4.9, leadTime: "7-10 days", orders: 412, onTime: 98 },
  ];

  return (
    <B.PageContainer>
      <KPISection data={kpiData} />
      <DashboardCharts data={salesData} />
      <DashboardReports 
        expandedReports={expandedReports}
        toggleReport={toggleReport}
        onGenerateReport={handleGenerateReport}
        salesData={salesData}
        inventoryData={inventoryReportData}
        financialData={financialReportData}
        supplierData={supplierReportData}
      />
      <RecentActivity 
        transactions={recentTransactions}
        lowStockItems={lowStockItems}
      />
    </B.PageContainer>
  );
};

export default Dashboard;
