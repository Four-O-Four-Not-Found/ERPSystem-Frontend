import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Supplier, SupplierPerformance, SupplierPurchaseOrder } from '../../../core/types/supplier';
import { defaultSuppliers, defaultSupplierPerformance, defaultSupplierPurchaseOrders } from '../../../core/constants/mockData';
import { readStorage, writeStorage } from '../../../core/utils/persistence';

const SUPPLIERS_STORAGE_KEY = "erp.suppliers.v2";
const SUPPLIER_PERFORMANCE_STORAGE_KEY = "erp.supplier-performance.v2";
const SUPPLIER_PO_STORAGE_KEY = "erp.supplier-purchase-orders.v2";

interface SupplierState {
  suppliers: Supplier[];
  performance: SupplierPerformance[];
  purchaseOrders: SupplierPurchaseOrder[];
}

const initialState: SupplierState = {
  suppliers: readStorage(SUPPLIERS_STORAGE_KEY, defaultSuppliers),
  performance: readStorage(SUPPLIER_PERFORMANCE_STORAGE_KEY, defaultSupplierPerformance),
  purchaseOrders: readStorage(SUPPLIER_PO_STORAGE_KEY, defaultSupplierPurchaseOrders),
};

const supplierSlice = createSlice({
  name: 'suppliers',
  initialState,
  reducers: {
    setSuppliers: (state, action: PayloadAction<Supplier[]>) => {
      state.suppliers = action.payload;
      writeStorage(SUPPLIERS_STORAGE_KEY, action.payload);
    },
    setPerformance: (state, action: PayloadAction<SupplierPerformance[]>) => {
      state.performance = action.payload;
      writeStorage(SUPPLIER_PERFORMANCE_STORAGE_KEY, action.payload);
    },
    setPurchaseOrders: (state, action: PayloadAction<SupplierPurchaseOrder[]>) => {
      state.purchaseOrders = action.payload;
      writeStorage(SUPPLIER_PO_STORAGE_KEY, action.payload);
    },
  },
});

export const { setSuppliers, setPerformance, setPurchaseOrders } = supplierSlice.actions;
export default supplierSlice.reducer;
