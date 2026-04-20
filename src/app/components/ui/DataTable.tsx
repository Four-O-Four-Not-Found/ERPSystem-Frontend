import * as React from "react";
import {
	Search,
	ArrowUpDown,
	LucideIcon,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";
import { cn } from "./utils";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Alert, AlertTitle, AlertDescription } from "./alert";
import { AlertCircle } from "lucide-react";
import EmptyState from "./EmptyState";

export interface Column<T> {
	header: string;
	accessorKey: keyof T | string;
	cell?: (info: { row: T }) => React.ReactNode;
	sortable?: boolean;
}

export interface DataTableProps<T> {
	data: T[];
	columns: Column<T>[];
	searchQuery?: string;
	onSearchChange?: (val: string) => void;
	searchPlaceholder?: string;
	leftActions?: React.ReactNode;
	rightActions?: React.ReactNode;
	filterActions?: React.ReactNode;
	sortActions?: React.ReactNode;
	onRowClick?: (row: T) => void;
	selectedId?: string | number;
	rowIdAccessor?: keyof T | string;
	className?: string;
	isLoading?: boolean;
	// Pagination Props
	currentPage?: number;
	totalPages?: number;
	pageSize?: number;
	onPageChange?: (page: number) => void;
	onPageSizeChange?: (size: number) => void;
	onRowIdCallback?: (row: T) => string | number;
	isError?: boolean;
	errorMessage?: string;
}

export function DataTable<T>({
	data,
	columns,
	searchQuery,
	onSearchChange,
	searchPlaceholder = "Search...",
	leftActions,
	rightActions,
	filterActions,
	sortActions,
	onRowClick,
	selectedId,
	rowIdAccessor = "id",
	onRowIdCallback,
	className,
	isLoading,
	currentPage,
	totalPages,
	pageSize,
	onPageChange,
	onPageSizeChange,
	isError,
	errorMessage = "An unexpected error occurred while retrieving data records.",
}: DataTableProps<T>) {
	const [sortConfig, setSortConfig] = React.useState<{
		key: string;
		direction: "asc" | "desc";
	} | null>(null);

	// Autonomous Pagination State
	const [internalPage, setInternalPage] = React.useState(1);
	const [internalPageSize, setInternalPageSize] = React.useState(10);

	const isControlled = currentPage !== undefined;
	const activePage = isControlled ? currentPage : internalPage;
	const activePageSize = pageSize || internalPageSize;

	const handleSort = (key: string) => {
		let direction: "asc" | "desc" = "asc";
		if (
			sortConfig &&
			sortConfig.key === key &&
			sortConfig.direction === "asc"
		) {
			direction = "desc";
		}
		setSortConfig({ key, direction });
	};

	const sortedData = React.useMemo(() => {
		if (!sortConfig) return data;
		const sorted = [...data].sort((a, b) => {
			const aValue = (a as any)[sortConfig.key];
			const bValue = (b as any)[sortConfig.key];

			if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
			if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
			return 0;
		});
		return sorted;
	}, [data, sortConfig]);

	const effectiveTotalPages = isControlled
		? totalPages || 1
		: Math.ceil(data.length / activePageSize);

	const paginatedData = React.useMemo(() => {
		if (isControlled) return sortedData;
		const start = (activePage - 1) * activePageSize;
		return sortedData.slice(start, start + activePageSize);
	}, [sortedData, activePage, activePageSize, isControlled]);

	const handlePageChange = (newPage: number) => {
		if (isControlled) {
			onPageChange?.(newPage);
		} else {
			setInternalPage(newPage);
		}
	};

	const showFooter = isControlled || data.length > 10;

	return (
		<div
			className={cn(
				"flex flex-col h-full bg-card rounded-lg border border-border shadow-md overflow-hidden",
				className,
			)}
			style={{ containerType: "inline-size" }}
		>
			{/* Table Header / Toolbar */}
			{(onSearchChange || leftActions || rightActions || filterActions) && (
				<div className="p-4 border-b border-border bg-secondary/20 flex flex-col items-stretch justify-between gap-4 shrink-0 sm:flex-row sm:flex-wrap sm:items-center">
					<div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
						{onSearchChange && (
							<div className="relative flex-1 sm:max-w-sm">
								<Search
									className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
									size={16}
								/>
								<B.Input
									placeholder={searchPlaceholder}
									value={searchQuery}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
										onSearchChange(e.target.value)
									}
									className="pl-10 h-10 text-xs bg-white"
								/>
							</div>
						)}
						{filterActions}
					</div>
					<div className="flex flex-wrap items-center gap-2">{rightActions}</div>
				</div>
			)}

			{/* Main Table Body */}
			<div className="flex-1 overflow-auto custom-scrollbar relative">
				<table className="w-full min-w-[720px] border-collapse">
					<thead className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-border">
						<tr>
							{columns.map((column, idx) => (
								<th
									key={idx}
									className={cn(
										"text-left px-4 py-3 sm:px-6 sm:py-4 text-cq-2xs font-semibold uppercase tracking-wider text-muted-foreground select-none transition-colors",
										column.sortable && "cursor-pointer hover:bg-secondary/50",
									)}
									onClick={() =>
										column.sortable && handleSort(column.accessorKey.toString())
									}
								>
									<div className="flex items-center gap-2">
										{column.header}
										{column.sortable && (
											<ArrowUpDown
												size={12}
												className="text-muted-foreground/30"
											/>
										)}
									</div>
								</th>
							))}
						</tr>
					</thead>
					<tbody className="divide-y divide-border">
						{isError ? (
							<tr>
								<td colSpan={columns.length} className="px-6 py-20 text-center">
									<Alert
										variant="destructive"
										className="mx-auto max-w-md text-left"
									>
										<AlertCircle className="h-4 w-4" />
										<AlertTitle>Synchronization Failure</AlertTitle>
										<AlertDescription>{errorMessage}</AlertDescription>
									</Alert>
								</td>
							</tr>
						) : isLoading ? (
							<tr>
								<td colSpan={columns.length} className="px-6 py-20 text-center">
									<div className="flex flex-col items-center gap-3 opacity-60">
										<div className="h-6 w-6 border-2 border-border border-t-primary rounded-full animate-spin" />
										<span className="text-cq-2xs font-medium uppercase tracking-widest text-muted-foreground">
											Synchronizing Ledger...
										</span>
									</div>
								</td>
							</tr>
						) : paginatedData.length === 0 ? (
							<tr>
								<td colSpan={columns.length} className="px-6 py-20 text-center">
									<EmptyState
										title="No matching records detected"
										description="Refine your search parameters or check the filter criteria to locate the desired institutional records."
										icon={Search}
									/>
								</td>
							</tr>
						) : (
							paginatedData.map((row, rowIdx) => {
								const rowId = onRowIdCallback
									? onRowIdCallback(row)
									: (row as any)[rowIdAccessor as string] || rowIdx;
								const isSelected = selectedId === rowId;

								return (
									<tr
										key={rowId}
										onClick={() => onRowClick?.(row)}
										className={cn(
											"group transition-colors cursor-pointer",
											isSelected ? "bg-secondary" : "hover:bg-slate-50",
										)}
									>
										{columns.map((column, colIdx) => {
											const value = (row as any)[column.accessorKey as string];
											const isNumericOrId =
												typeof value === "number" ||
												/id|sku|code|qty|quantity|amount|price|total|balance/i.test(
													column.accessorKey.toString(),
												);

											return (
												<td
													key={colIdx}
													className={cn(
														"px-4 py-3 sm:px-6 sm:py-4",
														isNumericOrId && "font-mono tabular-nums",
													)}
												>
													{column.cell ? column.cell({ row }) : value}
												</td>
											);
										})}
									</tr>
								);
							})
						)}
					</tbody>
				</table>
			</div>

			{/* Pagination Footer */}
			{showFooter && (
				<div className="px-4 py-4 sm:px-6 border-t border-border bg-secondary/10 flex flex-col gap-3 shrink-0 sm:flex-row sm:items-center sm:justify-between">
					<div className="flex flex-wrap items-center gap-4">
						<div className="flex items-center gap-2">
							<span className="text-cq-2xs font-black uppercase tracking-widest text-slate-400">
								Show
							</span>
							<select
								value={activePageSize}
								onChange={(e) => {
									const newSize = Number(e.target.value);
									if (onPageSizeChange) {
										onPageSizeChange(newSize);
									} else {
										setInternalPageSize(newSize);
										setInternalPage(1);
									}
								}}
								className="h-8 px-2 rounded-lg border border-slate-200 bg-white text-[10px] font-black outline-none focus:border-blue-400 cursor-pointer"
							>
								{[10, 20, 50, 100].map((size) => (
									<option key={size} value={size}>
										{size} Rows
									</option>
								))}
							</select>
						</div>
						<div className="hidden sm:block text-cq-2xs font-black uppercase tracking-widest text-slate-400">
							Page {activePage} of {effectiveTotalPages || 1}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2">
						<B.Button
							variant="outline"
							size="sm"
							onClick={() => handlePageChange(activePage - 1)}
							disabled={activePage === 1 || isLoading}
							className="h-8 px-3 gap-2 bg-white"
						>
							<ChevronLeft size={14} />
							<span className="hidden sm:inline">Prev</span>
						</B.Button>
						<B.Button
							variant="outline"
							size="sm"
							onClick={() => handlePageChange(activePage + 1)}
							disabled={activePage === effectiveTotalPages || isLoading}
							className="h-8 px-3 gap-2 bg-white"
						>
							<span className="hidden sm:inline">Next</span>
							<ChevronRight size={14} />
						</B.Button>
					</div>
				</div>
			)}
		</div>
	);
}
