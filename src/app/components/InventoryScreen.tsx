import { useState } from "react";
import { Search, Filter, Download, ArrowUpDown, Package, AlertCircle } from "lucide-react";

const InventoryScreen = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inventoryMethod, setInventoryMethod] = useState<"FIFO" | "LIFO">("FIFO");

  const inventoryData = [
    { sku: "HW-1001", name: "Cordless Drill Professional", stock: 145, warehouse: "WH-A", status: "in_stock", reorder: 50, category: "Power Tools" },
    { sku: "HW-1002", name: "Hammer Set 5-Piece", stock: 45, warehouse: "WH-B", status: "low", reorder: 100, category: "Hand Tools" },
    { sku: "HW-1003", name: "Screwdriver Kit Precision", stock: 234, warehouse: "WH-A", status: "in_stock", reorder: 80, category: "Hand Tools" },
    { sku: "HW-1004", name: "Safety Goggles UV Protection", stock: 12, warehouse: "WH-C", status: "low", reorder: 200, category: "Safety" },
    { sku: "HW-1005", name: "Industrial Bolts M12 (500pk)", stock: 0, warehouse: "WH-A", status: "out", reorder: 150, category: "Fasteners" },
    { sku: "HW-1006", name: "Wire Stripper Multi-gauge", stock: 178, warehouse: "WH-B", status: "in_stock", reorder: 60, category: "Electrical" },
    { sku: "HW-1007", name: "Pipe Wrench Heavy Duty 18\"", stock: 89, warehouse: "WH-A", status: "in_stock", reorder: 40, category: "Plumbing" },
    { sku: "HW-1008", name: "Circular Saw 1500W", stock: 8, warehouse: "WH-C", status: "low", reorder: 30, category: "Power Tools" },
    { sku: "HW-1009", name: "Measuring Tape 25ft", stock: 312, warehouse: "WH-B", status: "in_stock", reorder: 100, category: "Hand Tools" },
    { sku: "HW-1010", name: "Work Gloves Reinforced", stock: 156, warehouse: "WH-A", status: "in_stock", reorder: 150, category: "Safety" },
    { sku: "HW-1011", name: "Stainless Steel Nails 3\" (1000pk)", stock: 23, warehouse: "WH-B", status: "low", reorder: 80, category: "Fasteners" },
    { sku: "HW-1012", name: "PVC Pipe 2\" Schedule 40", stock: 267, warehouse: "WH-C", status: "in_stock", reorder: 120, category: "Plumbing" },
  ];

  const filteredData = inventoryData.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "in_stock":
        return "bg-green-50 text-green-700 border-green-200";
      case "low":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "out":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "in_stock":
        return "In Stock";
      case "low":
        return "Low Stock";
      case "out":
        return "Out of Stock";
      default:
        return status;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Inventory Management</h1>
          <p className="text-sm text-gray-500 mt-1">Track and manage product stock levels</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2">
            <span className="text-sm text-gray-600">Method:</span>
            <button
              onClick={() => setInventoryMethod(inventoryMethod === "FIFO" ? "LIFO" : "FIFO")}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                inventoryMethod === "FIFO" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
              }`}
            >
              FIFO
            </button>
            <button
              onClick={() => setInventoryMethod(inventoryMethod === "LIFO" ? "FIFO" : "LIFO")}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                inventoryMethod === "LIFO" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
              }`}
            >
              LIFO
            </button>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="all">All Status</option>
              <option value="in_stock">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alert banner for low stock */}
      {filteredData.filter((item) => item.status === "low" || item.status === "out").length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle size={20} className="text-orange-600 mt-0.5" />
          <div>
            <div className="font-medium text-orange-900">Stock Alert</div>
            <div className="text-sm text-orange-700 mt-1">
              {filteredData.filter((item) => item.status === "out").length} items out of stock,{" "}
              {filteredData.filter((item) => item.status === "low").length} items running low
            </div>
          </div>
        </div>
      )}

      {/* Inventory table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3 text-left">
                  <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900">
                    SKU
                    <ArrowUpDown size={14} />
                  </button>
                </th>
                <th className="px-5 py-3 text-left">
                  <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900">
                    Product Name
                    <ArrowUpDown size={14} />
                  </button>
                </th>
                <th className="px-5 py-3 text-left">
                  <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900">
                    Category
                    <ArrowUpDown size={14} />
                  </button>
                </th>
                <th className="px-5 py-3 text-left">
                  <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900">
                    Stock Level
                    <ArrowUpDown size={14} />
                  </button>
                </th>
                <th className="px-5 py-3 text-left">
                  <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900">
                    Warehouse
                    <ArrowUpDown size={14} />
                  </button>
                </th>
                <th className="px-5 py-3 text-left">
                  <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900">
                    Status
                    <ArrowUpDown size={14} />
                  </button>
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredData.map((item) => (
                <tr key={item.sku} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <span className="text-sm font-mono text-gray-900">{item.sku}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                        <Package size={16} className="text-gray-500" />
                      </div>
                      <span className="text-sm text-gray-900">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-gray-600">{item.category}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-medium ${
                          item.status === "out"
                            ? "text-red-600"
                            : item.status === "low"
                            ? "text-orange-600"
                            : "text-gray-900"
                        }`}
                      >
                        {item.stock}
                      </span>
                      <span className="text-xs text-gray-500">/ {item.reorder}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-gray-600">{item.warehouse}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded border ${getStatusColor(
                        item.status
                      )}`}
                    >
                      {getStatusLabel(item.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                      Adjust
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InventoryScreen;
