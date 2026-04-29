// Unified types to match backend models
export type ReportPeriod = "daily" | "weekly" | "monthly" | "yearly";

export interface OrderItem {
	item_id?: string;
	inventory_id: string;
	product_id?: string | number;
	product_name?: string;
	warehouse_id?: string | number;
	quantity: number;
	unit_price: number;
	line_total?: number;
}

export interface DeliveryInformation {
	delivery_info_id?: string;
	order_id?: string;
	recipient?: string;
	recipient_name?: string;
	phone?: string;
	recipient_phone?: string;
	location?: string;
	total_weight_kg?: number;
	distance_km?: number;
	gas_price_at_time?: number;
	driver?: string;
	driver_id?: string;
	address?: string;
	barangay?: string;
	purok?: string;
	status?: number;
	preferred_time?: string;
	scheduled_date?: string;
	additional_notes?: string;
	warehouse_id?: string;
	latitude?: number;
	longitude?: number;
	delivery_status?: string;
	created_at?: string;
	updated_at?: string;
	delivery_fee?: number;
	is_deleted?: boolean;
}

export interface Order {
	order_id?: string;
	order_type: "instore" | "delivery";
	fulfillment_warehouse_id: string;
	cashier_id: string;
	subtotal: number;
	tax_amount: number;
	delivery_fee: number;
	total_amount: number;
	status?: "completed" | "voided" | "refunded" | "exchange";
	is_void: boolean;
	order_items: OrderItem[];
	delivery_information?: DeliveryInformation;
	created_at?: string;
	updated_at?: string;
	is_deleted?: boolean;
	cashier_name?: string;
	amount_given?: number;
	change_amount?: number;
	payment_method?:
		| 0
		| 1
		| 2
		| "Cash"
		| "Card"
		| "Online"
		| "cash"
		| "card"
		| "online";
}
