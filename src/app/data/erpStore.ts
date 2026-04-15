import { useEffect, useState } from "react";

export type StaffType = "admin" | "cashier" | "inventory_manager";
export type ProductStatus = "in_stock" | "low" | "out";
export type SupplierStatus = "active" | "inactive";
export type PurchaseOrderStatus = "pending" | "in_transit" | "delivered";

export interface Staff {
  staff_id: string;
  staff_type: StaffType;
  email: string;
  password: string;
}

export interface StaffInformation {
  staff_info_id: number;
  staff_id: string;
  firstname: string;
  lastname: string;
  middlename: string;
  address: string;
  phone_number: number;
  resume: string;
}

export interface Supplier {
  supplier_id: number;
  supplier_name: string;
  categories: string;
  phone_number: number;
  email: string;
  status: SupplierStatus;
}

export interface SupplierPerformance {
  supplier_id: number;
  lead_time: number;
  on_time_delivery: number;
}

export interface Product {
  product_id: number;
  sku: string;
  product_name: string;
  category: string;
  stocks: number;
  stock_maximum: number;
  status: ProductStatus;
  price: number;
  added_by: string;
  supplier_id: number | null;
}

export interface SupplierPurchaseOrder {
  po_id: string;
  supplier_id: number;
  product_id: number;
  quantity: number;
  date_to_deliver: string;
  amount: number;
  status: PurchaseOrderStatus;
  notes: string;
}

export interface OrdersInstore {
  order_instore_id: string;
  date_time: string;
  cashier_id: string;
  total: number;
  is_void: boolean;
}

export interface OrdersInstoreItem {
  item_id: number;
  order_id: string;
  product_id: number;
}

export interface OrdersDelivery {
  order_delivery_id: string;
  date_time: string;
  cashier_id: string;
  total: number;
  is_void: boolean;
}

export interface OrdersDeliveryInformation {
  orders_delivery_information_id: number;
  order_delivery_id: string;
  recipient: string;
  phone: number;
  location: string;
  distance: string;
  delivery_fee: number;
  driver: string;
  preferred_time: string;
}

export interface OrdersDeliveryItem {
  item_id: number;
  order_id: string;
  product_id: number;
}

export interface DeliveryFee {
  delivery_fees_id: number;
  barangay: string;
  purok: string;
  fee: number;
  updated_at: string;
}

export interface InventoryHistoryEntry {
  id: string;
  product_id: number;
  sku: string;
  product_name: string;
  action: "created" | "restocked" | "edited" | "deleted";
  quantity_change: number;
  stock_before: number;
  stock_after: number;
  timestamp: string;
  note: string;
}

export interface RestockRequest {
  request_id: string;
  po_id: string;
  product_id: number;
  supplier_id: number;
  quantity: number;
  date_to_deliver: string;
  amount: number;
  notes: string;
  requested_by: string;
  requested_at: string;
  status: "pending" | "approved" | "rejected";
  admin_reason: string;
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

const STAFFS_STORAGE_KEY = "erp.staffs.v2";
const STAFF_INFORMATION_STORAGE_KEY = "erp.staff-information.v2";
const SUPPLIERS_STORAGE_KEY = "erp.suppliers.v2";
const SUPPLIER_PERFORMANCE_STORAGE_KEY = "erp.supplier-performance.v2";
const PRODUCTS_STORAGE_KEY = "erp.products.v2";
const SUPPLIER_PO_STORAGE_KEY = "erp.supplier-purchase-orders.v2";
const ORDERS_INSTORE_STORAGE_KEY = "erp.orders-instore.v2";
const ORDERS_INSTORE_ITEMS_STORAGE_KEY = "erp.orders-instore-items.v2";
const ORDERS_DELIVERY_STORAGE_KEY = "erp.orders-delivery.v2";
const ORDERS_DELIVERY_INFORMATION_STORAGE_KEY = "erp.orders-delivery-information.v2";
const ORDERS_DELIVERY_ITEMS_STORAGE_KEY = "erp.orders-delivery-items.v2";
const DELIVERY_FEES_STORAGE_KEY = "erp.delivery-fees.v2";
const INVENTORY_HISTORY_STORAGE_KEY = "erp.inventory-history.v2";
const RESTOCK_REQUESTS_STORAGE_KEY = "erp.restock-requests.v1";
const TAX_CONFIGURATION_STORAGE_KEY = "erp.tax-configuration.v1";
const TAX_HISTORY_STORAGE_KEY = "erp.tax-history.v1";
const ERP_STORE_EVENT = "erp-store-updated";

const defaultStaffs: Staff[] = [
  { staff_id: "STF-ADMIN-001", staff_type: "admin", email: "admin@toolhub.com", password: "Admin123!" },
  { staff_id: "STF-CASH-001", staff_type: "cashier", email: "cashier@toolhub.com", password: "Cashier123!" },
  { staff_id: "STF-INV-001", staff_type: "inventory_manager", email: "inventory@toolhub.com", password: "Inventory123!" },
];

const defaultStaffInformation: StaffInformation[] = [
  { staff_info_id: 1, staff_id: "STF-ADMIN-001", firstname: "Miguel", lastname: "Santos", middlename: "", address: "Davao City", phone_number: 639171111111, resume: "" },
  { staff_info_id: 2, staff_id: "STF-CASH-001", firstname: "Clara", lastname: "Reyes", middlename: "", address: "Davao City", phone_number: 639181111111, resume: "" },
  { staff_info_id: 3, staff_id: "STF-INV-001", firstname: "Jasper", lastname: "Cruz", middlename: "", address: "Davao City", phone_number: 639191111111, resume: "" },
];

const defaultSuppliers: Supplier[] = [
  { supplier_id: 1, supplier_name: "Global Hardware Distributors", categories: "Power Tools,Hand Tools", phone_number: 5551234567, email: "contact@globalhd.com", status: "active" },
  { supplier_id: 2, supplier_name: "ProTools Supply Co", categories: "Power Tools,Safety", phone_number: 5552345678, email: "sales@protools.com", status: "active" },
  { supplier_id: 3, supplier_name: "Industrial Fasteners Ltd", categories: "Fasteners", phone_number: 5553456789, email: "orders@indfasteners.com", status: "active" },
  { supplier_id: 4, supplier_name: "ElectroPro Wholesale", categories: "Electrical,Plumbing", phone_number: 5554567890, email: "info@electropro.com", status: "active" },
  { supplier_id: 5, supplier_name: "Safety First Equipment", categories: "Safety", phone_number: 5555678901, email: "sales@safetyfirst.com", status: "inactive" },
];

const defaultSupplierPerformance: SupplierPerformance[] = [
  { supplier_id: 1, lead_time: 6, on_time_delivery: 96 },
  { supplier_id: 2, lead_time: 4, on_time_delivery: 94 },
  { supplier_id: 3, lead_time: 8, on_time_delivery: 98 },
  { supplier_id: 4, lead_time: 5, on_time_delivery: 91 },
  { supplier_id: 5, lead_time: 12, on_time_delivery: 88 },
];

const defaultProducts: Product[] = [
  { product_id: 1, sku: "HW-1001", product_name: "Cordless Drill Professional", category: "Power Tools", stocks: 145, stock_maximum: 50, status: "in_stock", price: 8999, added_by: "STF-INV-001", supplier_id: 1 },
  { product_id: 2, sku: "HW-1002", product_name: "Hammer Set 5-Piece", category: "Hand Tools", stocks: 45, stock_maximum: 100, status: "low", price: 2499, added_by: "STF-INV-001", supplier_id: 1 },
  { product_id: 3, sku: "HW-1003", product_name: "Screwdriver Kit Precision", category: "Hand Tools", stocks: 234, stock_maximum: 80, status: "in_stock", price: 3450, added_by: "STF-INV-001", supplier_id: 1 },
  { product_id: 4, sku: "HW-1004", product_name: "Safety Goggles UV Protection", category: "Safety", stocks: 12, stock_maximum: 200, status: "low", price: 1299, added_by: "STF-INV-001", supplier_id: 5 },
  { product_id: 5, sku: "HW-1005", product_name: "Industrial Bolts M12 (500pk)", category: "Fasteners", stocks: 0, stock_maximum: 150, status: "out", price: 4500, added_by: "STF-INV-001", supplier_id: 3 },
  { product_id: 6, sku: "HW-1006", product_name: "Wire Stripper Multi-gauge", category: "Electrical", stocks: 178, stock_maximum: 60, status: "in_stock", price: 1875, added_by: "STF-INV-001", supplier_id: 4 },
  { product_id: 7, sku: "HW-1007", product_name: "Pipe Wrench Heavy Duty 18\"", category: "Plumbing", stocks: 89, stock_maximum: 40, status: "in_stock", price: 3299, added_by: "STF-INV-001", supplier_id: 4 },
  { product_id: 8, sku: "HW-1008", product_name: "Circular Saw 1500W", category: "Power Tools", stocks: 8, stock_maximum: 30, status: "low", price: 12499, added_by: "STF-INV-001", supplier_id: 2 },
  { product_id: 9, sku: "HW-1009", product_name: "Measuring Tape 25ft", category: "Hand Tools", stocks: 312, stock_maximum: 100, status: "in_stock", price: 1550, added_by: "STF-INV-001", supplier_id: 1 },
  { product_id: 10, sku: "HW-1010", product_name: "Work Gloves Reinforced", category: "Safety", stocks: 156, stock_maximum: 150, status: "in_stock", price: 899, added_by: "STF-INV-001", supplier_id: 5 },
  { product_id: 11, sku: "HW-1011", product_name: "Stainless Steel Nails 3\" (1000pk)", category: "Fasteners", stocks: 23, stock_maximum: 80, status: "low", price: 2800, added_by: "STF-INV-001", supplier_id: 3 },
  { product_id: 12, sku: "HW-1012", product_name: "PVC Pipe 2\" Schedule 40", category: "Plumbing", stocks: 267, stock_maximum: 120, status: "in_stock", price: 1999, added_by: "STF-INV-001", supplier_id: 4 },
];

const defaultSupplierPurchaseOrders: SupplierPurchaseOrder[] = [
  { po_id: "PO-1245", supplier_id: 1, product_id: 1, quantity: 100, date_to_deliver: "2026-04-08T08:00:00", amount: 12450, status: "delivered", notes: "" },
  { po_id: "PO-1246", supplier_id: 1, product_id: 2, quantity: 80, date_to_deliver: "2026-04-05T08:00:00", amount: 8920, status: "in_transit", notes: "" },
  { po_id: "PO-1247", supplier_id: 2, product_id: 8, quantity: 60, date_to_deliver: "2026-04-03T08:00:00", amount: 15680, status: "delivered", notes: "" },
  { po_id: "PO-1248", supplier_id: 3, product_id: 11, quantity: 120, date_to_deliver: "2026-04-01T08:00:00", amount: 6340, status: "delivered", notes: "" },
];

const defaultOrdersInstore: OrdersInstore[] = [
  { order_instore_id: "ORD-000123", date_time: "2026-04-11T09:45:23", cashier_id: "STF-CASH-001", total: 26452, is_void: false },
];

const defaultOrdersInstoreItems: OrdersInstoreItem[] = [
  { item_id: 1, order_id: "ORD-000123", product_id: 1 },
  { item_id: 2, order_id: "ORD-000123", product_id: 1 },
  { item_id: 3, order_id: "ORD-000123", product_id: 4 },
  { item_id: 4, order_id: "ORD-000123", product_id: 4 },
  { item_id: 5, order_id: "ORD-000123", product_id: 4 },
  { item_id: 6, order_id: "ORD-000123", product_id: 4 },
  { item_id: 7, order_id: "ORD-000123", product_id: 4 },
];

const defaultOrdersDelivery: OrdersDelivery[] = [
  { order_delivery_id: "ORD-000124", date_time: "2026-04-11T10:22:15", cashier_id: "STF-CASH-001", total: 29162, is_void: false },
];

const defaultOrdersDeliveryInformations: OrdersDeliveryInformation[] = [
  { orders_delivery_information_id: 1, order_delivery_id: "ORD-000124", recipient: "Jane Smith", phone: 5559876543, location: "123 Main St, Cityville", distance: "8.5", delivery_fee: 12750, driver: "John Doe", preferred_time: "2026-04-11T14:00:00" },
];

const defaultOrdersDeliveryItems: OrdersDeliveryItem[] = [
  { item_id: 1, order_id: "ORD-000124", product_id: 8 },
  { item_id: 2, order_id: "ORD-000124", product_id: 10 },
  { item_id: 3, order_id: "ORD-000124", product_id: 10 },
  { item_id: 4, order_id: "ORD-000124", product_id: 10 },
];

const defaultDeliveryFees: DeliveryFee[] = [
  { delivery_fees_id: 1, barangay: "Poblacion", purok: "1", fee: 4500, updated_at: "2026-04-10T08:00:00" },
  { delivery_fees_id: 2, barangay: "Poblacion", purok: "2", fee: 5500, updated_at: "2026-04-10T08:00:00" },
];

const defaultInventoryHistory: InventoryHistoryEntry[] = [
  { id: "INVH-1001", product_id: 1, sku: "HW-1001", product_name: "Cordless Drill Professional", action: "restocked", quantity_change: 25, stock_before: 120, stock_after: 145, timestamp: "2026-04-14T09:15:00", note: "Warehouse replenishment" },
  { id: "INVH-1002", product_id: 12, sku: "HW-1012", product_name: "PVC Pipe 2\" Schedule 40", action: "edited", quantity_change: 0, stock_before: 267, stock_after: 267, timestamp: "2026-04-14T13:40:00", note: "Updated stock maximum and supplier assignment" },
];

const defaultRestockRequests: RestockRequest[] = [
  {
    request_id: "REQ-1001",
    po_id: "PO-REQ-1001",
    product_id: 5,
    supplier_id: 3,
    quantity: 150,
    date_to_deliver: "2026-04-18T09:00:00",
    amount: 675000,
    notes: "Urgent replenishment for fasteners aisle.",
    requested_by: "STF-INV-001",
    requested_at: "2026-04-15T09:30:00",
    status: "pending",
    admin_reason: "",
  },
];

const defaultTaxConfiguration: TaxConfiguration = {
  tax_configuration_id: 1,
  percentage: 8,
  updated_at: "2026-04-15T09:00:00",
  updated_by: "STF-ADMIN-001",
};

const defaultTaxHistory: TaxHistoryEntry[] = [
  {
    id: "TAXH-1001",
    previous_percentage: 7,
    next_percentage: 8,
    updated_at: "2026-04-15T09:00:00",
    updated_by: "STF-ADMIN-001",
  },
];

export const getProductStatus = (stocks: number, stockMaximum: number): ProductStatus => {
  if (stocks <= 0) return "out";
  if (stocks <= stockMaximum) return "low";
  return "in_stock";
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(ERP_STORE_EVENT, { detail: key }));
}

function createStoredHook<T>(storageKey: string, fallback: T) {
  return function useStoredValue() {
    const [value, setValueState] = useState<T>(() => readStorage(storageKey, fallback));

    useEffect(() => {
      const sync = () => setValueState(readStorage(storageKey, fallback));
      window.addEventListener(ERP_STORE_EVENT, sync as EventListener);
      window.addEventListener("storage", sync);
      return () => {
        window.removeEventListener(ERP_STORE_EVENT, sync as EventListener);
        window.removeEventListener("storage", sync);
      };
    }, []);

    const setValue = (nextValue: T | ((current: T) => T)) => {
      setValueState((current) => {
        const resolved = typeof nextValue === "function" ? nextValue(current) : nextValue;
        writeStorage(storageKey, resolved);
        return resolved;
      });
    };

    return [value, setValue] as const;
  };
}

export const useStaffsData = createStoredHook(STAFFS_STORAGE_KEY, defaultStaffs);
export const useStaffInformationData = createStoredHook(STAFF_INFORMATION_STORAGE_KEY, defaultStaffInformation);
export const useSuppliersData = createStoredHook(SUPPLIERS_STORAGE_KEY, defaultSuppliers);
export const useSupplierPerformanceData = createStoredHook(SUPPLIER_PERFORMANCE_STORAGE_KEY, defaultSupplierPerformance);
export const useProductsData = createStoredHook(PRODUCTS_STORAGE_KEY, defaultProducts);
export const useSupplierPurchaseOrdersData = createStoredHook(SUPPLIER_PO_STORAGE_KEY, defaultSupplierPurchaseOrders);
export const useOrdersInstoreData = createStoredHook(ORDERS_INSTORE_STORAGE_KEY, defaultOrdersInstore);
export const useOrdersInstoreItemsData = createStoredHook(ORDERS_INSTORE_ITEMS_STORAGE_KEY, defaultOrdersInstoreItems);
export const useOrdersDeliveryData = createStoredHook(ORDERS_DELIVERY_STORAGE_KEY, defaultOrdersDelivery);
export const useOrdersDeliveryInformationsData = createStoredHook(ORDERS_DELIVERY_INFORMATION_STORAGE_KEY, defaultOrdersDeliveryInformations);
export const useOrdersDeliveryItemsData = createStoredHook(ORDERS_DELIVERY_ITEMS_STORAGE_KEY, defaultOrdersDeliveryItems);
export const useDeliveryFeesData = createStoredHook(DELIVERY_FEES_STORAGE_KEY, defaultDeliveryFees);
export const useInventoryHistoryData = createStoredHook(INVENTORY_HISTORY_STORAGE_KEY, defaultInventoryHistory);
export const useRestockRequestsData = createStoredHook(RESTOCK_REQUESTS_STORAGE_KEY, defaultRestockRequests);
export const useTaxConfigurationData = createStoredHook(TAX_CONFIGURATION_STORAGE_KEY, defaultTaxConfiguration);
export const useTaxHistoryData = createStoredHook(TAX_HISTORY_STORAGE_KEY, defaultTaxHistory);
