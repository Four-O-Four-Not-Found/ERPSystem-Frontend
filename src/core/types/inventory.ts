export type ProductStatus = "in_stock" | "low" | "out";

export interface Product {
  product_id: number;
  sku: string;
  product_name: string;
  category: string;
  unit_of_measure: string;
  location_aisle: string;
  weight_kg: number;
  stocks: number;
  stock_maximum: number;
  status: ProductStatus;
  price: number;
  added_by: string;
  supplier_id: number | null;
}

export interface InventoryHistoryEntry {
  id: string;
  product_id: number;
  sku: string;
  product_name: string;
  action: "created" | "restocked" | "edited" | "deleted";
  quantity_change: number;
  stock_before: number;
  stock_after: number;
  timestamp: string;
  note: string;
}

export interface RestockRequest {
  request_id: string;
  po_id: string;
  product_id: number;
  supplier_id: number;
  quantity: number;
  date_to_deliver: string;
  amount: number;
  notes: string;
  requested_by: string;
  requested_at: string;
  status: "pending" | "approved" | "rejected";
  admin_reason: string;
}
