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
  orderId?: string;
  handledBy?: string;
}

export const financeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFinanceSummary: builder.query<FinanceSummary, void>({
      query: () => 'dashboard/summary',
      transformResponse: (response: any) => ({
        total_revenue: Number(response.totalRevenue ?? 0),
        total_expenses: Number(response.totalExpenses ?? 0),
        net_profit: Number(response.totalProfitLoss ?? 0),
        cash_balance: Number(response.totalRevenue ?? 0) - Number(response.totalExpenses ?? 0),
        accounts_receivable: 0,
        accounts_payable: 0,
      }),
      providesTags: ['Finance'],
    }),
    getRevenueExpenseReport: builder.query<FinanceChartEntry[], void>({
      query: () => 'finance/reports/revenue-expenses',
      providesTags: ['Finance'],
    }),
    getTransactions: builder.query<PaginatedResponse<Transaction>, PaginationParams>({
      query: ({ pageNumber, pageSize }) => ({
        url: 'transactions',
        params: {
          page_number: pageNumber,
          page_size: pageSize,
        },
      }),
      transformResponse: (response: any) =>
        normalizePaginatedResponse<Transaction>(
          (Array.isArray(response) ? response : []).map((transaction: any) => ({
            id: String(transaction.id),
            type: String(transaction.type || '').toLowerCase() === 'sale' ? 'revenue' : 'expense',
            description: `Order #${transaction.orderId}`,
            amount: Number(transaction.amount ?? 0),
            total: Number(transaction.amount ?? 0),
            status: String(transaction.status || '').toLowerCase(),
            date: transaction.createdAt,
            orderId: String(transaction.orderId ?? ''),
            handledBy: transaction.handledByUsername,
          })),
        ),
      providesTags: ['Finance'],
    }),
    getExpenses: builder.query<Transaction[], { startDate?: string; endDate?: string } | void>({
      query: (params) => ({
        url: 'expenses',
        params: params || undefined,
      }),
      transformResponse: (response: any) =>
        (Array.isArray(response) ? response : []).map((expense: any) => ({
          id: String(expense.id),
          type: 'expense',
          description: expense.description,
          amount: Number(expense.amount ?? 0),
          total: Number(expense.amount ?? 0),
          status: 'approved',
          date: expense.dateIncurred,
        })),
      providesTags: ['Finance'],
    }),
    createExpense: builder.mutation<Transaction, Partial<Transaction>>({
      query: (expense) => ({
        url: 'expenses',
        method: 'POST',
        body: expense,
      }),
      invalidatesTags: ['Finance'],
    }),
    updateExpenseStatus: builder.mutation<void, { id: string | number; status: string }>({
      query: ({ id, status }) => ({
        url: `expenses/${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Finance'],
    }),
    getAccountsReceivable: builder.query<Receivable[], void>({
      query: () => 'finance/receivables',
      providesTags: ['Finance'],
    }),
    getAccountsPayable: builder.query<Payable[], void>({
      query: () => 'finance/payables',
      providesTags: ['Finance'],
    }),
  }),
});

export const {
  useGetFinanceSummaryQuery,
  useGetRevenueExpenseReportQuery,
  useGetTransactionsQuery,
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseStatusMutation,
  useGetAccountsReceivableQuery,
  useGetAccountsPayableQuery,
} = financeApi;
