import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { normalizePaginatedResponse } from "../api/pagination";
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
    const response = await apiClient.get<Supplier[]>("/api/suppliers", params);
    return normalizePaginatedResponse(response);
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
    throw new Error("Restock is handled through restock requests in the active backend.");
  },
};
