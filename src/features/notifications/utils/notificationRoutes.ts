import type { UserRole } from "../../../app/authConstants";
import type { Notification } from "../api/notificationApi";

type NotificationUserRole = UserRole | "driver" | string;

const ROOT_RELATIVE_ROUTES = new Set([
	"dispatch",
	"loading",
	"pending-deliveries",
	"delivery-history",
	"pos",
	"pos-history",
	"profile",
	"warehouse",
]);

function getRoutePath(link: string) {
	return link
		.replace(/^\/+/, "")
		.split(/[?#]/)[0]
		.replace(/\/+$/, "")
		.toLowerCase();
}

function getRouteSuffix(link: string) {
	return link.match(/[?#].*$/)?.[0] ?? "";
}

function normalizeRelativeLink(link: string) {
	return link.replace(/^\/+/, "");
}

function normalizeRole(role?: NotificationUserRole) {
	const normalizedRole = String(role || "").toLowerCase();
	return normalizedRole === "logistics" || normalizedRole === "driver"
		? "logistics"
		: normalizedRole;
}

function normalizeType(type?: string) {
	return String(type || "").toLowerCase();
}

function normalizeMessage(message?: string) {
	return String(message || "").toLowerCase();
}

function isDeliveryNotification(notification: Notification) {
	const normalizedType = normalizeType(notification.type);
	const normalizedMessage = normalizeMessage(notification.message);

	return (
		normalizedType.startsWith("delivery_") ||
		normalizedType.startsWith("delivery") ||
		normalizedMessage.includes("delivery") ||
		normalizedMessage.includes("dispatch")
	);
}

function isDeliveryRoute(path: string) {
	return (
		path === "deliveries" ||
		path.startsWith("deliveries/") ||
		path === "delivery" ||
		path.startsWith("delivery/") ||
		path === "pending-deliveries" ||
		path.startsWith("pending-deliveries/") ||
		path === "dispatch" ||
		path.startsWith("dispatch/")
	);
}

function resolveDeliveryRoute(role?: NotificationUserRole, suffix = "") {
	if (normalizeRole(role) === "logistics") {
		return `/pending-deliveries${suffix}`;
	}

	return `/dispatch${suffix}`;
}

function getDeliverySuffix(path: string, existingSuffix: string) {
	if (existingSuffix) return existingSuffix;

	const segments = path.split("/").filter(Boolean);
	const lastSegment = segments.at(-1);

	if (
		segments.length > 1 &&
		lastSegment &&
		!["deliveries", "delivery", "pending-deliveries", "dispatch"].includes(
			lastSegment,
		)
	) {
		return `?search=${encodeURIComponent(lastSegment)}`;
	}

	return "";
}

export function resolveNotificationRoute(
	notification: Notification,
	userRole?: NotificationUserRole,
) {
	const directLink = notification.link_to?.trim();

	if (directLink) {
		const path = getRoutePath(directLink);
		const suffix = getRouteSuffix(directLink);

		if (isDeliveryRoute(path)) {
			return resolveDeliveryRoute(userRole, getDeliverySuffix(path, suffix));
		}

		if (directLink.startsWith("/")) {
			if (path === "admin/dashboard") return "/admin";
			return directLink;
		}

		const relativeLink = normalizeRelativeLink(directLink);
		const firstSegment = getRoutePath(relativeLink).split("/")[0];

		if (ROOT_RELATIVE_ROUTES.has(firstSegment)) {
			return `/${relativeLink}`;
		}

		return getRoutePath(relativeLink).startsWith("admin")
			? path === "admin/dashboard"
				? "/admin"
				: `/${relativeLink}`
			: `/admin/${relativeLink}`;
	}

	const normalizedType = normalizeType(notification.type);
	const normalizedMessage = normalizeMessage(notification.message);

	if (
		normalizedType.startsWith("restockrequest_") ||
		normalizedType.startsWith("restock_request_") ||
		normalizedMessage.includes("restock")
	) {
		return "/admin/inventory?tab=warehouses&subtab=request_orders";
	}

	if (
		normalizedType.startsWith("purchaseorder_") ||
		normalizedType.startsWith("purchase_order_") ||
		normalizedMessage.includes("purchase order") ||
		normalizedMessage.includes("supplier")
	) {
		return "/admin/suppliers?tab=kanban";
	}

	if (isDeliveryNotification(notification)) {
		return resolveDeliveryRoute(userRole);
	}

	if (
		normalizedType.includes("expenserequest") ||
		normalizedType.includes("expense_request") ||
		(normalizedMessage.includes("expense") &&
			normalizedMessage.includes("request")) ||
		normalizedMessage.includes("funding request")
	) {
		return "/admin/finance?tab=requests";
	}

	if (
		normalizedType.startsWith("transaction_") ||
		normalizedType.includes("expense") ||
		normalizedType.includes("ledger") ||
		normalizedMessage.includes("transaction") ||
		normalizedMessage.includes("expense") ||
		normalizedMessage.includes("ledger") ||
		normalizedMessage.includes("payment")
	) {
		return "/admin/finance?tab=sales";
	}

	if (
		normalizedType.includes("user") ||
		normalizedMessage.includes("user") ||
		normalizedMessage.includes("staff")
	) {
		return "/admin/users";
	}

	if (
		normalizedType.includes("setting") ||
		normalizedMessage.includes("setting")
	) {
		return "/admin/settings";
	}

	return normalizeRole(userRole) === "logistics" ? "/pending-deliveries" : "/admin";
}
