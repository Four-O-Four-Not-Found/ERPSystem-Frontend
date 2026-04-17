import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import inventoryReducer from '../../features/inventory/redux/inventorySlice';
import supplierReducer from '../../features/suppliers/redux/supplierSlice';
import userReducer from '../../features/users/redux/userSlice';
import posReducer from '../../features/pos/redux/posSlice';
import financeReducer from '../../features/finance/redux/financeSlice';

export const store = configureStore({
  reducer: {
    inventory: inventoryReducer,
    suppliers: supplierReducer,
    users: userReducer,
    pos: posReducer,
    finance: financeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
