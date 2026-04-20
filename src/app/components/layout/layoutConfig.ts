import {
	LayoutDashboard,
	ShoppingCart,
	Package,
	Users,
	UserCog,
	DollarSign,
	Receipt,
} from "lucide-react";

export const navItems = [
	{ path: "/", icon: LayoutDashboard, label: "Dashboard", roles: ["admin"] },
	{ path: "/pos", icon: ShoppingCart, label: "Sales", roles: ["cashier"] },
	{
		path: "/transactions",
		icon: Receipt,
		label: "Transactions",
		roles: ["admin", "cashier"],
	},
	{
		path: "/inventory",
		icon: Package,
		label: "Inventory",
		roles: ["admin", "inventory_manager"],
	},
	{
		path: "/suppliers",
		icon: Users,
		label: "Suppliers",
		roles: ["admin", "inventory_manager"],
	},
	{
		path: "/users",
		icon: UserCog,
		label: "User Management",
		roles: ["admin"],
	},
	{ path: "/finance", icon: DollarSign, label: "Finance", roles: ["admin"] },
];

export const pageMeta: Record<string, { title: string; subtitle: string }> = {
	"/": {
		title: "Dashboard Overview",
		subtitle: "Real-time metrics and system status",
	},
	"/pos": {
		title: "Point of Sale",
		subtitle: "Process sales and create customer orders",
	},
	"/transactions": {
		title: "Transaction History",
		subtitle: "View and manage all sales transactions",
	},
	"/inventory": {
		title: "Inventory Management",
		subtitle: "Track and manage product stock levels",
	},
	"/suppliers": {
		title: "Supplier Management",
		subtitle: "Manage suppliers and procurement",
	},
	"/users": {
		title: "User Management",
		subtitle: "Create, edit, and control staff access",
	},
	"/finance": {
		title: "Finance Dashboard",
		subtitle: "Financial overview and accounting",
	},
	"/profile": {
		title: "My Profile",
		subtitle: "View your account and staff information",
	},
};
