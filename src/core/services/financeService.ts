import { apiClient } from "../api/apiClient";
import { PaginatedResponse, PaginationParams } from "../api/types";
import { Expense } from "../types/finance";

export const financeService = {
  async getExpenses(params: PaginationParams): Promise<PaginatedResponse<Expense>> {
    // Backend uses 'transactions' endpoint for combined ledger, or we filter it
    return apiClient.get<PaginatedResponse<Expense>>("/api/finance/transactions", params);
  },

  async createExpense(expense: Partial<Expense>): Promise<Expense> {
    // Backend uses singular 'expense' for POST
    return apiClient.post<Expense>("/api/finance/expense", expense);
  },
};
