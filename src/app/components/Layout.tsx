import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  DollarSign,
  Menu,
  Bell,
  Search,
  ChevronLeft,
  ChevronDown,
  Receipt,
} from "lucide-react";

type UserRole = "admin" | "cashier" | "inventory_manager";

const Layout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>("admin");
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard", roles: ["admin"] },
    { path: "/pos", icon: ShoppingCart, label: "Sales", roles: ["admin", "cashier"] },
    { path: "/transactions", icon: Receipt, label: "Transactions", roles: ["admin", "cashier"] },
    { path: "/inventory", icon: Package, label: "Inventory", roles: ["admin", "inventory_manager"] },
    { path: "/suppliers", icon: Users, label: "Suppliers", roles: ["admin", "inventory_manager"] },
    { path: "/finance", icon: DollarSign, label: "Finance", roles: ["admin"] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(userRole));

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "Admin User";
      case "cashier":
        return "Cashier";
      case "inventory_manager":
        return "Inventory Manager";
      default:
        return role;
    }
  };

  const getRoleInitial = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "A";
      case "cashier":
        return "C";
      case "inventory_manager":
        return "I";
      default:
        return "U";
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`bg-white border-r border-gray-200 transition-all duration-300 flex flex-col ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          {!sidebarCollapsed && (
            <span className="font-semibold text-gray-900">Hardware ERP</span>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
          >
            {sidebarCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon size={20} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User info with role switcher */}
        {!sidebarCollapsed && (
          <div className="p-4 border-t border-gray-200">
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="w-full flex items-center gap-3 hover:bg-gray-50 rounded-lg p-2 -m-2 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm">
                  {getRoleInitial(userRole)}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {getRoleDisplayName(userRole)}
                  </div>
                  <div className="text-xs text-gray-500 capitalize">{userRole.replace("_", " ")}</div>
                </div>
                <ChevronDown size={16} className="text-gray-400" />
              </button>

              {/* Role dropdown */}
              {roleDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setRoleDropdownOpen(false)}
                  />
                  <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden">
                    {(["admin", "cashier", "inventory_manager"] as UserRole[]).map((role) => (
                      <button
                        key={role}
                        onClick={() => {
                          setUserRole(role);
                          setRoleDropdownOpen(false);
                        }}
                        className={`w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 transition-colors ${
                          userRole === role ? "bg-blue-50 text-blue-600 font-medium" : "text-gray-700"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${
                              userRole === role ? "bg-blue-600" : "bg-gray-400"
                            }`}
                          >
                            {getRoleInitial(role)}
                          </div>
                          <span>{getRoleDisplayName(role)}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top navbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search products, SKU, suppliers..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-gray-100 rounded-lg text-gray-600">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
