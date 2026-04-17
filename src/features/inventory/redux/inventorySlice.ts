import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product, InventoryHistoryEntry, RestockRequest } from '../../../core/types/inventory';
import { defaultProducts, defaultInventoryHistory, defaultRestockRequests } from '../../../core/constants/mockData';
import { readStorage, writeStorage } from '../../../core/utils/persistence';
import { supabase } from '../../../lib/supabase';
import { syncArrayTableToSupabase } from '../../../lib/supabaseSync';

const PRODUCTS_STORAGE_KEY = "erp.products.v2";
const INVENTORY_HISTORY_STORAGE_KEY = "erp.inventory-history.v2";
const RESTOCK_REQUESTS_STORAGE_KEY = "erp.restock-requests.v1";

interface InventoryState {
  products: Product[];
  history: InventoryHistoryEntry[];
  restockRequests: RestockRequest[];
  loading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  products: readStorage(PRODUCTS_STORAGE_KEY, defaultProducts),
  history: readStorage(INVENTORY_HISTORY_STORAGE_KEY, defaultInventoryHistory),
  restockRequests: readStorage(RESTOCK_REQUESTS_STORAGE_KEY, defaultRestockRequests),
  loading: false,
  error: null,
};

function normalizeProductRow(row: any): Product {
  return {
    product_id: Number(row.product_id),
    sku: row.sku,
    product_name: row.product_name,
    category: row.category,
    stocks: Number(row.stocks),
    stock_maximum: Number(row.stock_maximum),
    status: row.status,
    price: Number(row.price),
    added_by: row.added_by,
    supplier_id: row.supplier_id === null ? null : Number(row.supplier_id),
  };
}

export const fetchProducts = createAsyncThunk('inventory/fetchProducts', async () => {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("product_id", { ascending: true });

  if (error) throw error;
  if (!data || data.length === 0) return defaultProducts;
  return data.map(normalizeProductRow);
});

export const saveProducts = createAsyncThunk('inventory/saveProducts', async (products: Product[]) => {
  await syncArrayTableToSupabase({
    tableName: "products",
    primaryKey: "product_id",
    rows: products,
    normalizeRow: normalizeProductRow,
  });
  return products;
});

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
      writeStorage(PRODUCTS_STORAGE_KEY, action.payload);
    },
    setHistory: (state, action: PayloadAction<InventoryHistoryEntry[]>) => {
      state.history = action.payload;
      writeStorage(INVENTORY_HISTORY_STORAGE_KEY, action.payload);
    },
    setRestockRequests: (state, action: PayloadAction<RestockRequest[]>) => {
      state.restockRequests = action.payload;
      writeStorage(RESTOCK_REQUESTS_STORAGE_KEY, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.products = action.payload;
        writeStorage(PRODUCTS_STORAGE_KEY, action.payload);
      })
      .addCase(saveProducts.fulfilled, (state, action) => {
        state.products = action.payload;
        writeStorage(PRODUCTS_STORAGE_KEY, action.payload);
      });
  },
});

export const { setProducts, setHistory, setRestockRequests } = inventorySlice.actions;
export default inventorySlice.reducer;
