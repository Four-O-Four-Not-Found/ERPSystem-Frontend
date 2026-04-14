import { useState } from "react";
import { Search, Plus, Star, TrendingUp, Clock, MapPin } from "lucide-react";

const SupplierScreen = () => {
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>("SUP-001");
  const [searchQuery, setSearchQuery] = useState("");

  const suppliers = [
    {
      id: "SUP-001",
      name: "Global Hardware Distributors",
      status: "active",
      rating: 4.8,
      leadTime: "5-7 days",
      location: "Chicago, IL",
      categories: ["Power Tools", "Hand Tools"],
      totalOrders: 245,
      onTimeDelivery: 96,
      contact: "contact@globalhd.com",
      phone: "+1 (555) 123-4567",
    },
    {
      id: "SUP-002",
      name: "ProTools Supply Co",
      status: "active",
      rating: 4.6,
      leadTime: "3-5 days",
      location: "Dallas, TX",
      categories: ["Power Tools", "Safety"],
      totalOrders: 189,
      onTimeDelivery: 94,
      contact: "sales@protools.com",
      phone: "+1 (555) 234-5678",
    },
    {
      id: "SUP-003",
      name: "Industrial Fasteners Ltd",
      status: "active",
      rating: 4.9,
      leadTime: "7-10 days",
      location: "Houston, TX",
      categories: ["Fasteners"],
      totalOrders: 412,
      onTimeDelivery: 98,
      contact: "orders@indfasteners.com",
      phone: "+1 (555) 345-6789",
    },
    {
      id: "SUP-004",
      name: "ElectroPro Wholesale",
      status: "active",
      rating: 4.4,
      leadTime: "4-6 days",
      location: "Atlanta, GA",
      categories: ["Electrical", "Plumbing"],
      totalOrders: 156,
      onTimeDelivery: 91,
      contact: "info@electropro.com",
      phone: "+1 (555) 456-7890",
    },
    {
      id: "SUP-005",
      name: "Safety First Equipment",
      status: "inactive",
      rating: 4.2,
      leadTime: "10-14 days",
      location: "Phoenix, AZ",
      categories: ["Safety"],
      totalOrders: 78,
      onTimeDelivery: 88,
      contact: "sales@safetyfirst.com",
      phone: "+1 (555) 567-8901",
    },
  ];

  const purchaseOrders = [
    { id: "PO-1245", supplier: "Global Hardware Distributors", date: "2026-04-08", status: "delivered", amount: "$12,450" },
    { id: "PO-1246", supplier: "Global Hardware Distributors", date: "2026-04-05", status: "in_transit", amount: "$8,920" },
    { id: "PO-1247", supplier: "ProTools Supply Co", date: "2026-04-03", status: "delivered", amount: "$15,680" },
    { id: "PO-1248", supplier: "Industrial Fasteners Ltd", date: "2026-04-01", status: "delivered", amount: "$6,340" },
  ];

  const filteredSuppliers = suppliers.filter(
    (supplier) =>
      supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedSupplierData = suppliers.find((s) => s.id === selectedSupplier);

  return (
    <div className="p-6 space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Supplier Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage suppliers and procurement</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2">
          <Plus size={16} />
          Add Supplier
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Supplier list */}
        <div className="lg:col-span-1 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search suppliers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Supplier cards */}
          <div className="space-y-2">
            {filteredSuppliers.map((supplier) => (
              <button
                key={supplier.id}
                onClick={() => setSelectedSupplier(supplier.id)}
                className={`w-full text-left p-4 rounded-lg border transition-all ${
                  selectedSupplier === supplier.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{supplier.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{supplier.id}</div>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded ${
                      supplier.status === "active"
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {supplier.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-600">
                  <div className="flex items-center gap-1">
                    <Star size={12} className="text-yellow-500 fill-yellow-500" />
                    <span>{supplier.rating}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} />
                    <span>{supplier.leadTime}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Supplier details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedSupplierData ? (
            <>
              {/* Supplier info */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">{selectedSupplierData.name}</h2>
                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                      <MapPin size={14} />
                      <span>{selectedSupplierData.location}</span>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 text-sm font-medium rounded ${
                      selectedSupplierData.status === "active"
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {selectedSupplierData.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Contact Email</div>
                    <div className="text-sm font-medium text-gray-900">{selectedSupplierData.contact}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Phone</div>
                    <div className="text-sm font-medium text-gray-900">{selectedSupplierData.phone}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Lead Time</div>
                    <div className="text-sm font-medium text-gray-900">{selectedSupplierData.leadTime}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Total Orders</div>
                    <div className="text-sm font-medium text-gray-900">{selectedSupplierData.totalOrders}</div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">Categories</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedSupplierData.categories.map((category) => (
                      <span key={category} className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded">
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Performance metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg border border-gray-200 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm text-gray-600">Performance Rating</div>
                      <div className="text-2xl font-semibold text-gray-900 mt-2">
                        {selectedSupplierData.rating}/5.0
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={
                              i < Math.floor(selectedSupplierData.rating)
                                ? "text-yellow-500 fill-yellow-500"
                                : "text-gray-300"
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                      <Star size={20} className="text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm text-gray-600">On-Time Delivery</div>
                      <div className="text-2xl font-semibold text-gray-900 mt-2">
                        {selectedSupplierData.onTimeDelivery}%
                      </div>
                      <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
                        <TrendingUp size={14} />
                        <span>Excellent</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                      <TrendingUp size={20} className="text-green-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent purchase orders */}
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="p-5 border-b border-gray-200">
                  <h3 className="font-medium text-gray-900">Recent Purchase Orders</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">PO Number</th>
                        <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Date</th>
                        <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Amount</th>
                        <th className="px-5 py-3 text-left text-xs font-medium text-gray-600">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {purchaseOrders
                        .filter((po) => po.supplier === selectedSupplierData.name)
                        .map((po) => (
                          <tr key={po.id} className="hover:bg-gray-50">
                            <td className="px-5 py-3 text-sm font-mono text-gray-900">{po.id}</td>
                            <td className="px-5 py-3 text-sm text-gray-600">{po.date}</td>
                            <td className="px-5 py-3 text-sm font-medium text-gray-900">{po.amount}</td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                                  po.status === "delivered"
                                    ? "bg-green-50 text-green-700"
                                    : "bg-blue-50 text-blue-700"
                                }`}
                              >
                                {po.status === "delivered" ? "Delivered" : "In Transit"}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <div className="text-gray-500">Select a supplier to view details</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupplierScreen;
