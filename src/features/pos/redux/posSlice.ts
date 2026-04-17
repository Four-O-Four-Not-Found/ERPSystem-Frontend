import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { OrdersInstore, OrdersInstoreItem, OrdersDelivery, OrdersDeliveryInformation, OrdersDeliveryItem } from '../../../core/types/pos';
import { readStorage, writeStorage } from '../../../core/utils/persistence';

const ORDERS_INSTORE_KEY = "erp.orders-instore.v2";
const ORDERS_INSTORE_ITEMS_KEY = "erp.orders-instore-items.v2";
const ORDERS_DELIVERY_KEY = "erp.orders-delivery.v2";
const ORDERS_DELIVERY_INFO_KEY = "erp.orders-delivery-info.v2";
const ORDERS_DELIVERY_ITEMS_KEY = "erp.orders-delivery-items.v2";

interface CartItem {
  product_id: number;
  sku: string;
  product_name: string;
  price: number;
  quantity: number;
}

interface POSState {
  ordersInstore: OrdersInstore[];
  ordersInstoreItems: OrdersInstoreItem[];
  ordersDelivery: OrdersDelivery[];
  ordersDeliveryInformations: OrdersDeliveryInformation[];
  ordersDeliveryItems: OrdersDeliveryItem[];
  cart: CartItem[];
  loading: boolean;
  error: string | null;
}

const initialState: POSState = {
  ordersInstore: readStorage(ORDERS_INSTORE_KEY, []),
  ordersInstoreItems: readStorage(ORDERS_INSTORE_ITEMS_KEY, []),
  ordersDelivery: readStorage(ORDERS_DELIVERY_KEY, []),
  ordersDeliveryInformations: readStorage(ORDERS_DELIVERY_INFO_KEY, []),
  ordersDeliveryItems: readStorage(ORDERS_DELIVERY_ITEMS_KEY, []),
  cart: [],
  loading: false,
  error: null,
};

const posSlice = createSlice({
  name: 'pos',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existing = state.cart.find(i => i.product_id === action.payload.product_id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.cart.push(action.payload);
      }
    },
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.cart = state.cart.filter(i => i.product_id !== action.payload);
    },
    updateCartQuantity: (state, action: PayloadAction<{ product_id: number; delta: number }>) => {
      const item = state.cart.find(i => i.product_id === action.payload.product_id);
      if (item) {
        item.quantity = Math.max(0, item.quantity + action.payload.delta);
        if (item.quantity === 0) {
          state.cart = state.cart.filter(i => i.product_id !== action.payload.product_id);
        }
      }
    },
    clearCart: (state) => {
      state.cart = [];
    },
    addInstoreOrder: (state, action: PayloadAction<{ order: OrdersInstore; items: OrdersInstoreItem[] }>) => {
      state.ordersInstore.unshift(action.payload.order);
      state.ordersInstoreItems.push(...action.payload.items);
      writeStorage(ORDERS_INSTORE_KEY, state.ordersInstore);
      writeStorage(ORDERS_INSTORE_ITEMS_KEY, state.ordersInstoreItems);
    },
    addDeliveryOrder: (state, action: PayloadAction<{ order: OrdersDelivery; info: OrdersDeliveryInformation; items: OrdersDeliveryItem[] }>) => {
      state.ordersDelivery.unshift(action.payload.order);
      state.ordersDeliveryInformations.unshift(action.payload.info);
      state.ordersDeliveryItems.push(...action.payload.items);
      writeStorage(ORDERS_DELIVERY_KEY, state.ordersDelivery);
      writeStorage(ORDERS_DELIVERY_INFO_KEY, state.ordersDeliveryInformations);
      writeStorage(ORDERS_DELIVERY_ITEMS_KEY, state.ordersDeliveryItems);
    },
    voidOrder: (state, action: PayloadAction<{ id: string; type: 'instore' | 'delivery' }>) => {
        if (action.payload.type === 'instore') {
            const order = state.ordersInstore.find(o => o.order_instore_id === action.payload.id);
            if (order) order.is_void = true;
            writeStorage(ORDERS_INSTORE_KEY, state.ordersInstore);
        } else {
            const order = state.ordersDelivery.find(o => o.order_delivery_id === action.payload.id);
            if (order) order.is_void = true;
            writeStorage(ORDERS_DELIVERY_KEY, state.ordersDelivery);
        }
    }
  },
});

export const { 
    addToCart, removeFromCart, updateCartQuantity, clearCart, 
    addInstoreOrder, addDeliveryOrder, voidOrder 
} = posSlice.actions;
export default posSlice.reducer;
