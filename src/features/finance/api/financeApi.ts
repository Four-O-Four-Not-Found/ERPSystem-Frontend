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
  type: "revenue" | "expense";
  description: string;
  amount: number;
  total: number;
  status: string;
  date: string;
  created_at: string;
  updated_at?: string;
  order_id?: string;
  handledBy?: string;
  handled_by_id: string;
  amount_given?: number;
  change_amount?: number;
  payment_method?: number; // 0: Cash, 1: Card, 2: Online
  items?: any[];
  expense_request_id?: string;
  purchase_order_id?: string;
  is_archived: boolean;
}

export enum ExpenseRequestStatus {
  Pending = 0,
  Approved = 1,
  Rejected = 2,
}

export interface ExpenseRequest {
  id: string;
  title: string;
  description?: string;
  amount: number;
  category: string;
  requested_by_id: string;
  requested_by_name: string;
  approved_by_id?: string;
  approved_by_name?: string;
  status: ExpenseRequestStatus;
  admin_notes?: string;
  created_at: string;
}

export interface FinanceRangeParams {
  startDate?: string;
  endDate?: string;
}

export interface FinanceOverviewSnapshot {
  summary: FinanceSummary;
  chart: FinanceChartEntry[];
}

const FINANCE_OVERVIEW_PAGE_SIZE = 1000;

const getCollectionItems = (response: any): any[] =>
  Array.isArray(response)
    ? response
    : (response?.Data ?? response?.data ?? response?.items ?? []);

const getTotalRecords = (response: any, fallbackCount: number): number =>
  Number(
    response?.TotalRecords ??
      response?.total_records ??
      response?.totalRecords ??
      fallbackCount,
  );

const resolveTransactionKind = (
  transaction: any,
): "revenue" | "refund" | "expense" => {
  const typeValue = Number(transaction.type);
  if (
    (transaction.orderId || transaction.order_id) &&
    !(transaction.purchaseOrderId || transaction.purchase_order_id) &&
    !(transaction.expenseRequestId || transaction.expense_request_id)
  ) {
    return "revenue";
  }
  if (
    transaction.purchaseOrderId ||
    transaction.purchase_order_id ||
    transaction.expenseRequestId ||
    transaction.expense_request_id
  ) {
    return "expense";
  }
  if (typeValue === 1) return "refund";
  if (typeValue === 2) return "expense";
  return "revenue";
};

const buildFinanceChartData = (
  transactions: any[],
  expenses: any[],
): FinanceChartEntry[] => {
  const buckets = new Map<string, FinanceChartEntry & { sortKey: number }>();

  const getBucket = (dateValue?: string) => {
    const date = new Date(dateValue ?? "");
    if (Number.isNaN(date.getTime())) {
      return null;
    }

    const bucketKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    const label = date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
    });
    const current = buckets.get(bucketKey) ?? {
      month: label,
      revenue: 0,
      expenses: 0,
      profit: 0,
      sortKey: new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
      ).getTime(),
    };
    buckets.set(bucketKey, current);
    return current;
  };

  transactions.forEach((transaction) => {
    const bucket = getBucket(transaction.createdAt ?? transaction.created_at);
    if (!bucket) {
      return;
    }
    const amount = Number(transaction.amount ?? transaction.Amount ?? 0);
    const kind = resolveTransactionKind(transaction);

    if (kind === "revenue") {
      bucket.revenue += amount;
    } else if (kind === "refund") {
      bucket.revenue -= amount;
    }

    bucket.profit = bucket.revenue - bucket.expenses;
  });

  expenses.forEach((expense) => {
    const bucket = getBucket(
      expense.date_incurred ??
        expense.dateIncurred ??
        expense.created_at ??
        expense.createdAt,
    );
    if (!bucket) {
      return;
    }
    bucket.expenses += Number(expense.amount ?? 0);
    bucket.profit = bucket.revenue - bucket.expenses;
  });

  return Array.from(buckets.values())
    .sort((a, b) => a.sortKey - b.sortKey)
    .map(({ sortKey: _sortKey, ...entry }) => entry);
};

const buildFinanceSummary = (
  transactions: any[],
  expenses: any[],
): FinanceSummary => {
  const totalRevenue = transactions.reduce((acc, transaction) => {
    const amount = Number(transaction.amount ?? transaction.Amount ?? 0);
    const kind = resolveTransactionKind(transaction);

    if (kind === "revenue") {
      return acc + amount;
    }

    if (kind === "refund") {
      return acc - amount;
    }

    return acc;
  }, 0);

  const totalExpenses = expenses.reduce(
    (acc, expense) => acc + Number(expense.amount ?? 0),
    0,
  );

  return {
    total_revenue: totalRevenue,
    total_expenses: totalExpenses,
    net_profit: totalRevenue - totalExpenses,
    cash_balance: totalRevenue - totalExpenses,
    accounts_receivable: 0,
    accounts_payable: 0,
  };
};

const fetchAllTransactions = async (
  fetchWithBQ: any,
  params?: FinanceRangeParams,
) => {
  const firstTransactionsResult = await fetchWithBQ({
    url: "transactions",
    params: {
      page_number: 1,
      page_size: FINANCE_OVERVIEW_PAGE_SIZE,
      ...(params || {}),
    },
  });

  if (firstTransactionsResult.error) {
    return { error: firstTransactionsResult.error as any };
  }

  const firstTransactionPage = getCollectionItems(firstTransactionsResult.data);
  const totalTransactionRecords = getTotalRecords(
    firstTransactionsResult.data,
    firstTransactionPage.length,
  );
  const totalTransactionPages = Math.max(
    1,
    Math.ceil(totalTransactionRecords / FINANCE_OVERVIEW_PAGE_SIZE),
  );
  const remainingTransactionPages =
    totalTransactionPages > 1
      ? await Promise.all(
          Array.from({ length: totalTransactionPages - 1 }, (_, index) =>
            fetchWithBQ({
              url: "transactions",
              params: {
                page_number: index + 2,
                page_size: FINANCE_OVERVIEW_PAGE_SIZE,
                ...(params || {}),
              },
            }),
          ),
        )
      : [];

  const failedTransactionPage = remainingTransactionPages.find(
    (result: any) => result.error,
  );
  if (failedTransactionPage?.error) {
    return { error: failedTransactionPage.error as any };
  }

  return {
    data: [
      ...firstTransactionPage,
      ...remainingTransactionPages.flatMap((result: any) =>
        getCollectionItems(result.data),
      ),
    ],
  };
};

export const financeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFinanceSummary: builder.query<FinanceSummary, void>({
      query: () => "dashboard/summary",
      transformResponse: (response: any) => ({
        total_revenue: Number(response.totalRevenue ?? 0),
        total_expenses: Number(response.totalExpenses ?? 0),
        net_profit: Number(response.netProfit ?? response.totalProfitLoss ?? 0),
        cash_balance:
          Number(response.totalRevenue ?? 0) -
          Number(response.totalExpenses ?? 0),
        accounts_receivable: 0,
        accounts_payable: Number(response.accountsPayable ?? 0),
      }),
      providesTags: ["Finance"],
    }),
    getRevenueExpenseReport: builder.query<
      FinanceChartEntry[],
      FinanceRangeParams | void
    >({
      async queryFn(arg, _api, _extraOptions, fetchWithBQ) {
        const transactionsResult = await fetchAllTransactions(
          fetchWithBQ,
          arg || undefined,
        );
        const expensesResult = await fetchWithBQ({
          url: "expenses",
          params: arg || undefined,
        });

        if ("error" in transactionsResult) {
          return { error: transactionsResult.error as any };
        }

        if (expensesResult.error) {
          return { error: expensesResult.error as any };
        }

        return {
          data: buildFinanceChartData(
            transactionsResult.data,
            getCollectionItems(expensesResult.data),
          ),
        };
      },
      providesTags: ["Finance"],
    }),
    getFinanceOverviewSnapshot: builder.query<
      FinanceOverviewSnapshot,
      FinanceRangeParams | void
    >({
      async queryFn(arg, _api, _extraOptions, fetchWithBQ) {
        const transactionsResult = await fetchAllTransactions(
          fetchWithBQ,
          arg || undefined,
        );
        const expensesResult = await fetchWithBQ({
          url: "expenses",
          params: arg || undefined,
        });

        if ("error" in transactionsResult) {
          return { error: transactionsResult.error as any };
        }

        if (expensesResult.error) {
          return { error: expensesResult.error as any };
        }

        const expenses = getCollectionItems(expensesResult.data);

        return {
          data: {
            summary: buildFinanceSummary(transactionsResult.data, expenses),
            chart: buildFinanceChartData(transactionsResult.data, expenses),
          },
        };
      },
      providesTags: ["Finance"],
    }),
    getTransactions: builder.query<
      PaginatedResponse<Transaction>,
      PaginationParams & {
        searchQuery?: string;
        startDate?: string;
        endDate?: string;
        sortBy?: string;
        sortOrder?: string;
      }
    >({
      query: ({
        pageNumber,
        pageSize,
        searchQuery,
        startDate,
        endDate,
        sortBy,
        sortOrder,
      }) => ({
        url: "transactions",
        params: {
          page_number: pageNumber,
          page_size: pageSize,
          searchQuery,
          startDate,
          endDate,
          sortBy,
          sortOrder,
        },
      }),
      transformResponse: (response: any) => {
        const rawData = Array.isArray(response)
          ? response
          : (response.Data ?? response.data ?? response.items ?? []);
        const mappedData = rawData.map((transaction: any) => {
          // Backend Enums: Sale = 0, Refund = 1, Expense = 2
          const typeValue = Number(transaction.type);
          // Enforce strict type logic based on presence of IDs
          let typeLabel: "revenue" | "refund" | "expense";
          if (
            transaction.orderId &&
            !transaction.purchaseOrderId &&
            !transaction.expenseRequestId
          ) {
            typeLabel = "revenue";
          } else if (
            transaction.purchaseOrderId ||
            transaction.expenseRequestId
          ) {
            typeLabel = "expense";
          } else {
            typeLabel =
              typeValue === 0
                ? "revenue"
                : typeValue === 1
                  ? "refund"
                  : "expense";
          }

          // Backend Enums: Completed = 0, Voided = 1
          const statusValue = Number(transaction.status);
          const statusLabel = statusValue === 1 ? "voided" : "completed";

          return {
            id: String(transaction.id || transaction.Id || ""),
            type: typeLabel,
            description:
              typeLabel === "expense"
                ? "Operational Expense"
                : String(transaction.orderId || transaction.order_id || "N/A"),
            amount: Number(transaction.amount ?? transaction.Amount ?? 0),
            total: Number(transaction.amount ?? transaction.Amount ?? 0),
            status: statusLabel,
            date: transaction.createdAt || transaction.created_at,
            created_at: transaction.createdAt || transaction.created_at,
            updated_at: transaction.updatedAt || transaction.updated_at,
            order_id: transaction.orderId || transaction.order_id,
            handledBy:
              transaction.handledByUsername || transaction.handled_by_username,
            handled_by_id: transaction.handledById || transaction.handled_by_id,
            amount_given: transaction.amount_given || transaction.AmountGiven,
            change_amount:
              transaction.change_amount || transaction.ChangeAmount,
            payment_method:
              transaction.payment_method || transaction.PaymentMethod,
            items: transaction.items || transaction.Items || [],
            expense_request_id:
              transaction.expenseRequestId || transaction.expense_request_id,
            purchase_order_id:
              transaction.purchaseOrderId || transaction.purchase_order_id,
            is_archived: !!(transaction.isArchived || transaction.is_archived),
          };
        });

        return normalizePaginatedResponse({
          ...response,
          data: mappedData,
          total_records:
            response.TotalRecords ??
            response.total_records ??
            mappedData.length,
        });
      },
      providesTags: ["Finance"],
    }),
    getExpenses: builder.query<
      Transaction[],
      { startDate?: string; endDate?: string } | void
    >({
      query: (params) => ({
        url: "expenses",
        params: params || undefined,
      }),
      transformResponse: (response: any) => {
        const rawData = Array.isArray(response)
          ? response
          : (response.Data ?? response.data ?? response.items ?? []);

        return rawData.map((expense: any) => ({
          id: String(expense.id),
          type: "expense",
          description: expense.description ?? "Operational Expense",
          amount: Number(expense.amount ?? 0),
          total: Number(expense.amount ?? 0),
          status: "approved",
          date: expense.dateIncurred || expense.createdAt,
        }));
      },
      providesTags: ["Finance"],
    }),
    createExpense: builder.mutation<Transaction, Partial<Transaction>>({
      query: (expense: Partial<Transaction>) => ({
        url: "transactions/expense",
        method: "POST",
        body: {
          description: expense.description,
          amount: expense.amount ?? 0,
          status: expense.status ?? "pending",
          source: expense.order_id ?? null,
        },
      }),
      invalidatesTags: ["Finance"],
    }),
    updateExpenseStatus: builder.mutation<
      void,
      { id: string | number; status: string }
    >({
      queryFn: async () => ({
        error: {
          status: 405,
          data: {
            message:
              "Expense approval endpoints are not available in the backup API.",
          },
        } as any,
      }),
      invalidatesTags: ["Finance"],
    }),
    getAccountsReceivable: builder.query<Receivable[], void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const ordersResult = await fetchWithBQ("orders");

        if (ordersResult.error) {
          return { error: ordersResult.error as any };
        }

        const rawOrders = normalizePaginatedResponse<any>(
          ordersResult.data as any,
        ).data;
        const today = new Date();

        const receivables = rawOrders
          .filter((order) => {
            const paymentStatus = String(
              order.payment_status || "",
            ).toLowerCase();
            return paymentStatus === "pending";
          })
          .map((order) => {
            const createdAt = new Date(
              order.created_at ?? order.createdAt ?? today,
            );
            const dueDate = new Date(createdAt);
            dueDate.setDate(dueDate.getDate() + 7);

            return {
              id: String(order.id ?? order.order_id ?? ""),
              customer:
                order.customer_name ??
                order.customer ??
                order.cashier_name ??
                `Order ${order.id ?? order.order_id ?? ""}`,
              amount: Number(order.total_amount ?? 0),
              due_date: dueDate.toLocaleDateString(),
              status: dueDate < today ? "overdue" : "pending",
            };
          });

        return { data: receivables };
      },
      providesTags: ["Finance"],
    }),
    getAccountsPayable: builder.query<Payable[], void>({
      async queryFn(_arg, _api, _extraOptions, fetchWithBQ) {
        const [poResult, restockResult, productResult] = await Promise.all([
          fetchWithBQ("purchaseorders"),
          fetchWithBQ("restockrequests"),
          fetchWithBQ("products"),
        ]);

        const rawPOs = normalizePaginatedResponse<any>(
          poResult.data as any,
        ).data;
        const rawRestock = normalizePaginatedResponse<any>(
          restockResult.data as any,
        ).data;
        const rawProducts = normalizePaginatedResponse<any>(
          productResult.data as any,
        ).data;

        const payables = rawPOs
          .filter((po) => {
            const status = String(po.status || "").toLowerCase();
            return status !== "received" && status !== "cancelled";
          })
          .map((po) => {
            const restock = rawRestock.find(
              (r) =>
                String(r.request_id || r.id) ===
                String(po.restock_request_id || po.restockRequestId),
            );
            const product = restock
              ? rawProducts.find(
                  (p) => String(p.product_id) === String(restock.product_id),
                )
              : null;
            const costPrice = Number(product?.cost_price || 0);
            const amount = Number(restock?.quantity || 0) * costPrice;

            return {
              id: String(po.id),
              description: `Restock: ${product?.name || "Unknown Product"}`,
              amount: amount,
              due_date: new Date(po.created_at).toLocaleDateString(),
              source: po.supplier_name || "Unknown Supplier",
              status: "pending",
            };
          });

        return { data: payables };
      },
      providesTags: ["Finance"],
    }),
    getDeliveryFees: builder.query<
      PaginatedResponse<DeliveryFee>,
      PaginationParams | void
    >({
      query: (params) => ({
        url: "deliveryfees",
        params: params
          ? {
              page_number: params.pageNumber,
              page_size: params.pageSize,
            }
          : undefined,
      }),
      transformResponse: (response: any) =>
        normalizePaginatedResponse<DeliveryFee>({
          ...response,
          data: (Array.isArray(response.data) ? response.data : []).map(
            (fee: any) => ({
              id: String(fee.id),
              barangay: fee.barangay,
              purok: fee.purok,
              fee: Number(fee.fee ?? 0),
              is_archived: !!fee.isArchived,
              created_at: fee.createdAt,
              updated_at: fee.updatedAt,
            }),
          ),
        }),
      providesTags: ["Finance"],
    }),
    getExpenseRequests: builder.query<ExpenseRequest[], void>({
      query: () => "expenserequests",
      providesTags: ["Finance"],
    }),
    createExpenseRequest: builder.mutation<any, Partial<ExpenseRequest>>({
      query: (request) => ({
        url: "expenserequests",
        method: "POST",
        body: {
          title: request.title,
          description: request.description,
          amount: request.amount,
          category: request.category || "Operations",
        },
      }),
      invalidatesTags: ["Finance"],
    }),
    updateExpenseRequestStatus: builder.mutation<
      void,
      { id: string; status: ExpenseRequestStatus; admin_notes?: string }
    >({
      query: ({ id, status, admin_notes }) => ({
        url: `expenserequests/${id}/status`,
        method: "PUT",
        body: {
          status,
          admin_notes,
        },
      }),
      invalidatesTags: ["Finance"],
    }),
  }),
});

export const {
  useGetFinanceSummaryQuery,
  useGetRevenueExpenseReportQuery,
  useGetFinanceOverviewSnapshotQuery,
  useGetTransactionsQuery,
  useGetExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseStatusMutation,
  useGetAccountsPayableQuery,
  useGetDeliveryFeesQuery,
  useGetExpenseRequestsQuery,
  useCreateExpenseRequestMutation,
  useUpdateExpenseRequestStatusMutation,
} = financeApi;
