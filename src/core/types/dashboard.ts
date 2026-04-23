import { LucideIcon } from "lucide-react";

export interface KPIItem {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | string;
  icon: LucideIcon | any;
}

export interface RecentTransactionPreview {
  id: string;
  customer: string;
  amount: number;
  status: string;
  time: string;
}

export interface LowStockAlert {
  product_id: number;
  name: string;
  stock: number;
  min: number;
  warehouse: string;
}
