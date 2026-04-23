export interface DeliveryFee {
  id: string;
  barangay: string;
  purok: string;
  fee: number;
  is_archived: boolean;
  created_at: string;
  updated_at?: string;
}

export interface TaxConfiguration {
  tax_configuration_id: number;
  percentage: number;
  updated_at: string;
  updated_by: string;
}

export interface TaxHistoryEntry {
  id: string;
  previous_percentage: number;
  next_percentage: number;
  updated_at: string;
  updated_by: string;
}

export interface Expense {
  expense_id: number;
  description: string;
  amount: number;
  category: string;
  reference_po_id: string | null;
  logged_by: string | null;
  status: string;
  created_at: string;
  updated_at?: string;
  is_deleted?: boolean;
}

export interface FinanceTransactionPreview {
  transaction_id: string;
  type: string;
  description: string;
  amount: string;
  created_at: string;
  status: string;
}
