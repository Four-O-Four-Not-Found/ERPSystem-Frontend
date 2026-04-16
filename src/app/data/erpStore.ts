import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export type StaffType = "admin" | "cashier" | "inventory_manager";
export type ProductStatus = "in_stock" | "low" | "out";
export type SupplierStatus = "active" | "inactive";
export type PurchaseOrderStatus = "pending" | "in_transit" | "delivered";

export interface Staff {
  staff_id: string;
  staff_type: StaffType;
  email: string;
  password: string;
  status: "active" | "inactive";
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

const defaultStaffs: Staff[] = [];

const defaultStaffInformation: StaffInformation[] = [];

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

function normalizeProductRow(row: Product): Product {
  return {
    product_id: Number(row.product_id),
    sku: row.sku,
    product_name: row.product_name,
    category: row.category,
    stocks: Number(row.stocks),
    stock_maximum: Number(row.stock_maximum),
    status: row.status,
    price: Number(row.price),
    added_by: row.added_by,
    supplier_id: row.supplier_id === null ? null : Number(row.supplier_id),
  };
}

function normalizeStaffRow(row: Staff): Staff {
  return {
    staff_id: row.staff_id,
    staff_type: row.staff_type,
    email: row.email,
    password: row.password ?? "",
    status: row.status === "inactive" ? "inactive" : "active",
  };
}

function normalizeStaffInformationRow(row: StaffInformation): StaffInformation {
  return {
    staff_info_id: Number(row.staff_info_id),
    staff_id: row.staff_id,
    firstname: row.firstname,
    lastname: row.lastname,
    middlename: row.middlename ?? "",
    address: row.address ?? "",
    phone_number: Number(row.phone_number ?? 0),
    resume: row.resume ?? "",
  };
}

type SupabaseSyncConfig<T extends Record<string, unknown>, K extends keyof T> = {
  tableName: string;
  primaryKey: K;
  rows: T[];
  normalizeRow: (row: T) => T;
};

type SupabaseArrayHookConfig<T extends Record<string, unknown>, K extends keyof T> = {
  storageKey: string;
  fallback: T[];
  tableName: string;
  primaryKey: K;
  orderColumn: keyof T;
  normalizeRow: (row: T) => T;
};

async function syncArrayTableToSupabase<T extends Record<string, unknown>, K extends keyof T>({
  tableName,
  primaryKey,
  rows,
  normalizeRow,
}: SupabaseSyncConfig<T, K>) {
  const normalizedRows = rows.map(normalizeRow);

  const { error: upsertError } = await supabase
    .from(tableName)
    .upsert(normalizedRows, { onConflict: String(primaryKey) });

  if (upsertError) {
    throw upsertError;
  }

  const { data: existingRows, error: existingRowsError } = await supabase
    .from(tableName)
    .select(String(primaryKey));

  if (existingRowsError) {
    throw existingRowsError;
  }

  const keepValues = new Set(normalizedRows.map((row) => row[primaryKey]));
  const deleteValues = (existingRows ?? [])
    .map((row) => row[primaryKey] as T[K])
    .filter((value) => !keepValues.has(value));

  if (deleteValues.length === 0) {
    return;
  }

  const { error: deleteError } = await supabase
    .from(tableName)
    .delete()
    .in(String(primaryKey), deleteValues as never[]);

  if (deleteError) {
    throw deleteError;
  }
}

async function syncProductsToSupabase(products: Product[]) {
  await syncArrayTableToSupabase({
    tableName: "products",
    primaryKey: "product_id",
    rows: products,
    normalizeRow: normalizeProductRow,
  });
}

function normalizeOrdersInstoreRow(row: OrdersInstore): OrdersInstore {
  return {
    order_instore_id: row.order_instore_id,
    date_time: row.date_time,
    cashier_id: row.cashier_id,
    total: Number(row.total),
    is_void: Boolean(row.is_void),
  };
}

function normalizeOrdersInstoreItemRow(row: OrdersInstoreItem): OrdersInstoreItem {
  return {
    item_id: Number(row.item_id),
    order_id: row.order_id,
    product_id: Number(row.product_id),
  };
}

function normalizeOrdersDeliveryRow(row: OrdersDelivery): OrdersDelivery {
  return {
    order_delivery_id: row.order_delivery_id,
    date_time: row.date_time,
    cashier_id: row.cashier_id,
    total: Number(row.total),
    is_void: Boolean(row.is_void),
  };
}

function normalizeOrdersDeliveryInformationRow(row: OrdersDeliveryInformation): OrdersDeliveryInformation {
  return {
    orders_delivery_information_id: Number(row.orders_delivery_information_id),
    order_delivery_id: row.order_delivery_id,
    recipient: row.recipient,
    phone: Number(row.phone),
    location: row.location,
    distance: row.distance,
    delivery_fee: Number(row.delivery_fee),
    driver: row.driver,
    preferred_time: row.preferred_time,
  };
}

function normalizeOrdersDeliveryItemRow(row: OrdersDeliveryItem): OrdersDeliveryItem {
  return {
    item_id: Number(row.item_id),
    order_id: row.order_id,
    product_id: Number(row.product_id),
  };
}

function createSupabaseArrayHook<T extends Record<string, unknown>, K extends keyof T>({
  storageKey,
  fallback,
  tableName,
  primaryKey,
  orderColumn,
  normalizeRow,
}: SupabaseArrayHookConfig<T, K>) {
  return function useSupabaseArrayData() {
    const [value, setValueState] = useState<T[]>(() => readStorage(storageKey, fallback));

    useEffect(() => {
      let isMounted = true;

      const syncLocalValue = () => {
        if (!isMounted) {
          return;
        }
        setValueState(readStorage(storageKey, fallback));
      };

      const loadRows = async () => {
        const { data, error } = await supabase
          .from(tableName)
          .select("*")
          .order(String(orderColumn), { ascending: true });

        if (error) {
          syncLocalValue();
          return;
        }

        if (!data || data.length === 0) {
          writeStorage(storageKey, fallback);
          if (isMounted) {
            setValueState(fallback);
          }
          try {
            await syncArrayTableToSupabase({
              tableName,
              primaryKey,
              rows: fallback,
              normalizeRow,
            });
          } catch {
            // Keep local fallback if initial seed fails.
          }
          return;
        }

        const normalized = data.map((row) => normalizeRow(row as T));
        writeStorage(storageKey, normalized);
        if (isMounted) {
          setValueState(normalized);
        }
      };

      void loadRows();

      window.addEventListener(ERP_STORE_EVENT, syncLocalValue as EventListener);
      window.addEventListener("storage", syncLocalValue);

      return () => {
        isMounted = false;
        window.removeEventListener(ERP_STORE_EVENT, syncLocalValue as EventListener);
        window.removeEventListener("storage", syncLocalValue);
      };
    }, [fallback, normalizeRow, orderColumn, primaryKey, storageKey, tableName]);

    const setValue = (nextValue: T[] | ((current: T[]) => T[])) => {
      setValueState((current) => {
        const resolved = typeof nextValue === "function" ? nextValue(current) : nextValue;
        writeStorage(storageKey, resolved);
        void syncArrayTableToSupabase({
          tableName,
          primaryKey,
          rows: resolved,
          normalizeRow,
        }).catch(() => {
          // Local state remains usable even if remote sync fails.
        });
        return resolved;
      });
    };

    return [value, setValue] as const;
  };
}

export function useProductsData() {
  const [products, setProductsState] = useState<Product[]>(() => readStorage(PRODUCTS_STORAGE_KEY, defaultProducts));

  useEffect(() => {
    let isMounted = true;

    const syncLocalProducts = () => {
      if (!isMounted) {
        return;
      }
      setProductsState(readStorage(PRODUCTS_STORAGE_KEY, defaultProducts));
    };

    const loadProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("product_id", { ascending: true });

      if (error) {
        syncLocalProducts();
        return;
      }

      if (!data || data.length === 0) {
        writeStorage(PRODUCTS_STORAGE_KEY, defaultProducts);
        setProductsState(defaultProducts);
        try {
          await syncProductsToSupabase(defaultProducts);
        } catch {
          // Keep local fallback if initial seed fails.
        }
        return;
      }

      const normalized = data.map((row) => normalizeProductRow(row as Product));
      writeStorage(PRODUCTS_STORAGE_KEY, normalized);
      if (isMounted) {
        setProductsState(normalized);
      }
    };

    void loadProducts();

    window.addEventListener(ERP_STORE_EVENT, syncLocalProducts as EventListener);
    window.addEventListener("storage", syncLocalProducts);

    return () => {
      isMounted = false;
      window.removeEventListener(ERP_STORE_EVENT, syncLocalProducts as EventListener);
      window.removeEventListener("storage", syncLocalProducts);
    };
  }, []);

  const setProducts = (nextValue: Product[] | ((current: Product[]) => Product[])) => {
    setProductsState((current) => {
      const resolved = typeof nextValue === "function" ? nextValue(current) : nextValue;
      writeStorage(PRODUCTS_STORAGE_KEY, resolved);
      void syncProductsToSupabase(resolved).catch(() => {
        // Local state remains usable even if remote sync fails.
      });
      return resolved;
    });
  };

  return [products, setProducts] as const;
}

export const useStaffsData = createSupabaseArrayHook({
  storageKey: STAFFS_STORAGE_KEY,
  fallback: defaultStaffs,
  tableName: "staff_directory",
  primaryKey: "staff_id",
  orderColumn: "staff_id",
  normalizeRow: normalizeStaffRow,
});
export const useStaffInformationData = createSupabaseArrayHook({
  storageKey: STAFF_INFORMATION_STORAGE_KEY,
  fallback: defaultStaffInformation,
  tableName: "staff_information",
  primaryKey: "staff_info_id",
  orderColumn: "staff_info_id",
  normalizeRow: normalizeStaffInformationRow,
});
export const useSuppliersData = createStoredHook(SUPPLIERS_STORAGE_KEY, defaultSuppliers);
export const useSupplierPerformanceData = createStoredHook(SUPPLIER_PERFORMANCE_STORAGE_KEY, defaultSupplierPerformance);
export const useSupplierPurchaseOrdersData = createStoredHook(SUPPLIER_PO_STORAGE_KEY, defaultSupplierPurchaseOrders);
export const useOrdersInstoreData = createSupabaseArrayHook({
  storageKey: ORDERS_INSTORE_STORAGE_KEY,
  fallback: defaultOrdersInstore,
  tableName: "orders_instore",
  primaryKey: "order_instore_id",
  orderColumn: "date_time",
  normalizeRow: normalizeOrdersInstoreRow,
});
export const useOrdersInstoreItemsData = createSupabaseArrayHook({
  storageKey: ORDERS_INSTORE_ITEMS_STORAGE_KEY,
  fallback: defaultOrdersInstoreItems,
  tableName: "orders_instore_items",
  primaryKey: "item_id",
  orderColumn: "item_id",
  normalizeRow: normalizeOrdersInstoreItemRow,
});
export const useOrdersDeliveryData = createSupabaseArrayHook({
  storageKey: ORDERS_DELIVERY_STORAGE_KEY,
  fallback: defaultOrdersDelivery,
  tableName: "orders_delivery",
  primaryKey: "order_delivery_id",
  orderColumn: "date_time",
  normalizeRow: normalizeOrdersDeliveryRow,
});
export const useOrdersDeliveryInformationsData = createSupabaseArrayHook({
  storageKey: ORDERS_DELIVERY_INFORMATION_STORAGE_KEY,
  fallback: defaultOrdersDeliveryInformations,
  tableName: "orders_delivery_information",
  primaryKey: "orders_delivery_information_id",
  orderColumn: "orders_delivery_information_id",
  normalizeRow: normalizeOrdersDeliveryInformationRow,
});
export const useOrdersDeliveryItemsData = createSupabaseArrayHook({
  storageKey: ORDERS_DELIVERY_ITEMS_STORAGE_KEY,
  fallback: defaultOrdersDeliveryItems,
  tableName: "orders_delivery_items",
  primaryKey: "item_id",
  orderColumn: "item_id",
  normalizeRow: normalizeOrdersDeliveryItemRow,
});
export const useDeliveryFeesData = createStoredHook(DELIVERY_FEES_STORAGE_KEY, defaultDeliveryFees);
export const useInventoryHistoryData = createStoredHook(INVENTORY_HISTORY_STORAGE_KEY, defaultInventoryHistory);
export const useRestockRequestsData = createStoredHook(RESTOCK_REQUESTS_STORAGE_KEY, defaultRestockRequests);
export const useTaxConfigurationData = createStoredHook(TAX_CONFIGURATION_STORAGE_KEY, defaultTaxConfiguration);
export const useTaxHistoryData = createStoredHook(TAX_HISTORY_STORAGE_KEY, defaultTaxHistory);
