import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { normalizePaginatedResponse } from "../api/pagination";
import { Expense } from "../types/finance";

export const financeService = {
  async getExpenses(params: PaginationParams): Promise<PaginatedResponse<Expense>> {
    const response = await apiClient.get<Expense[]>("/api/expenses", params);
    return normalizePaginatedResponse(response);
  },

  async createExpense(expense: Partial<Expense>): Promise<Expense> {
    throw new Error("Expense creation is not supported by the active backend.");
  },
};
