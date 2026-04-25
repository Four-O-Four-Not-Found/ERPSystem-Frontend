import {
	faHouse,
	faDollarSign,
	faBox,
	faUsers,
	faUserGear,
	faCartShopping,
	faTruck,
	faClipboardList,
	faClockRotateLeft,
} from "@fortawesome/free-solid-svg-icons";

export const navItems = [
	{
		path: "/",
		icon: faHouse,
		label: "Dashboard",
		roles: ["admin"],
	},
	{
		path: "/admin/finance",
		icon: faDollarSign,
		label: "Finance & Ledger",
		roles: ["admin"],
	},
	{
		path: "/admin/inventory",
		icon: faBox,
		label: "Inventory",
		roles: ["admin", "inventory_manager"],
	},
	{
		path: "/admin/suppliers",
		icon: faUsers,
		label: "Logistics",
		roles: ["admin", "inventory_manager"],
	},
	{
		path: "/admin/users",
		icon: faUserGear,
		label: "Staff Management",
		roles: ["admin"],
	},
	{
		path: "/pos",
		icon: faCartShopping,
		label: "POS Terminal",
		roles: ["cashier"],
	},
	{
		path: "/dispatch",
		icon: faTruck,
		label: "Deliveries",
		roles: ["inventory_manager", "admin"],
	},
	{
		path: "/pending-deliveries",
		icon: faClipboardList,
		label: "Pending Deliveries",
		roles: ["logistics"],
	},
	{
		path: "/delivery-history",
		icon: faClockRotateLeft,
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
