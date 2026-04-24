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
	const cleaned = ("" + value).replace(/\D/g, "");
	const match = cleaned.match(/^(63|0)?(\d{3})(\d{3})(\d{4})$/);
	if (match) {
		const intlCode = match[1] ? "+63 " : "";
		return [intlCode, match[2], " ", match[3], " ", match[4]].join("");
	}
	return value;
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
