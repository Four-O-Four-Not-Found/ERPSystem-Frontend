import type { DeliveryTicket } from "../api/deliveryApi";

export function getDeliveryScheduleDate(delivery: Pick<
	DeliveryTicket,
	"scheduled_date" | "preferred_time"
>): Date | null {
	const source = delivery.scheduled_date || delivery.preferred_time;
	if (!source) return null;

	const date = new Date(source);
	return Number.isNaN(date.getTime()) ? null : date;
}

export function getDeliveryWindowLabel(delivery: Pick<
	DeliveryTicket,
	"scheduled_date" | "preferred_time" | "created_at"
>): string {
	const source = delivery.preferred_time || delivery.scheduled_date || delivery.created_at;
	const date = new Date(source);

	if (Number.isNaN(date.getTime())) return "";

	return date.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
	});
}

export function isSameDay(left: Date, right: Date) {
	return (
		left.getFullYear() === right.getFullYear() &&
		left.getMonth() === right.getMonth() &&
		left.getDate() === right.getDate()
	);
}

