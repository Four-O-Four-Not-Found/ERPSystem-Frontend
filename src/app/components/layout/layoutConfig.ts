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
		title: "",
		subtitle: "",
	},
	"/admin/dashboard": {
		title: "",
		subtitle: "",
	},
	"/admin/inventory": {
		title: "",
		subtitle: "",
	},
	"/admin/suppliers": {
		title: "",
		subtitle: "",
	},
	"/admin/finance": {
		title: "",
		subtitle: "",
	},
	"/admin/users": {
		title: "",
		subtitle: "",
	},
	"/admin/settings": {
		title: "",
		subtitle: "",
	},
	"/warehouse": {
		title: "",
		subtitle: "",
	},
	"/dispatch": {
		title: "",
		subtitle: "",
	},
	"/pending-deliveries": {
		title: "",
		subtitle: "",
	},
	"/delivery-history": {
		title: "",
		subtitle: "",
	},
	"/settings": {
		title: "",
		subtitle: "",
	},
	"/pos": {
		title: "",
		subtitle: "",
	},
	"/profile": {
		title: "",
		subtitle: "",
	},
};
