import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrencyValue(value: string | number): string {
  if (!value) return "";
  const numericValue = value.toString().replace(/[^0-9.]/g, "");
  if (!numericValue) return "";
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(numericValue));
}

export function formatPhoneNumber(value: string): string {
    if (!value) return value;
    const cleaned = ('' + value).replace(/\D/g, '');
    const match = cleaned.match(/^(63|0)?(\d{3})(\d{3})(\d{4})$/);
    if (match) {
        const intlCode = (match[1] ? '+63 ' : '');
        return [intlCode, match[2], ' ', match[3], ' ', match[4]].join('');
    }
    return value;
}
