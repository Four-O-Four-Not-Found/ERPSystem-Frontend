import { useEffect, useState } from "react";
import { Outlet, Link, Navigate, useLocation } from "react-router";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  UserCog,
  DollarSign,
  Menu,
  Bell,
  ChevronLeft,
  ChevronDown,
  Receipt,
  LogOut,
  Eye,
} from "lucide-react";
import { roleAllowedRoutes, roleDefaultRoute, type UserRole, useAuth } from "../auth";
import { useNavigate } from "react-router";
import { companyLogoUrl } from "../../lib/companyBranding";

const Layout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const updateSidebarState = () => {
      setSidebarCollapsed(window.innerWidth < 1024);
    };

    updateSidebarState();
    window.addEventListener("resize", updateSidebarState);
    return () => window.removeEventListener("resize", updateSidebarState);
  }, []);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard", roles: ["admin"] },
    { path: "/pos", icon: ShoppingCart, label: "Sales", roles: ["cashier"] },
    { path: "/transactions", icon: Receipt, label: "Transactions", roles: ["admin", "cashier"] },
    { path: "/inventory", icon: Package, label: "Inventory", roles: ["admin", "inventory_manager"] },
    { path: "/suppliers", icon: Users, label: "Suppliers", roles: ["admin", "inventory_manager"] },
    { path: "/users", icon: UserCog, label: "User Management", roles: ["admin"] },
    { path: "/finance", icon: DollarSign, label: "Finance", roles: ["admin"] },
  ];
  const pageMeta: Record<string, { title: string; subtitle: string }> = {
    "/": { title: "Dashboard Overview", subtitle: "Real-time metrics and system status" },
    "/pos": { title: "Point of Sale", subtitle: "Process sales and create customer orders" },
    "/transactions": { title: "Transaction History", subtitle: "View and manage all sales transactions" },
    "/inventory": { title: "Inventory Management", subtitle: "Track and manage product stock levels" },
    "/suppliers": { title: "Supplier Management", subtitle: "Manage suppliers and procurement" },
    "/users": { title: "User Management", subtitle: "Create, edit, and control staff access" },
    "/finance": { title: "Finance Dashboard", subtitle: "Financial overview and accounting" },
    "/profile": { title: "My Profile", subtitle: "View your account and staff information" },
  };

  const filteredNavItems = navItems.filter((item) => item.roles.includes(user.staff_type));
  const allowedRoutes = roleAllowedRoutes[user.staff_type];
  const isRouteAllowed = allowedRoutes.includes(location.pathname);
  const currentPage = pageMeta[location.pathname] ?? pageMeta["/"];
  const showTopProfile = true;
  const showTopNotifications = user.staff_type !== "cashier";
  const hideTopHeader = user.staff_type === "cashier" && location.pathname === "/pos";

  if (!isRouteAllowed) {
    return <Navigate to={roleDefaultRoute[user.staff_type]} replace />;
  }

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "Admin";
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
    <div className="flex h-screen bg-gradient-to-br from-emerald-50 via-white to-red-50">
      {/* Sidebar */}
      <aside
        className={`border-r border-emerald-100 bg-white/95 backdrop-blur transition-all duration-300 flex flex-col ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-3 sm:px-4 border-b border-emerald-100">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3">
              <img
                src={companyLogoUrl}
                alt="Hardware ERP logo"
                className="h-10 w-10 rounded-xl border border-emerald-100 object-cover"
              />
              <div>
                <span className="block font-semibold text-slate-900 text-sm xl:text-base">FLOREMI</span>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <img
              src={companyLogoUrl}
              alt="Hardware ERP logo"
              className="h-9 w-9 rounded-xl border border-emerald-100 object-cover"
            />
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 hover:bg-emerald-50 rounded-lg text-slate-600"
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
                to={`/loading?to=${encodeURIComponent(item.path)}`}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-700 hover:bg-red-50"
                }`}
              >
                <Icon size={20} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {user.staff_type === "cashier" && !sidebarCollapsed && (
          <div className="border-t border-emerald-100 p-3">
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex w-full items-center gap-3 rounded-xl border border-emerald-100 bg-white px-3 py-2 transition hover:bg-emerald-50"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-600 to-red-600 flex items-center justify-center text-white text-sm">
                  {getRoleInitial(user.staff_type)}
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <div className="text-sm font-medium text-slate-900 truncate">
                    {`${user.firstname} ${user.lastname}`.trim()}
                  </div>
                  <div className="text-xs text-slate-500">
                    {getRoleDisplayName(user.staff_type)}
                  </div>
                </div>
                <ChevronDown size={16} className="text-slate-400" />
              </button>

              {roleDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setRoleDropdownOpen(false)}
                  />
                    <div className="absolute bottom-full left-0 z-20 mb-2 w-full overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-lg">
                    <button
                      onClick={() => {
                        navigate("/loading?to=%2Fprofile");
                        setRoleDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 border-b border-emerald-100 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-emerald-50"
                    >
                      <Eye size={16} />
                      View Profile
                    </button>
                    <button
                      onClick={() => {
                        logout();
                        setRoleDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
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
        {!hideTopHeader && (
          <header className="h-16 bg-white/90 border-b border-emerald-100 flex items-center justify-between px-3 sm:px-4 lg:px-6 backdrop-blur">
            <div className="min-w-0 flex-1 pr-4">
              <div className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                {currentPage.title}
              </div>
              <div className="truncate text-xs text-slate-500">
                {currentPage.subtitle}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              {showTopNotifications && (
                <button className="relative p-2 hover:bg-red-50 rounded-lg text-slate-600">
                  <Bell size={20} />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              )}
              {showTopProfile && (
                <div className="relative">
                <button
                  onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                  className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-white px-2 py-2 sm:gap-3 sm:px-3 transition hover:bg-emerald-50"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-600 to-red-600 flex items-center justify-center text-white text-sm">
                    {getRoleInitial(user.staff_type)}
                  </div>
                  <div className="hidden min-w-0 text-left sm:block">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {`${user.firstname} ${user.lastname}`.trim()}
                    </div>
                    <div className="text-xs text-slate-500">
                      {getRoleDisplayName(user.staff_type)}
                    </div>
                  </div>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>

                {roleDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setRoleDropdownOpen(false)}
                    />
                    <div className="absolute right-0 top-full z-20 mt-2 w-52 overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-lg">
                      <button
                        onClick={() => {
                          navigate("/loading?to=%2Fprofile");
                          setRoleDropdownOpen(false);
                        }}
                        className="flex w-full items-center gap-3 border-b border-emerald-100 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-emerald-50"
                      >
                        <Eye size={16} />
                        View Profile
                      </button>
                      <button
                        onClick={() => {
                          logout();
                          setRoleDropdownOpen(false);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50"
                      >
                        <LogOut size={16} />
                        Sign out
                      </button>
                    </div>
                  </>
                )}
                </div>
              )}
            </div>
          </header>
        )}

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
