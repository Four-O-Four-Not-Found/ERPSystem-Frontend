import { UserRole } from "../../app/auth";

export const getRoleDisplayName = (role: UserRole) => {
	switch (role) {
		case "admin":
			return "Admin";
		case "cashier":
			return "Cashier";
		case "inventory_manager":
			return "Inventory Manager";
		case "logistics":
			return "Logistics Driver";
		default:
			return role;
	}
};

export const getRoleInitial = (role: UserRole) => {
	switch (role) {
		case "admin":
			return "A";
		case "cashier":
			return "C";
		case "inventory_manager":
			return "I";
		case "logistics":
			return "L";
		default:
			return "U";
	}
};
