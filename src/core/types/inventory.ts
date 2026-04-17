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
  transaction_id: number;
  product_id: number;
  transaction_type: string; // sale, restock, void_return, manual_adjustment
  quantity_change: number;
  reference_id: string | null;
  transaction_date: string;
  product?: Product;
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
