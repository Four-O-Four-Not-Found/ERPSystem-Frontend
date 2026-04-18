import { ProductView } from "../../../core/types/inventory";

export interface InventoryTableProps {
  products: ProductView[];
  isAdmin: boolean;
  isInventoryManager: boolean;
  onOpenRestockModal: (product: ProductView) => void;
  onOpenEditModal: (product: ProductView) => void;
  onDeleteProduct: (product: ProductView) => void;
  onOpenAddModal: () => void;
  onSelect?: (product: ProductView) => void;
  loading?: boolean;
}
