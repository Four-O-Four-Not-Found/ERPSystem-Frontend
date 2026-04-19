import {
	LayoutDashboard,
	ShoppingCart,
	Package,
	Users,
	UserCog,
	DollarSign,
	Receipt,
	Truck,
	ShieldCheck,
	Settings,
	ClipboardList,
	Wallet,
} from "lucide-react";

export const navItems = [
	{ path: "/", icon: LayoutDashboard, label: "Home Dashboard", roles: ["admin", "inventory_manager"] },
	{ path: "/admin/finance", icon: DollarSign, label: "Finance & Ledger", roles: ["admin"] },
	{ path: "/admin/inventory", icon: Package, label: "Global Inventory", roles: ["admin", "inventory_manager"] },
	{ path: "/admin/suppliers", icon: Users, label: "Procurement Hub", roles: ["admin", "inventory_manager"] },
	{ path: "/admin/users", icon: UserCog, label: "HR & Governance", roles: ["admin"] },
	{ path: "/pos", icon: ShoppingCart, label: "POS Terminal", roles: ["admin", "cashier", "inventory_manager"] },
	{ path: "/warehouse", icon: ShieldCheck, label: "Mobile Ops", roles: ["inventory_manager", "admin"] },
	{ path: "/dispatch", icon: Truck, label: "Dispatch Board", roles: ["inventory_manager", "admin"] },
];

export const pageMeta: Record<string, { title: string; subtitle: string }> = {
	"/": {
		title: "Executive Dashboard",
		subtitle: "5-second pulse check on business vitals",
	},
	"/admin/finance": {
		title: "Core Financial Analytics",
		subtitle: "High-level institutional P&L oversight",
	},
	"/admin/inventory": {
		title: "Global Inventory Hub",
		subtitle: "Consolidated asset tracking across warehouses",
	},
	"/admin/suppliers": {
		title: "Procurement & Suppliers",
		subtitle: "Supply chain governance and purchase orders",
	},
	"/admin/users": {
		title: "Human Resources",
		subtitle: "Staff roster and access management",
	},
	"/warehouse": {
		title: "Inventory Operations",
		subtitle: "Mobile-first floor and warehouse management",
	},
	"/dispatch": {
		title: "Delivery Dispatch",
		subtitle: "Kanban-style logistics and driver tracking",
	},
	"/settings": {
		title: "System Engine",
		subtitle: "Global configuration and business rules",
	},
	"/pos": {
		title: "Point of Sale",
		subtitle: "Desktop-optimized split-screen retail terminal",
	},
	"/profile": {
		title: "My Profile",
		subtitle: "View your account and staff information",
	},
};
