import { Product } from "./inventory";

export type SupplierStatus = "active" | "inactive";
export type PurchaseOrderStatus = "draft" | "ordered" | "received" | "cancelled";

export interface Supplier {
  supplier_id: number;
  supplier_name: string;
  contact_person: string;
  phone_number: string;
  email: string;
  status: SupplierStatus;
}

export interface SupplierPerformance {
  supplier_id: number;
  supplier_name: string;
  total_orders: number;
  total_spend: number;
  avg_delivery_days: number;
  fulfillment_rate: number;
  last_order_date?: string;
}

export interface PurchaseOrderItem {
  po_item_id?: number;
  po_id?: string;
  product_id: number;
  quantity_ordered: number;
  unit_cost: number;
  line_cost?: number;

  // PascalCase fallbacks for backend compatibility
  PoItemId?: number;
  ProductId?: number;
  QuantityOrdered?: number;
  UnitCost?: number | string;
  LineCost?: number | string;

  // Navigation properties
  product?: Product;
  Product?: Product & { ProductName?: string }; // Handling potential nested ProductName
}

export interface PurchaseOrder {
  po_id?: string;
  supplier_id: number;
  ordered_by: string;
  destination_warehouse_id: number;
  status: PurchaseOrderStatus;
  total_cost: number;
  created_at: string;
  received_at?: string;
  order_items: PurchaseOrderItem[];
  OrderItems?: PurchaseOrderItem[]; // Fallback for C# naming
  supplier?: Supplier;
  destination_warehouse?: import("./inventory").Warehouse;
}

export interface SupplierMessage {
  message_id?: string;
  supplier_id: number;
  message_body: string;
  status: "pending" | "sent" | "failed";
  sent_at?: string;
}
