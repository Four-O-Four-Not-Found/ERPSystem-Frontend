import { baseApi } from "../../../core/api/baseApi";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export interface FinanceSummary {
  total_revenue: number;
  total_expenses: number;
  net_profit: number;
  cash_balance: number;
  accounts_receivable: number;
  accounts_payable: number;
}

export interface Receivable {
  id: string;
  customer: string;
  amount: number;
  dueDate: string;
  status: string;
}

export interface Payable {
  id: string;
  description: string;
  amount: number;
  dueDate: string;
  source: string;
  status: string;
}

export interface FinanceChartEntry {
  month: string;
  revenue: number;
}

export interface Transaction {
  expense_id: string; // Synced with expenses.expense_id
  type: 'revenue' | 'expense';
  description: string;
  amount: string;
  category: string;
  logged_by?: string;
  status: string;
  created_at: string;
  updated_at?: string;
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
    getAccountsReceivable: builder.query<Receivable[], void>({
      query: () => '/finance/receivables',
      providesTags: ['Finance'],
    }),
    getAccountsPayable: builder.query<Payable[], void>({
      query: () => '/finance/payables',
      providesTags: ['Finance'],
    }),
  }),
});

export const {
  useGetFinanceSummaryQuery,
  useGetRevenueExpenseReportQuery,
  useGetTransactionsQuery,
  useCreateExpenseMutation,
  useUpdateExpenseStatusMutation,
  useGetAccountsReceivableQuery,
  useGetAccountsPayableQuery,
} = financeApi;
