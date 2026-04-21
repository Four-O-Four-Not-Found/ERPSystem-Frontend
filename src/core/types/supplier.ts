import { Product } from "./inventory";

export type SupplierStatus = "active" | "inactive";
export type PurchaseOrderStatus = "pending" | "received";

export interface Supplier {
  supplier_id: number;
  supplier_name: string;
  contact_person: string;
  phone_number: string;
  email: string;
  status: SupplierStatus;
  created_at?: string;
  updated_at?: string;
  is_deleted?: boolean;
}

export interface PurchaseOrderItem {
  item_id: number; // Synced with purchase_order_items.item_id
  po_id: string;
  product_id: number;
  quantity: number;
  unit_cost: number;
  total_cost: number; // Synced with purchase_order_items.total_cost
  created_at?: string;
  updated_at?: string;
  is_deleted?: boolean;

  // Navigation properties
  product?: Product;
}

export interface PurchaseOrder {
  po_id: string;
  supplier_id: number;
  ordered_by: string;
  destination_warehouse_id: number;
  status: PurchaseOrderStatus;
  total_amount: number; // Synced with purchase_orders.total_amount
  requested_quantity?: number;
  actual_quantity_received?: number | null;
  notes?: string;
  received_at?: string;
  created_at: string;
  updated_at?: string;
  is_deleted: boolean;
  order_items: PurchaseOrderItem[];
  supplier?: Supplier;
  destination_warehouse?: import("./inventory").Warehouse;
}
