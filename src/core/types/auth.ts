export type StaffType = "admin" | "cashier" | "inventory_manager" | "warehouse_staff";

export interface Staff {
  staff_id: string;
  staff_type: StaffType;
  email: string;
  password: string;
  status: "active" | "inactive";
  information?: StaffInformation;
}

export interface StaffInformation {
  staff_info_id?: number;
  staff_id?: string;
  firstname: string;
  lastname: string;
  middlename?: string;
  address?: string;
  phone_number?: string;
  resume?: string;
}
