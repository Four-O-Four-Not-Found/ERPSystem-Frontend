import { ProductView } from "../../../core/types/inventory";

export interface InventoryTableProps {
  products: ProductView[];
  isAdmin: boolean;
  isInventoryManager: boolean;
  onOpenRestockModal: (product: ProductView) => void;
  onOpenEditModal: (product: ProductView) => void;
  onDeleteProduct: (id: number) => void;
  onRestoreProduct: (id: number) => void;
  onApproveProduct?: (id: number) => void;
  onRejectProduct?: (id: number) => void;
  onOpenAddModal: () => void;
  onSelect?: (product: ProductView) => void;
  loading?: boolean;
}
