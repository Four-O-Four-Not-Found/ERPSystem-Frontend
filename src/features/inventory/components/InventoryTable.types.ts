import { InventorySource } from "../../../core/types/inventory";

export interface InventoryRowView {
  inventory_id: string;
  product_id: string;
  product_name: string;
  warehouse_id: string;
  warehouse_name: string;
  quantity: number;
  capacity: number;
  is_deleted: boolean;
  created_at?: string;
  category?: string;
  price?: number;
  supplier_id?: string | null;
  unit_of_measure?: string;
  pieces_per_unit?: number;
  stock_minimum?: number;
  stocks?: number;
  status?: "approved" | "archived";
  stock_status?: "in_stock" | "low" | "out";
  added_by?: string;
  inventory?: InventorySource;
  product?: {
    product_id: string;
    product_name: string;
    category?: string;
    price?: number;
    supplier_id?: string | null;
    unit_of_measure?: string;
  };
}

export interface InventoryTableProps {
  inventoryRows: InventoryRowView[];
  selectedWarehouseId?: string | null;
  isAdmin: boolean;
  isInventoryManager: boolean;
  onOpenRestockModal: (row: InventoryRowView) => void;
  onOpenEditModal: (row: InventoryRowView) => void;
  onDeleteProduct: (id: string) => void;
  onRestoreProduct: (id: string) => void;
  onApproveProduct?: (id: string) => void;
  onRejectProduct?: (id: string) => void;
  onOpenAddModal: () => void;
  onSelect?: (row: InventoryRowView) => void;
  onVerifyStock?: (id: string) => void;
  loading?: boolean;
}
