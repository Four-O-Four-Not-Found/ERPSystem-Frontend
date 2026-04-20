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
	History,
	Wallet,
} from "lucide-react";

export const navItems = [
	{
		path: "/",
		icon: LayoutDashboard,
		label: "Dashboard",
		roles: ["admin"],
	},
	{
		path: "/admin/finance",
		icon: DollarSign,
		label: "Finance & Ledger",
		roles: ["admin"],
	},
	{
		path: "/admin/inventory",
		icon: Package,
		label: "Inventory",
		roles: ["admin", "inventory_manager"],
	},
	{
		path: "/admin/suppliers",
		icon: Users,
		label: "Logistics",
		roles: ["admin", "inventory_manager"],
	},
	{
		path: "/admin/users",
		icon: UserCog,
		label: "Staff Management",
		roles: ["admin"],
	},
	{
		path: "/pos",
		icon: ShoppingCart,
		label: "POS Terminal",
		roles: ["cashier"],
	},
	{
		path: "/dispatch",
		icon: Truck,
		label: "Deliveries",
		roles: ["inventory_manager", "admin"],
	},
	{
		path: "/pending-deliveries",
		icon: ClipboardList,
		label: "Pending Deliveries",
		roles: ["logistics"],
	},
	{
		path: "/delivery-history",
		icon: History,
		label: "Delivery History",
		roles: ["logistics"],
	},
];

export const pageMeta: Record<string, { title: string; subtitle: string }> = {
	"/": {
		title: "Executive Terminal",
		subtitle: "Strategic Intelligence & Real-time Metrics",
	},
	"/admin/dashboard": {
		title: "Executive Terminal",
		subtitle: "Strategic Intelligence & Real-time Metrics",
	},
	"/admin/inventory": {
		title: "Warehouse Intelligence",
		subtitle: "Multi-Node Stock Control & Logistics Mapping",
	},
	"/admin/suppliers": {
		title: "Procurement & Logistics",
		subtitle: "Supply Chain Optimization & Vendor Ecosystem",
	},
	"/admin/finance": {
		title: "Fiscal Governance",
		subtitle: "Institutional Capital Flux & Liquidity Control",
	},
	"/admin/users": {
		title: "Personnel Governance",
		subtitle: "Identity & Access Management Archive",
	},
	"/admin/settings": {
		title: "System Core",
		subtitle: "Global Configuration & Security Protocols",
	},
	"/warehouse": {
		title: "Mobile Operations",
		subtitle: "Field Logistics & Inventory Scanning",
	},
	"/dispatch": {
		title: "Dispatch Board",
		subtitle: "Logistics Coordination & Route Management",
	},
	"/pending-deliveries": {
		title: "Pending Deliveries",
		subtitle: "Driver Queue & Delivery Assignment Overview",
	},
	"/delivery-history": {
		title: "Delivery History",
		subtitle: "Completed Delivery Archive & Delivered Materials",
	},
	"/settings": {
		title: "System Core",
		subtitle: "Global Configuration & Security Protocols",
	},
	"/pos": {
		title: "POS Terminal",
		subtitle: "Point of Sale & Transaction Processing",
	},
	"/profile": {
		title: "User Profile",
		subtitle: "Account Settings & Personal Preferences",
	},
};
