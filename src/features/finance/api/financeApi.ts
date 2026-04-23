import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { DeliveryFee } from "../../../core/types/finance";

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
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const [transactionsResult, expensesResult] = await Promise.all([
          fetchWithBQ('transactions'),
          fetchWithBQ('expenses'),
        ]);

        const transactions = Array.isArray(transactionsResult.data)
          ? (transactionsResult.data as any[])
          : [];
        const expenses = Array.isArray(expensesResult.data)
          ? (expensesResult.data as any[])
          : [];
        const buckets = new Map<string, FinanceChartEntry>();

        const getBucket = (dateValue?: string) => {
          const date = new Date(dateValue ?? Date.now());
          const month = date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
          const current = buckets.get(month) ?? { month, revenue: 0, expenses: 0, profit: 0 };
          buckets.set(month, current);
          return current;
        };

        transactions.forEach((transaction) => {
          const bucket = getBucket(transaction.createdAt);
          bucket.revenue += Number(transaction.amount ?? 0);
          bucket.profit = bucket.revenue - bucket.expenses;
        });

        expenses.forEach((expense) => {
          const bucket = getBucket(expense.dateIncurred ?? expense.createdAt);
          bucket.expenses += Number(expense.amount ?? 0);
          bucket.profit = bucket.revenue - bucket.expenses;
        });

        return {
          data: Array.from(buckets.values()).sort((a, b) => a.month.localeCompare(b.month)),
        };
      },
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
            type:
              String(transaction.type || '').toLowerCase() === 'sale'
                ? 'revenue'
                : 'expense',
            description:
              String(transaction.type || '').toLowerCase() === 'expense'
                ? 'Operational Expense'
                : `Order #${transaction.orderId}`,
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
          description: expense.description ?? 'Operational Expense',
          amount: Number(expense.amount ?? 0),
          total: Number(expense.amount ?? 0),
          status: 'approved',
          date: expense.dateIncurred,
        })),
      providesTags: ['Finance'],
    }),
    createExpense: builder.mutation<Transaction, Partial<Transaction>>({
      query: (expense: Partial<Transaction>) => ({
        url: 'transactions/expense',
        method: 'POST',
        body: {
          description: expense.description,
          amount: expense.amount ?? 0,
          status: expense.status ?? 'pending',
          source: expense.orderId ?? null,
        },
      }),
      invalidatesTags: ['Finance'],
    }),
    updateExpenseStatus: builder.mutation<void, { id: string | number; status: string }>({
      queryFn: async () => ({
        error: {
          status: 405,
          data: { message: 'Expense approval endpoints are not available in the backup API.' },
        } as any,
      }),
      invalidatesTags: ['Finance'],
    }),
    getAccountsReceivable: builder.query<Receivable[], void>({
      queryFn: async () => ({ data: [] }),
      providesTags: ['Finance'],
    }),
    getAccountsPayable: builder.query<Payable[], void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const expensesResult = await fetchWithBQ('expenses');
        const expenses = Array.isArray(expensesResult.data) ? (expensesResult.data as any[]) : [];

        return {
          data: expenses.map((expense) => ({
            id: String(expense.id),
            description: expense.description ?? 'Inventory Restock',
            amount: Number(expense.amount ?? 0),
            due_date: expense.dateIncurred ?? expense.createdAt,
            source: expense.supplierName ?? expense.warehouseName ?? 'Operations',
            status: 'recorded',
          })),
        };
      },
      providesTags: ['Finance'],
    }),
    getDeliveryFees: builder.query<PaginatedResponse<DeliveryFee>, PaginationParams | void>({
      query: (params) => ({
        url: 'deliveryfees',
        params: params ? {
          page_number: params.pageNumber,
          page_size: params.pageSize,
        } : undefined,
      }),
      transformResponse: (response: any) =>
        normalizePaginatedResponse<DeliveryFee>({
          ...response,
          data: (Array.isArray(response.data) ? response.data : []).map((fee: any) => ({
            id: String(fee.id),
            barangay: fee.barangay,
            purok: fee.purok,
            fee: Number(fee.fee ?? 0),
            is_archived: !!fee.isArchived,
            created_at: fee.createdAt,
            updated_at: fee.updatedAt,
          })),
        }),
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
  useGetDeliveryFeesQuery,
} = financeApi;
