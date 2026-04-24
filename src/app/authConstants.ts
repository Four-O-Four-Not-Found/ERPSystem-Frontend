export type UserRole = "admin" | "cashier" | "inventory_manager" | "logistics";

export const roleDefaultRoute: Record<UserRole, string> = {
  admin: "/",
  cashier: "/pos",
  inventory_manager: "/admin/inventory",
  logistics: "/pending-deliveries",
};

export const roleAllowedRoutes: Record<UserRole, string[]> = {
  admin: [
    "/", 
    "/admin/inventory", 
    "/admin/suppliers", 
    "/admin/finance", 
    "/admin/users", 
    "/admin/transactions", 
    "/admin/settings",
    "/profile", 
    "/pos", 
    "/pos-history",
    "/warehouse", 
    "/dispatch"
  ],
  cashier: ["/pos", "/pos-history", "/admin/transactions", "/profile"],
  inventory_manager: [
    "/",
    "/admin/inventory", 
    "/admin/suppliers", 
    "/admin/transactions",
    "/profile", 
    "/warehouse", 
    "/dispatch",
    "/pos",
    "/pos-history"
  ],
  logistics: ["/pending-deliveries", "/delivery-history", "/profile"],
};
