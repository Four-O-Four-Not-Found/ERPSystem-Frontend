export interface DeliveryFee {
  delivery_fees_id: number;
  barangay: string;
  purok: string;
  fee: number;
  updated_at: string;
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
  expense_date: string;
  category: string;
  reference_po_id: string | null;
  logged_by: string | null;
}

export interface FinanceTransactionPreview {
  id: string;
  type: string;
  description: string;
  amount: string;
  date: string;
  status: string;
}
