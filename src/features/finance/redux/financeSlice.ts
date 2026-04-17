import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TaxConfiguration, TaxHistoryEntry, DeliveryFee } from '../../../core/types/finance';
import { defaultTaxConfiguration, defaultTaxHistory, defaultDeliveryFees } from '../../../core/constants/mockData';
import { readStorage, writeStorage } from '../../../core/utils/persistence';

const TAX_CONFIG_KEY = "erp.tax-config.v2";
const TAX_HISTORY_KEY = "erp.tax-history.v2";
const DELIVERY_FEES_KEY = "erp.delivery-fees.v2";

interface FinanceState {
  taxConfiguration: TaxConfiguration;
  taxHistory: TaxHistoryEntry[];
  deliveryFees: DeliveryFee[];
}

const initialState: FinanceState = {
  taxConfiguration: readStorage(TAX_CONFIG_KEY, defaultTaxConfiguration),
  taxHistory: readStorage(TAX_HISTORY_KEY, defaultTaxHistory),
  deliveryFees: readStorage(DELIVERY_FEES_KEY, defaultDeliveryFees),
};

const financeSlice = createSlice({
  name: 'finance',
  initialState,
  reducers: {
    setTaxConfiguration: (state, action: PayloadAction<TaxConfiguration>) => {
      state.taxConfiguration = action.payload;
      writeStorage(TAX_CONFIG_KEY, action.payload);
    },
    setTaxHistory: (state, action: PayloadAction<TaxHistoryEntry[]>) => {
      state.taxHistory = action.payload;
      writeStorage(TAX_HISTORY_KEY, action.payload);
    },
    setDeliveryFees: (state, action: PayloadAction<DeliveryFee[]>) => {
      state.deliveryFees = action.payload;
      writeStorage(DELIVERY_FEES_KEY, action.payload);
    },
  },
});

export const { setTaxConfiguration, setTaxHistory, setDeliveryFees } = financeSlice.actions;
export default financeSlice.reducer;
