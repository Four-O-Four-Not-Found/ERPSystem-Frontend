import { SupplierPerformance } from "../types/supplier";

export const mockPerformanceData: SupplierPerformance[] = [
  {
    supplier_id: 1,
    lead_time: 3,
    on_time_delivery: 0.95,
    total_spend: 1250000,
    avg_fulfillment_days: 2.8
  },
  {
    supplier_id: 2,
    lead_time: 5,
    on_time_delivery: 0.88,
    total_spend: 850000,
    avg_fulfillment_days: 4.5
  },
  {
    supplier_id: 3,
    lead_time: 2,
    on_time_delivery: 0.98,
    total_spend: 2100000,
    avg_fulfillment_days: 1.9
  }
];
