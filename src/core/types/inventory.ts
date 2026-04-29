export type ProductStatus = "in_stock" | "low" | "out";

export interface Warehouse {
	warehouse_id: string;
	warehouse_name: string;
	location_address: string;
	manager_id: string | number | null;
	latitude?: string;
	longitude?: string;
	is_active: boolean;
	created_at?: string;
}

export interface InventorySource {
	inventory_id: string | number;
	product_id: string | number;
	warehouse_id: string | number;
	quantity: number;
	capacity: number;
	location_aisle?: string;
	stock_minimum?: number;
	warehouse?: Warehouse;
}

export interface Product {
	product_id: string | number;
	product_name: string;
	category: string;
	unit_of_measure: string;
	pieces_per_unit: number;
	price: number;
	cost_price: number;
	weight_kg?: number;
	description: string;
	added_by: string;
	supplier_id: string | number | null;
	status: "approved" | "archived";
	created_at?: string;
	is_deleted: boolean;
	inventory?: InventorySource;
	warehouse_name?: string;
	warehouse_id?: string | number;
	supplier_name?: string;
	availability?:
		| "available"
		| "out_of_stock"
		| "unstocked"
		| "not_in_warehouse";
}

export interface ProductView extends Product {
	stocks: number;
	capacity: number;
	stock_minimum: number;
	location_aisle: string;
	status: "approved" | "archived";
	stock_status: ProductStatus;
	is_deleted: boolean;
	inventory?: InventorySource;
	selected_warehouse_id?: string;
}

export interface InventoryHistoryEntry {
	transaction_id: string;
	product_id: string | number;
	inventory_id?: string;
	warehouse_id: string | number;
	transaction_type: string; // sale, restock, void_return, manual_adjustment, transfer_out, transfer_in
	quantity_change: number;
	reference_id: string | null;
	transaction_date: string;
	created_at: string;
	product?: Product;
	warehouse?: Warehouse;
	// Sales-specific extensions
	order_id?: string;
	order_type?: string;
	quantity?: number;
	delivery_info_id?: string | null;
	is_deleted?: boolean;
}

export interface InventoryRecord {
	inventory_id: string;
	warehouse_id: string;
	warehouse_name: string;
	product_id: string;
	product_name: string;
	quantity: number;
	capacity: number;
	is_deleted: boolean;
	cost_price: number;
	created_at: string;
}

export interface RestockRequest {
	request_id: string;
	inventory_id?: string | number;
	product_id: string | number;
	warehouse_id: string | number;
	supplier_id: string | number;
	supplier_name?: string;
	quantity: number;
	amount: number;
	notes: string;
	requested_by: string;
	status: "pending" | "approved" | "rejected";
	admin_notes: string | null;
	target_date: string | null;
	admin_reason: string | null;
	date_to_deliver: string | null;
	requestor_staff_id: string | null;
	created_at: string;
	updated_at: string | null;
	is_deleted: boolean;
	deleted_at: string | null;
	deleted_by: string | null;
	product?: Product;
	warehouse_name?: string;
	cost_price?: number;
	description?: string;
	scheduled_date?: string | null;
	received_date?: string | null;
	received_quantity?: number | null;
	payment_method?: number;
	purchase_order_id?: string | null;
}

export interface InventoryReconciliation {
	reconciliation_id: string;
	inventory_id: string;
	product_name: string;
	warehouse_name: string;
	quantity_before: number;
	quantity_after: number;
	adjusted_by: string;
	timestamp: string;
}
