import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { Order } from "../types/pos";

export const posService = {
  async getTransactionHistory(params: PaginationParams): Promise<PaginatedResponse<Order>> {
    return apiClient.get<PaginatedResponse<Order>>("/api/pos/history", params);
  },

  async createTransaction(order: Partial<Order>): Promise<Order> {
    return apiClient.post<Order>("/api/pos/transaction", order);
  },
};
