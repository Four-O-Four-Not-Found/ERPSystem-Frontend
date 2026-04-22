export type StaffType =
  | "admin"
  | "cashier"
  | "inventory_manager"
  | "warehouse_staff"
  | "logistics"
  | "driver";

export interface Staff {
  staff_id: string;
  username?: string;
  login_identifier?: string;
  staff_type: StaffType;
  email: string;
  password_hash: string;
  status: "active" | "inactive";
  created_at: string;
  updated_at?: string;
  is_deleted: boolean;
  information?: StaffInformation;
}

export interface StaffInformation {
  staff_info_id: number;
  staff_id: string;
  firstname: string;
  lastname: string;
  middlename?: string;
  address?: string;
  resume?: string;
  phone_number?: string;
  created_at: string;
  updated_at?: string;
  is_deleted: boolean;
}
