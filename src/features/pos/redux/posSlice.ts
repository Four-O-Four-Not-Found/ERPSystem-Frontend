import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Order, OrderItem, DeliveryInformation } from '../../../core/types/pos';
import { posService } from '../../../core/services/posService';
import { PaginationParams } from '../../../core/api/types';

interface CartItem {
  product_id: number;
  sku: string;
  product_name: string;
  price: number;
  quantity: number;
  warehouse_id: number;
  warehouse_name?: string;
}

interface SuspendedOrder {
  id: string;
  cart: CartItem[];
  timestamp: string;
}

interface POSState {
  orders: Order[];
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  cart: CartItem[];
  suspendedOrders: SuspendedOrder[];
  lastTransaction: Order | null;
  loading: boolean;
  error: string | null;
}

const loadSuspendedOrders = (): SuspendedOrder[] => {
  try {
    const saved = localStorage.getItem('pos_suspended_orders');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveSuspendedOrders = (orders: SuspendedOrder[]) => {
  localStorage.setItem('pos_suspended_orders', JSON.stringify(orders));
};

const initialState: POSState = {
  orders: [],
  totalRecords: 0,
  totalPages: 0,
  currentPage: 1,
  cart: [],
  suspendedOrders: loadSuspendedOrders(),
  lastTransaction: null,
  loading: false,
  error: null,
};

export const fetchOrderHistory = createAsyncThunk(
  'pos/fetchHistory',
  async (params: PaginationParams = { pageNumber: 1, pageSize: 50 }) => {
    const response = await posService.getTransactionHistory(params);
    return response;
  }
);

export const createTransactionAction = createAsyncThunk(
  'pos/createTransaction',
  async (order: Partial<Order>) => {
    const response = await posService.createTransaction(order);
    return response;
  }
);

const posSlice = createSlice({
  name: 'pos',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existing = state.cart.find(
        i => i.product_id === action.payload.product_id && i.warehouse_id === action.payload.warehouse_id
      );
      if (existing) {
        existing.quantity += action.payload.quantity;
      } else {
        state.cart.push(action.payload);
      }
    },
    removeFromCart: (state, action: PayloadAction<{ product_id: number; warehouse_id: number }>) => {
      state.cart = state.cart.filter(
        i => !(i.product_id === action.payload.product_id && i.warehouse_id === action.payload.warehouse_id)
      );
    },
    updateCartQuantity: (state, action: PayloadAction<{ product_id: number; warehouse_id: number; delta: number }>) => {
      const item = state.cart.find(
        i => i.product_id === action.payload.product_id && i.warehouse_id === action.payload.warehouse_id
      );
      if (item) {
        item.quantity = Math.max(0, item.quantity + action.payload.delta);
        if (item.quantity === 0) {
          state.cart = state.cart.filter(
            i => !(i.product_id === action.payload.product_id && i.warehouse_id === action.payload.warehouse_id)
          );
        }
      }
    },
    clearCart: (state) => {
      state.cart = [];
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    suspendOrder: (state) => {
      if (state.cart.length === 0) return;
      
      const suspended: SuspendedOrder = {
        id: `SUSP-${Date.now()}`,
        cart: [...state.cart],
        timestamp: new Date().toISOString(),
      };
      
      state.suspendedOrders.push(suspended);
      state.cart = [];
      saveSuspendedOrders(state.suspendedOrders);
    },
    resumeOrder: (state, action: PayloadAction<string>) => {
      const order = state.suspendedOrders.find(o => o.id === action.payload);
      if (order) {
        // If current cart is not empty, suspend it first or just overwrite?
        // Standard POS practice is to either merge or overwrite. We'll overwrite for clarity.
        state.cart = order.cart;
        state.suspendedOrders = state.suspendedOrders.filter(o => o.id !== action.payload);
        saveSuspendedOrders(state.suspendedOrders);
      }
    },
    removeSuspendedOrder: (state, action: PayloadAction<string>) => {
      state.suspendedOrders = state.suspendedOrders.filter(o => o.id !== action.payload);
      saveSuspendedOrders(state.suspendedOrders);
    },
    setLastTransaction: (state, action: PayloadAction<Order>) => {
      state.lastTransaction = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch History
      .addCase(fetchOrderHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.data;
        state.totalRecords = action.payload.total_records;
        state.totalPages = action.payload.total_pages;
        state.currentPage = action.payload.page_number;
      })
      .addCase(fetchOrderHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch order history';
      })
      // Create Transaction
      .addCase(createTransactionAction.pending, (state) => {
        state.loading = true;
      })
      .addCase(createTransactionAction.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
        state.totalRecords += 1;
        state.cart = []; // Clear cart on success
      })
      .addCase(createTransactionAction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to process transaction';
      });
  },
});

export const { 
    addToCart, removeFromCart, updateCartQuantity, clearCart, 
    setCurrentPage, suspendOrder, resumeOrder, removeSuspendedOrder,
    setLastTransaction
} = posSlice.actions;
export default posSlice.reducer;
