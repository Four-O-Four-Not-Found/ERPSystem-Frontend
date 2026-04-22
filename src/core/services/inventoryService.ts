import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { normalizePaginatedResponse } from "../api/pagination";
import { Product } from "../types/inventory";

export const inventoryService = {
  async getProducts(params: PaginationParams): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<PaginatedResponse<Product> | Product[]>("/api/products", params);
    return normalizePaginatedResponse(response);
  },

  async createProduct(product: Partial<Product>): Promise<Product> {
    return apiClient.post<Product>("/api/products", product);
  },

  async updateProduct(id: number, product: Partial<Product>): Promise<void> {
    return apiClient.put<void>(`/api/products/${id}`, product);
  },
};
