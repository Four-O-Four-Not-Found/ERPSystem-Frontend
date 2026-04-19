import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export interface FinanceSummary {
  total_revenue: number;
  total_expenses: number;
  net_profit: number;
  cash_balance: number;
}

export interface FinanceChartEntry {
  month: string;
  revenue: number;
}

export interface Transaction {
  id: string;
  type: 'revenue' | 'expense';
  description: string;
  amount: string;
  date: string;
  status: 'completed' | 'pending';
}

export const financeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFinanceSummary: builder.query<FinanceSummary, void>({
      query: () => '/finance/summary',
      providesTags: ['Finance'],
    }),
    getRevenueExpenseReport: builder.query<FinanceChartEntry[], void>({
      query: () => '/finance/reports/revenue-expenses',
      providesTags: ['Finance'],
    }),
    getTransactions: builder.query<PaginatedResponse<Transaction>, PaginationParams>({
      query: (params) => ({
        url: '/finance/transactions',
        params,
      }),
      providesTags: ['Finance'],
    }),
    createExpense: builder.mutation<Transaction, Partial<Transaction>>({
      query: (expense) => ({
        url: '/finance/expense',
        method: 'POST',
        body: expense,
      }),
      invalidatesTags: ['Finance'],
    }),
    updateExpenseStatus: builder.mutation<void, { id: string | number; status: string }>({
      query: ({ id, status }) => ({
        url: `/finance/expense/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Finance'],
    }),
  }),
});

export const {
  useGetFinanceSummaryQuery,
  useGetRevenueExpenseReportQuery,
  useGetTransactionsQuery,
  useCreateExpenseMutation,
  useUpdateExpenseStatusMutation,
} = financeApi;
