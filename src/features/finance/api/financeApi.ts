import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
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
  due_date: string;
  status: string;
}

export interface Payable {
  id: string;
  description: string;
  amount: number;
  due_date: string;
  source: string;
  status: string;
}

export interface FinanceChartEntry {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export interface Transaction {
  id: string;
  type: 'revenue' | 'expense';
  description: string;
  amount: number;
  total: number;
  status: string;
  date: string;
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
      query: ({ pageNumber, pageSize }) => ({
        url: '/finance/transactions',
        params: {
          page_number: pageNumber,
          page_size: pageSize,
        },
      }),
      transformResponse: normalizePaginatedResponse<Transaction>,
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
