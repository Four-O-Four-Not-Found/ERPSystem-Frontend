import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { TaxConfiguration, TaxHistoryEntry, DeliveryFee, Expense } from '../../../core/types/finance';
import { financeService } from '../../../core/services/financeService';
import { PaginationParams } from '../../../core/api/types';

interface FinanceState {
  taxConfiguration: TaxConfiguration;
  taxHistory: TaxHistoryEntry[];
  deliveryFees: DeliveryFee[];
  expenses: Expense[];
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  loading: boolean;
  error: string | null;
}

const initialState: FinanceState = {
  taxConfiguration: { 
    tax_configuration_id: 1, 
    percentage: 12,
    updated_at: new Date().toISOString(),
    updated_by: "System"
  }, 
  taxHistory: [],
  deliveryFees: [],
  expenses: [],
  totalRecords: 0,
  totalPages: 0,
  currentPage: 1,
  loading: false,
  error: null,
};

export const fetchExpenses = createAsyncThunk(
  'finance/fetchExpenses',
  async (params: PaginationParams = { pageNumber: 1, pageSize: 50 }) => {
    return await financeService.getExpenses(params);
  }
);

export const addExpenseAction = createAsyncThunk(
  'finance/addExpense',
  async (expense: Partial<Expense>) => {
    return await financeService.createExpense(expense);
  }
);

const financeSlice = createSlice({
  name: 'finance',
  initialState,
  reducers: {
    setTaxConfiguration: (state, action: PayloadAction<TaxConfiguration>) => {
      state.taxConfiguration = action.payload;
    },
    setTaxHistory: (state, action: PayloadAction<TaxHistoryEntry[]>) => {
      state.taxHistory = action.payload;
    },
    setDeliveryFees: (state, action: PayloadAction<DeliveryFee[]>) => {
      state.deliveryFees = action.payload;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.expenses = action.payload.data;
        state.totalRecords = action.payload.totalRecords;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.pageNumber;
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch expenses';
      })
      .addCase(addExpenseAction.fulfilled, (state, action) => {
        state.expenses.unshift(action.payload);
        state.totalRecords += 1;
      });
  },
});

export const { setTaxConfiguration, setTaxHistory, setDeliveryFees, setCurrentPage } = financeSlice.actions;
export default financeSlice.reducer;
