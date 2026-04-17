import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Supplier, SupplierPerformance, SupplierPurchaseOrder } from '../../../core/types/supplier';
import { supplierService, RestockRequest } from '../../../core/services/supplierService';
import { PaginationParams } from '../../../core/api/types';

interface SupplierState {
  suppliers: Supplier[];
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  performance: SupplierPerformance[];
  purchaseOrders: SupplierPurchaseOrder[];
  loading: boolean;
  error: string | null;
}

const initialState: SupplierState = {
  suppliers: [],
  totalRecords: 0,
  totalPages: 0,
  currentPage: 1,
  performance: [],
  purchaseOrders: [],
  loading: false,
  error: null,
};

export const fetchSuppliers = createAsyncThunk(
  'suppliers/fetchSuppliers',
  async (params: PaginationParams = { pageNumber: 1, pageSize: 50 }) => {
    return await supplierService.getSuppliers(params);
  }
);

export const restockFromSupplierAction = createAsyncThunk(
  'suppliers/restock',
  async ({ supplierId, request }: { supplierId: number; request: RestockRequest }) => {
    return await supplierService.restock(supplierId, request);
  }
);

const supplierSlice = createSlice({
  name: 'suppliers',
  initialState,
  reducers: {
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSuppliers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSuppliers.fulfilled, (state, action) => {
        state.loading = false;
        state.suppliers = action.payload.data;
        state.totalRecords = action.payload.totalRecords;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.pageNumber;
      })
      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch suppliers';
      });
  },
});

export const { setCurrentPage } = supplierSlice.actions;
export default supplierSlice.reducer;
