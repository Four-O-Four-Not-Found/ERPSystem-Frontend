import { InventoryHistoryEntry } from "../../../core/types/inventory";

export interface InventoryHistoryTableProps {
  data: InventoryHistoryEntry[];
  page_number: number;
  total_pages: number;
  total_records: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
}
