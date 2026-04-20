export interface OrdersInstore {
  order_instore_id: string;
  date_time: string;
  cashier_id: string;
  total: number;
  is_void: boolean;
}

export interface OrdersInstoreItem {
  item_id: number;
  order_id: string;
  product_id: number;
}

export interface OrdersDelivery {
  order_delivery_id: string;
  date_time: string;
  cashier_id: string;
  total: number;
  is_void: boolean;
}

export interface OrdersDeliveryInformation {
  orders_delivery_information_id: number;
  order_delivery_id: string;
  recipient: string;
  phone: number;
  location: string;
  distance: string;
  delivery_fee: number;
  driver: string;
  preferred_time: string;
}

export interface OrdersDeliveryItem {
  item_id: number;
  order_id: string;
  product_id: number;
}

// Unified types to match backend models
export interface OrderItem {
  item_id?: number;
  order_id?: string;
  product_id: number;
  quantity: number;
  unit_price: number;
}

export interface DeliveryInformation {
  delivery_info_id?: number;
  order_id?: string;
  recipient: string;
  phone: string;
  location: string;
  total_weight_kg: number;
  distance_km: number;
  gas_price_at_time: number;
  driver?: string;
  preferred_time?: string;
}

export interface Order {
  order_id?: string;
  order_type: "instore" | "delivery";
  date_time: string;
  cashier_id: string;
  subtotal: number;
  tax_amount: number;
  delivery_fee: number;
  total_amount: number;
  is_void: boolean;
  order_items: OrderItem[];
  delivery_information?: DeliveryInformation;
}
