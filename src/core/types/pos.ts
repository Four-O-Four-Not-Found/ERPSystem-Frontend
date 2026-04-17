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
