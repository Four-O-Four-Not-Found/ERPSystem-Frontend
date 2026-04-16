import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Staff, StaffInformation } from '../../../core/types/auth';
import { readStorage, writeStorage } from '../../../core/utils/persistence';

const STAFFS_STORAGE_KEY = "erp.staffs.v2";
const STAFF_INFORMATION_STORAGE_KEY = "erp.staff-information.v2";

interface UserState {
  staffs: Staff[];
  information: StaffInformation[];
}

const initialState: UserState = {
  staffs: readStorage(STAFFS_STORAGE_KEY, []),
  information: readStorage(STAFF_INFORMATION_STORAGE_KEY, []),
};

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setStaffs: (state, action: PayloadAction<Staff[]>) => {
      state.staffs = action.payload;
      writeStorage(STAFFS_STORAGE_KEY, action.payload);
    },
    setInformation: (state, action: PayloadAction<StaffInformation[]>) => {
      state.information = action.payload;
      writeStorage(STAFF_INFORMATION_STORAGE_KEY, action.payload);
    },
  },
});

export const { setStaffs, setInformation } = userSlice.actions;
export default userSlice.reducer;
