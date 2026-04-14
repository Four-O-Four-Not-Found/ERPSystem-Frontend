import { useState } from "react";
import { Search, Filter, Download, ArrowUpDown, Package, AlertCircle, X, Plus } from "lucide-react";

const InventoryScreen = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inventoryMethod, setInventoryMethod] = useState<"FIFO" | "LIFO">("FIFO");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    sku: "",
    name: "",
    stock: "",
    reorder: "",
    warehouse: "",
    status: "in_stock",
    category: ""
  });

  const [inventoryData, setInventoryData] = useState([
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
  ]);

  const handleAddProduct = () => {
    if (newProduct.sku && newProduct.name && newProduct.stock && newProduct.reorder) {
      const productToAdd = {
        sku: newProduct.sku,
        name: newProduct.name,
        stock: parseInt(newProduct.stock),
        warehouse: newProduct.warehouse || "WH-A",
        status: newProduct.status,
        reorder: parseInt(newProduct.reorder),
        category: newProduct.category || "General"
      };
      setInventoryData([...inventoryData, productToAdd]);
      setNewProduct({
        sku: "",
        name: "",
        stock: "",
        reorder: "",
        warehouse: "",
        status: "in_stock",
        category: ""
      });
      setIsModalOpen(false);
    }
  };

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
    <div className="h-full flex flex-col px-3 py-6 sm:px-4 lg:px-6">
      {/* Fixed Header Section - doesn't scroll */}
      <div className="flex-shrink-0 space-y-4">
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
          
          {/* Method buttons with Export and Add Product on the right */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Method:</span>
              <button
                onClick={() => setInventoryMethod("FIFO")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  inventoryMethod === "FIFO" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                FIFO
              </button>
              <button
                onClick={() => setInventoryMethod("LIFO")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  inventoryMethod === "LIFO" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                LIFO
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 flex items-center gap-2"
              >
                <Plus size={16} />
                Add Product
              </button>
              <button className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2">
                <Download size={16} />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Compact Stock Alert - One line */}
        {filteredData.filter((item) => item.status === "low" || item.status === "out").length > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-2 flex items-center gap-2">
            <AlertCircle size={16} className="text-orange-600 flex-shrink-0" />
            <span className="text-sm text-orange-800">
              <span className="font-medium">Stock Alert:</span>{" "}
              {filteredData.filter((item) => item.status === "out").length} out of stock,{" "}
              {filteredData.filter((item) => item.status === "low").length} running low
            </span>
          </div>
        )}
      </div>

      {/* Scrollable Inventory Table with Fixed Header */}
      <div className="flex-1 mt-6 min-h-0 overflow-auto">
        <div className="bg-white rounded-lg border border-gray-200 h-full flex flex-col">
          <div className="overflow-x-auto flex-1">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr className="border-b border-gray-200">
                  <th className="px-5 py-3 text-left">
                    <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 whitespace-nowrap">
                      SKU
                      <ArrowUpDown size={14} />
                    </button>
                  </th>
                  <th className="px-5 py-3 text-left">
                    <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 whitespace-nowrap">
                      Product Name
                      <ArrowUpDown size={14} />
                    </button>
                  </th>
                  <th className="px-5 py-3 text-left">
                    <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 whitespace-nowrap">
                      Category
                      <ArrowUpDown size={14} />
                    </button>
                  </th>
                  <th className="px-5 py-3 text-left">
                    <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 whitespace-nowrap">
                      Stock Level
                      <ArrowUpDown size={14} />
                    </button>
                  </th>
                  <th className="px-5 py-3 text-left">
                    <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 whitespace-nowrap">
                      Warehouse
                      <ArrowUpDown size={14} />
                    </button>
                  </th>
                  <th className="px-5 py-3 text-left">
                    <button className="flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 whitespace-nowrap">
                      Status
                      <ArrowUpDown size={14} />
                    </button>
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-600 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredData.map((item) => (
                  <tr key={item.sku} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <span className="text-sm font-mono text-gray-900 whitespace-nowrap">{item.sku}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                          <Package size={16} className="text-gray-500" />
                        </div>
                        <span className="text-sm text-gray-900 whitespace-nowrap">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-600 whitespace-nowrap">{item.category}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-medium whitespace-nowrap ${
                            item.status === "out"
                              ? "text-red-600"
                              : item.status === "low"
                              ? "text-orange-600"
                              : "text-gray-900"
                          }`}
                        >
                          {item.stock}
                        </span>
                        <span className="text-xs text-gray-500 whitespace-nowrap">/ {item.reorder}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-600 whitespace-nowrap">{item.warehouse}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded border whitespace-nowrap ${getStatusColor(
                          item.status
                        )}`}
                      >
                        {getStatusLabel(item.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button className="text-sm text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap">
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

      {/* Modal Overlay with subtle darken effect (no blur) */}
      {isModalOpen && (
        <>
          {/* Backdrop with darken only */}
          <div 
            className="fixed inset-0 bg-black/40 transition-all duration-300 z-40"
            onClick={() => setIsModalOpen(false)}
          />
          
          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div 
              className="bg-white rounded-xl shadow-2xl w-full max-w-3xl animate-in fade-in zoom-in duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Add New Product</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Body - 2 Columns */}
              <div className="p-6">
                <div className="grid grid-cols-2 gap-6">
                  {/* Left Column - Inputs */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter product name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        SKU *
                      </label>
                      <input
                        type="text"
                        value={newProduct.sku}
                        onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter SKU"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <input
                        type="text"
                        value={newProduct.category}
                        onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., Power Tools, Hand Tools"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Warehouse
                      </label>
                      <select
                        value={newProduct.warehouse}
                        onChange={(e) => setNewProduct({ ...newProduct, warehouse: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="WH-A">WH-A</option>
                        <option value="WH-B">WH-B</option>
                        <option value="WH-C">WH-C</option>
                      </select>
                    </div>
                  </div>

                  {/* Right Column - Outputs/Status */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Stock Level *
                      </label>
                      <input
                        type="number"
                        value={newProduct.stock}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, stock: e.target.value });
                          const stockValue = parseInt(e.target.value);
                          const reorderValue = parseInt(newProduct.reorder);
                          if (stockValue === 0) {
                            setNewProduct(prev => ({ ...prev, status: "out" }));
                          } else if (reorderValue && stockValue <= reorderValue) {
                            setNewProduct(prev => ({ ...prev, status: "low" }));
                          } else if (stockValue > 0) {
                            setNewProduct(prev => ({ ...prev, status: "in_stock" }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter stock quantity"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Reorder Level *
                      </label>
                      <input
                        type="number"
                        value={newProduct.reorder}
                        onChange={(e) => {
                          setNewProduct({ ...newProduct, reorder: e.target.value });
                          const stockValue = parseInt(newProduct.stock);
                          const reorderValue = parseInt(e.target.value);
                          if (stockValue === 0) {
                            setNewProduct(prev => ({ ...prev, status: "out" }));
                          } else if (reorderValue && stockValue <= reorderValue) {
                            setNewProduct(prev => ({ ...prev, status: "low" }));
                          } else if (stockValue > 0) {
                            setNewProduct(prev => ({ ...prev, status: "in_stock" }));
                          }
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter reorder threshold"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Status
                      </label>
                      <select
                        value={newProduct.status}
                        onChange={(e) => setNewProduct({ ...newProduct, status: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="in_stock">In Stock</option>
                        <option value="low">Low Stock</option>
                        <option value="out">Out of Stock</option>
                      </select>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-sm text-blue-800">
                        <span className="font-medium">Note:</span> Status will be automatically updated based on stock level and reorder threshold.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddProduct}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add Product
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default InventoryScreen;