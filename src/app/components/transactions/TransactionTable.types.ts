import { Staff } from "../../../core/types/auth";

export interface Transaction {
  id: string;
  type: string;
  date_time: string;
  cashier_id: string;
  total: number;
  is_void: boolean;
  items: any[];
}

export interface TransactionTableProps {
  transactions: Transaction[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  staffInformation: any[];
}
