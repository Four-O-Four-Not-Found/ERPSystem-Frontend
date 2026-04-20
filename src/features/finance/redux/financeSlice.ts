import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TaxConfiguration, TaxHistoryEntry, DeliveryFee, Expense } from '../../../core/types/finance';

interface FinanceState {
  taxConfiguration: TaxConfiguration;
  taxHistory: TaxHistoryEntry[];
  deliveryFees: DeliveryFee[];
  expenses: Expense[];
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
  loading: false,
  error: null,
};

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
    setExpenses: (state, action: PayloadAction<Expense[]>) => {
      state.expenses = action.payload;
    },
  },
});

export const { setTaxConfiguration, setTaxHistory, setDeliveryFees, setExpenses } = financeSlice.actions;
export default financeSlice.reducer;
