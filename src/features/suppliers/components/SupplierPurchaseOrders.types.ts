import { PurchaseOrder } from "../../../core/types/supplier";

export interface SupplierPurchaseOrdersProps {
  orders: PurchaseOrder[];
  onSelect?: (id: string) => void;
  onCreateVoucher?: () => void;
}
