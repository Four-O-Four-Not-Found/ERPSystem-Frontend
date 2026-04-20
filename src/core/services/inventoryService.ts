import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { Product } from "../types/inventory";

export const inventoryService = {
  async getProducts(params: PaginationParams): Promise<PaginatedResponse<Product>> {
    return apiClient.get<PaginatedResponse<Product>>("/api/inventory", params);
  },

  async createProduct(product: Partial<Product>): Promise<Product> {
    return apiClient.post<Product>("/api/inventory", product);
  },

  async updateProduct(id: number, product: Partial<Product>): Promise<void> {
    return apiClient.put<void>(`/api/inventory/${id}`, product);
  },
};
