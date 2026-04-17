export type SupplierStatus = "active" | "inactive";
export type PurchaseOrderStatus = "pending" | "in_transit" | "delivered";

export interface Supplier {
  supplier_id: number;
  supplier_name: string;
  contact_person: string;
  categories: string;
  phone_number: string;
  email: string;
  status: SupplierStatus;
}

export interface SupplierPerformance {
  supplier_id: number;
  lead_time: number;
  on_time_delivery: number;
}

export interface SupplierPurchaseOrder {
  po_id: string;
  supplier_id: number;
  product_id: number;
  quantity: number;
  date_to_deliver: string;
  amount: number;
  status: PurchaseOrderStatus;
  notes: string;
}
