import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { Expense } from "../types/finance";

export const financeService = {
  async getExpenses(params: PaginationParams): Promise<PaginatedResponse<Expense>> {
    return apiClient.get<PaginatedResponse<Expense>>("/api/finance/expenses", params);
  },

  async createExpense(expense: Partial<Expense>): Promise<Expense> {
    return apiClient.post<Expense>("/api/finance/expenses", expense);
  },
};
