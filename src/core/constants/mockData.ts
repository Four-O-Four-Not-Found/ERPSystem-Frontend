import { Staff, StaffInformation } from "../types/auth";
import { Product, InventoryHistoryEntry, RestockRequest } from "../types/inventory";
import { Supplier, SupplierPerformance, SupplierPurchaseOrder } from "../types/supplier";
import { OrdersInstore, OrdersInstoreItem, OrdersDelivery, OrdersDeliveryInformation, OrdersDeliveryItem } from "../types/pos";
import { DeliveryFee, TaxConfiguration, TaxHistoryEntry } from "../types/finance";

export const defaultSuppliers: Supplier[] = [
  { supplier_id: 1, supplier_name: "Global Hardware Distributors", categories: "Power Tools,Hand Tools", phone_number: 5551234567, email: "contact@globalhd.com", status: "active" },
  { supplier_id: 2, supplier_name: "ProTools Supply Co", categories: "Power Tools,Safety", phone_number: 5552345678, email: "sales@protools.com", status: "active" },
  { supplier_id: 3, supplier_name: "Industrial Fasteners Ltd", categories: "Fasteners", phone_number: 5553456789, email: "orders@indfasteners.com", status: "active" },
  { supplier_id: 4, supplier_name: "ElectroPro Wholesale", categories: "Electrical,Plumbing", phone_number: 5554567890, email: "info@electropro.com", status: "active" },
  { supplier_id: 5, supplier_name: "Safety First Equipment", categories: "Safety", phone_number: 5555678901, email: "sales@safetyfirst.com", status: "inactive" },
];

export const defaultSupplierPerformance: SupplierPerformance[] = [
  { supplier_id: 1, lead_time: 6, on_time_delivery: 96 },
  { supplier_id: 2, lead_time: 4, on_time_delivery: 94 },
  { supplier_id: 3, lead_time: 8, on_time_delivery: 98 },
  { supplier_id: 4, lead_time: 5, on_time_delivery: 91 },
  { supplier_id: 5, lead_time: 12, on_time_delivery: 88 },
];

export const defaultProducts: Product[] = [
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

export const defaultSupplierPurchaseOrders: SupplierPurchaseOrder[] = [
  { po_id: "PO-1245", supplier_id: 1, product_id: 1, quantity: 100, date_to_deliver: "2026-04-08T08:00:00", amount: 12450, status: "delivered", notes: "" },
  { po_id: "PO-1246", supplier_id: 1, product_id: 2, quantity: 80, date_to_deliver: "2026-04-05T08:00:00", amount: 8920, status: "in_transit", notes: "" },
  { po_id: "PO-1247", supplier_id: 2, product_id: 8, quantity: 60, date_to_deliver: "2026-04-03T08:00:00", amount: 15680, status: "delivered", notes: "" },
  { po_id: "PO-1248", supplier_id: 3, product_id: 11, quantity: 120, date_to_deliver: "2026-04-01T08:00:00", amount: 6340, status: "delivered", notes: "" },
];

export const defaultOrdersInstore: OrdersInstore[] = [
  { order_instore_id: "ORD-000123", date_time: "2026-04-11T09:45:23", cashier_id: "STF-CASH-001", total: 26452, is_void: false },
];

export const defaultOrdersInstoreItems: OrdersInstoreItem[] = [
  { item_id: 1, order_id: "ORD-000123", product_id: 1 },
  { item_id: 2, order_id: "ORD-000123", product_id: 1 },
  { item_id: 3, order_id: "ORD-000123", product_id: 4 },
  { item_id: 4, order_id: "ORD-000123", product_id: 4 },
  { item_id: 5, order_id: "ORD-000123", product_id: 4 },
  { item_id: 6, order_id: "ORD-000123", product_id: 4 },
  { item_id: 7, order_id: "ORD-000123", product_id: 4 },
];

export const defaultOrdersDelivery: OrdersDelivery[] = [
  { order_delivery_id: "ORD-000124", date_time: "2026-04-11T10:22:15", cashier_id: "STF-CASH-001", total: 29162, is_void: false },
];

export const defaultOrdersDeliveryInformations: OrdersDeliveryInformation[] = [
  { orders_delivery_information_id: 1, order_delivery_id: "ORD-000124", recipient: "Jane Smith", phone: 5559876543, location: "123 Main St, Cityville", distance: "8.5", delivery_fee: 12750, driver: "John Doe", preferred_time: "2026-04-11T14:00:00" },
];

export const defaultOrdersDeliveryItems: OrdersDeliveryItem[] = [
  { item_id: 1, order_id: "ORD-000124", product_id: 8 },
  { item_id: 2, order_id: "ORD-000124", product_id: 10 },
  { item_id: 3, order_id: "ORD-000124", product_id: 10 },
  { item_id: 4, order_id: "ORD-000124", product_id: 10 },
];

export const defaultDeliveryFees: DeliveryFee[] = [
  { delivery_fees_id: 1, barangay: "Poblacion", purok: "1", fee: 4500, updated_at: "2026-04-10T08:00:00" },
  { delivery_fees_id: 2, barangay: "Poblacion", purok: "2", fee: 5500, updated_at: "2026-04-10T08:00:00" },
];

export const defaultInventoryHistory: InventoryHistoryEntry[] = [
  { id: "INVH-1001", product_id: 1, sku: "HW-1001", product_name: "Cordless Drill Professional", action: "restocked", quantity_change: 25, stock_before: 120, stock_after: 145, timestamp: "2026-04-14T09:15:00", note: "Warehouse replenishment" },
  { id: "INVH-1002", product_id: 12, sku: "HW-1012", product_name: "PVC Pipe 2\" Schedule 40", action: "edited", quantity_change: 0, stock_before: 267, stock_after: 267, timestamp: "2026-04-14T13:40:00", note: "Updated stock maximum and supplier assignment" },
];

export const defaultRestockRequests: RestockRequest[] = [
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

export const defaultTaxConfiguration: TaxConfiguration = {
  tax_configuration_id: 1,
  percentage: 8,
  updated_at: "2026-04-15T09:00:00",
  updated_by: "STF-ADMIN-001",
};

export const defaultTaxHistory: TaxHistoryEntry[] = [
  {
    id: "TAXH-1001",
    previous_percentage: 7,
    next_percentage: 8,
    updated_at: "2026-04-15T09:00:00",
    updated_by: "STF-ADMIN-001",
  },
];
