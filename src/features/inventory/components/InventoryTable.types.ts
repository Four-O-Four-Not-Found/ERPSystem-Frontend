import { ProductView } from "../../../core/types/inventory";

export interface InventoryTableProps {
  products: ProductView[];
  selectedWarehouseId?: string | null;
  isAdmin: boolean;
  isInventoryManager: boolean;
  onOpenRestockModal: (product: ProductView) => void;
  onOpenEditModal: (product: ProductView) => void;
  onDeleteProduct: (id: string) => void;
  onRestoreProduct: (id: string) => void;
  onApproveProduct?: (id: string) => void;
  onRejectProduct?: (id: string) => void;
  onOpenAddModal: () => void;
  onSelect?: (product: ProductView) => void;
  loading?: boolean;
}
