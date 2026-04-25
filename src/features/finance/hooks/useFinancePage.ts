import { DollarSign, CreditCard, TrendingUp, Wallet } from "lucide-react";
import {
	useGetFinanceOverviewSnapshotQuery,
	useGetTransactionsQuery,
	useGetExpensesQuery,
	useCreateExpenseMutation,
	useUpdateExpenseStatusMutation,
	useGetAccountsPayableQuery,
	useGetExpenseRequestsQuery,
	ExpenseRequestStatus,
} from "../api/financeApi";
import {
	sanitizeObject,
	sanitizeString,
} from "../../../core/utils/sanitization";

interface FinancePageOptions {
	page?: number;
	pageSize?: number;
	searchTerm?: string;
	overviewFilter?: {
		startDate?: string;
		endDate?: string;
	};
}

export function useFinancePage(options: FinancePageOptions = {}) {
	const page = options.page ?? 1;
	const pageSize = options.pageSize ?? 20;
	const searchTerm = options.searchTerm;
	const overviewFilter = options.overviewFilter;

	const { data: overviewSnapshot, isLoading: overviewLoading } =
		useGetFinanceOverviewSnapshotQuery(overviewFilter);
	const { data: transactionsData, isLoading: transactionsLoading } =
		useGetTransactionsQuery({
			pageNumber: page,
			pageSize: pageSize,
			searchQuery: searchTerm,
		});
	const { data: expensesData, isLoading: expensesLoading } =
		useGetExpensesQuery();
	const { data: accountsPayableData, isLoading: apLoading } =
		useGetAccountsPayableQuery();
	const { data: expenseRequestsData, isLoading: erLoading } =
		useGetExpenseRequestsQuery();

	const [createExpense] = useCreateExpenseMutation();
	const [updateStatus] = useUpdateExpenseStatusMutation();

	const handleUpdateStatus = async (id: string | number, status: string) => {
		try {
			const sanitizedStatus = sanitizeString(status);
			await updateStatus({ id, status: sanitizedStatus }).unwrap();
		} catch (err) {
			console.error("Failed to update status", err);
		}
	};

	const handleCreateExpense = async (expense: any) => {
		try {
			const sanitizedExpense = sanitizeObject(expense);
			await createExpense(sanitizedExpense).unwrap();
		} catch (err) {
			console.error("Failed to create expense", err);
		}
	};

	const accountsPayable = accountsPayableData || [];
	const totalAP = accountsPayable.reduce(
		(acc: number, currValue: any) => acc + Number(currValue.amount || 0),
		0,
	);
	const cashOnHand = overviewSnapshot?.summary.cash_balance || 0;
	const netLiquidity = cashOnHand - totalAP;

	const summaryData = [
		{
			label: "Monthly Revenue",
			value: overviewSnapshot
				? `PHP ${(overviewSnapshot.summary.total_revenue || 0).toLocaleString()}`
				: "PHP 0",
			change: "0%",
			trend: "up" as const,
			icon: DollarSign,
			description: "Aggregated sales volume for the current month.",
		},
		{
			label: "Monthly Expenses",
			value: overviewSnapshot
				? `PHP ${(overviewSnapshot.summary.total_expenses || 0).toLocaleString()}`
				: "PHP 0",
			change: "0%",
			trend: "up" as const,
			icon: CreditCard,
			description:
				"Cumulative fiscal commitments (POs + Approved Expenses) for the current month.",
		},
		{
			label: "Monthly Profit",
			value: overviewSnapshot
				? `PHP ${(overviewSnapshot.summary.net_profit || 0).toLocaleString()}`
				: "PHP 0",
			change: "0%",
			trend: "up" as const,
			icon: TrendingUp,
			description:
				"Revenue minus combined fiscal commitments for the current month.",
		},
		{
			label: "Cash Balance",
			value: overviewSnapshot
				? `PHP ${(overviewSnapshot.summary.cash_balance || 0).toLocaleString()}`
				: "PHP 0",
			change: "0%",
			trend: "down" as const,
			icon: Wallet,
			description:
				"Net operational cash movement for the current overview range.",
		},
	];

	return {
		summaryData,
		revenueExpenseData: overviewSnapshot?.chart || [],
		transactions: transactionsData?.data || [],
		expenses: expensesData || [],
		accountsPayable,
		liquidityForecast: {
			current_cash: cashOnHand,
			payables: totalAP,
			net_forecast: netLiquidity,
		},
		handleUpdateStatus,
		handleCreateExpense,
		loading:
			overviewLoading ||
			transactionsLoading ||
			expensesLoading ||
			apLoading ||
			erLoading,
	};
}
