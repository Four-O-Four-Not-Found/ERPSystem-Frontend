import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { InventoryHistoryEntry, RestockRequest } from '../../../core/types/inventory';

interface InventoryState {
  history: InventoryHistoryEntry[];
  restockRequests: RestockRequest[];
  loading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  history: [],
  restockRequests: [],
  loading: false,
  error: null,
};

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
  },
});

export const { setHistory, setRestockRequests } = inventorySlice.actions;
export default inventorySlice.reducer;
