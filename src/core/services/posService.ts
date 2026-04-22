import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { normalizePaginatedResponse } from "../api/pagination";
import { Order } from "../types/pos";

export const posService = {
  async getTransactionHistory(params: PaginationParams): Promise<PaginatedResponse<Order>> {
    const response = await apiClient.get<Order[]>("/api/orders", params);
    return normalizePaginatedResponse(response);
  },

  async createTransaction(order: Partial<Order>): Promise<Order> {
    return apiClient.post<Order>("/api/orders", order);
  },
};
