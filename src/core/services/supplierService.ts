import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { Supplier } from "../types/supplier";

export interface RestockRequest {
  adminId: string;
  estimatedCost: number;
  items: {
    productId: number;
    quantity: number;
    unitCost: number;
  }[];
}

export const supplierService = {
  async getSuppliers(params: PaginationParams): Promise<PaginatedResponse<Supplier>> {
    return apiClient.get<PaginatedResponse<Supplier>>("/api/suppliers", params);
  },

  async getSupplier(id: number): Promise<Supplier> {
    return apiClient.get<Supplier>(`/api/suppliers/${id}`);
  },

  async createSupplier(supplier: Partial<Supplier>): Promise<Supplier> {
    return apiClient.post<Supplier>("/api/suppliers", supplier);
  },

  async updateSupplier(id: number, supplier: Partial<Supplier>): Promise<void> {
    return apiClient.put<void>(`/api/suppliers/${id}`, supplier);
  },

  async restock(supplierId: number, request: RestockRequest): Promise<{ poId: string; smsStatus: string }> {
    return apiClient.post<{ poId: string; smsStatus: string }>(`/api/suppliers/${supplierId}/restock`, request);
  },
};
