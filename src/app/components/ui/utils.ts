import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatCurrencyValue(value: string | number): string {
	if (!value) return "";
	const numericValue = value.toString().replace(/[^0-9.]/g, "");
	if (!numericValue) return "";
	return new Intl.NumberFormat("en-PH", {
		style: "currency",
		currency: "PHP",
	}).format(Number(numericValue));
}

export function formatPhoneNumber(value: string): string {
	if (!value) return value;
	let cleaned = ("" + value).replace(/\D/g, "");

	// Normalize to 09XXXXXXXXX
	if (cleaned.startsWith("63") && cleaned.length === 12) {
		cleaned = "0" + cleaned.substring(2);
	}
	if (cleaned.length >= 1 && !cleaned.startsWith("0")) {
		cleaned = "0" + cleaned;
	}

	let formatted = cleaned;
	if (cleaned.length > 4) {
		formatted = cleaned.substring(0, 4) + " " + cleaned.substring(4);
	}
	if (cleaned.length > 7) {
		formatted =
			cleaned.substring(0, 4) +
			" " +
			cleaned.substring(4, 7) +
			" " +
			cleaned.substring(7, 11);
	}

	return formatted.substring(0, 13);
}
export function resolveValue(row: any, accessorKey: any) {
	if (!row || typeof row !== "object") return undefined;

	return String(accessorKey)
		.split(".")
		.reduce<any>(
			(value, key) => {
				if (value == null) return undefined;
				return value[key];
			},
			row as Record<string, any>,
		);
}
export function formatTimestamp(
	value: string | Date | null | undefined,
): string {
	if (!value) return "N/A";
	const date = typeof value === "string" ? new Date(value) : value;
	if (isNaN(date.getTime())) return "Invalid Date";

	return date.toLocaleString("en-PH", {
		dateStyle: "medium",
		timeStyle: "short",
	});
}
