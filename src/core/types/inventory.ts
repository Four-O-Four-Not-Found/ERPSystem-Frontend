export type ProductStatus = "in_stock" | "low" | "out";

export interface Warehouse {
	warehouse_id: number;
	warehouse_name: string;
	location_address: string;
	manager_id: string | null;
	latitude?: string;
	longitude?: string;
	is_active: boolean;
	created_at?: string;
}

export interface InventoryLevel {
	inventory_level_id: number;
	product_id: number;
	warehouse_id: number;
	quantity: number;
	location_aisle: string;
	stock_minimum: number;
	capacity: number;
	created_at: string;
	updated_at: string;
	is_deleted: boolean;
	warehouse?: Warehouse;
}

export interface Product {
	product_id: number;
	sku: string;
	product_name: string;
	category: string;
	unit_of_measure: string;
	weight_kg: number;
	price: number;
	added_by: string;
	supplier_id: number | null;
	status: "approved" | "archived";
	created_at?: string;
	is_deleted: boolean;
	inventory_levels?: InventoryLevel[];
	warehouse_name?: string;
	supplier_name?: string;
}

export interface ProductView extends Product {
	stocks: number;
	capacity: number;
	stock_minimum: number;
	location_aisle: string;
	status: "approved" | "archived";
	stock_status: ProductStatus;
	is_deleted: boolean;
}

export interface InventoryHistoryEntry {
	transaction_id: number;
	product_id: number;
	warehouse_id: number;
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
	delivery_info_id?: number | null;
	is_deleted?: boolean;
}

export interface InventoryRecord {
	inventory_id: number;
	warehouse_id: number;
	warehouse_name: string;
	product_id: number;
	product_name: string;
	product_sku: string;
	quantity: number;
	capacity: number;
	is_deleted: boolean;
	created_at: string;
}

export interface RestockRequest {
	request_id: string;
	inventory_id?: number;
	product_id: number;
	warehouse_id: number;
	supplier_id: number;
	quantity: number;
	amount: number;
	notes: string;
	requested_by: string;
	status: "pending" | "approved" | "rejected";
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
}
