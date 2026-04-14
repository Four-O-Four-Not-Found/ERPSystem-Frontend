import { useState } from "react";
import { TrendingUp, TrendingDown, Package, AlertTriangle, DollarSign, ShoppingBag, FileText, Download, ChevronDown, ChevronUp } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/organisms/card";


const DashboardPage = () => {
  const [expandedReports, setExpandedReports] = useState<string[]>(["sales"]);
  const handleGenerateReport = (reportType: string) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    let filename = "";
    // Simplified for demonstration as per user's "not all files" request
    switch (reportType) {
      case "Sales Summary": filename = "sales.csv"; csvContent += "Month,Revenue\nJan,85000\nFeb,92000"; break;
      default: filename = "report.csv"; break;
    }
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const salesData = [
    { month: "Jan", revenue: 45000, orders: 120 },
    { month: "Feb", revenue: 52000, orders: 145 },
  ];


  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-gray-500">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$124,500</div>
            <div className="text-xs text-green-600 flex items-center gap-1 mt-1">
              <TrendingUp size={12} /> +12% from last month
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
