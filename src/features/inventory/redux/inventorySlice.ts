import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product, InventoryHistoryEntry, RestockRequest } from '../../../core/types/inventory';
import { inventoryService } from '../../../core/services/inventoryService';
import { PaginationParams } from '../../../core/api/types';

interface InventoryState {
  products: Product[];
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  history: InventoryHistoryEntry[];
  restockRequests: RestockRequest[];
  loading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  products: [],
  totalRecords: 0,
  totalPages: 0,
  currentPage: 1,
  history: [],
  restockRequests: [],
  loading: false,
  error: null,
};

export const fetchProducts = createAsyncThunk(
  'inventory/fetchProducts',
  async (params: PaginationParams = { pageNumber: 1, pageSize: 50 }) => {
    const response = await inventoryService.getProducts(params);
    return response;
  }
);

export const addProduct = createAsyncThunk(
  'inventory/addProduct',
  async (product: Partial<Product>) => {
    const response = await inventoryService.createProduct(product);
    return response;
  }
);

export const updateProductAction = createAsyncThunk(
  'inventory/updateProduct',
  async ({ id, product }: { id: number; product: Partial<Product> }) => {
    await inventoryService.updateProduct(id, product);
    return { id, product };
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setHistory: (state, action: PayloadAction<InventoryHistoryEntry[]>) => {
      state.history = action.payload;
    },
    setRestockRequests: (state, action: PayloadAction<RestockRequest[]>) => {
      state.restockRequests = action.payload;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data;
        state.totalRecords = action.payload.totalRecords;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.pageNumber;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch products';
      })
      // Add Product
      .addCase(addProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload);
        state.totalRecords += 1;
      })
      // Update Product
      .addCase(updateProductAction.fulfilled, (state, action) => {
        const index = state.products.findIndex(p => p.product_id === action.payload.id);
        if (index !== -1) {
          state.products[index] = { ...state.products[index], ...action.payload.product };
        }
      });
  },
});

export const { setHistory, setRestockRequests, setCurrentPage } = inventorySlice.actions;
export default inventorySlice.reducer;
