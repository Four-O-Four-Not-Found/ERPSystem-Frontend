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
	handled_by_id?: string;
	handled_by_name?: string;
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

export const financeApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getFinanceSummary: builder.query<FinanceSummary, void>({
			query: () => "dashboard/summary",
			transformResponse: (response: any) => ({
				total_revenue: Number(
					response.total_revenue ?? response.totalRevenue ?? 0,
				),
				total_expenses: Number(
					response.total_expenses ?? response.totalExpenses ?? 0,
				),
				net_profit: Number(
					response.net_profit ??
						response.netProfit ??
						response.total_profit_loss ??
						response.totalProfitLoss ??
						0,
				),
				cash_balance:
					Number(response.total_revenue ?? response.totalRevenue ?? 0) -
					Number(response.total_expenses ?? response.totalExpenses ?? 0),
				accounts_receivable: 0,
				accounts_payable: Number(
					response.accounts_payable ?? response.accountsPayable ?? 0,
				),
			}),
			providesTags: ["Finance"],
		}),
		getRevenueExpenseReport: builder.query<
			FinanceChartEntry[],
			FinanceRangeParams | void
		>({
			query: (params) => ({
				url: "dashboard/finance-overview",
				params: params || undefined,
			}),
			transformResponse: (response: any) => response.chart || [],
			providesTags: ["Finance"],
		}),
		getFinanceOverviewSnapshot: builder.query<
			FinanceOverviewSnapshot,
			FinanceRangeParams | void
		>({
			query: (params) => ({
				url: "dashboard/finance-overview",
				params: params || undefined,
			}),
			providesTags: ["Finance"],
		}),
		getAccountsReceivable: builder.query<Receivable[], void>({
			query: () => "dashboard/accounts-receivable",
			transformResponse: (response: any[]) =>
				response.map((r) => ({
					...r,
					due_date: new Date(r.dueDate).toLocaleDateString(),
				})),
			providesTags: ["Finance"],
		}),
		getAccountsPayable: builder.query<Payable[], void>({
			query: () => "dashboard/accounts-payable",
			transformResponse: (response: any[]) =>
				response.map((r) => ({
					...r,
					due_date: new Date(r.dueDate).toLocaleDateString(),
				})),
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
					include_archived: true,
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
					const statusLabel =
						statusValue === 1
							? "voided"
							: statusValue === 2
								? "refunded"
								: "completed";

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
							searchTerm: params.searchTerm,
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
		getExpenseRequests: builder.query<
			ExpenseRequest[],
			PaginationParams | void
		>({
			query: (params) => ({
				url: "expenserequests",
				params: params
					? {
							searchTerm: params.searchTerm,
						}
					: undefined,
			}),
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
		getAggregatedFinance: builder.query<
			any[],
			{ startDate?: string; endDate?: string } | void
		>({
			query: (params) => ({
				url: "transactions/aggregate",
				params: params || undefined,
			}),
			providesTags: ["Finance"],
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
