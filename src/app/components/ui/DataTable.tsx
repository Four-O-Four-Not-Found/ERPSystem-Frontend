import * as React from "react";
import { motion } from "motion/react";
import {
	faMagnifyingGlass,
	faArrowsUpDown,
	faChevronLeft,
	faChevronRight,
	faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { cn, resolveValue, formatTimestamp } from "./utils";
import * as B from "../../../core/styles/BaseComponents.styles";
import { Alert, AlertTitle, AlertDescription } from "./alert";
import EmptyState from "./EmptyState";
import * as S from "./DataTable.styles";
import { useDataTable } from "./hooks/useDataTable";
import { Checkbox } from "./checkbox";

import { InfoTooltip, TooltipProvider } from "./tooltip";

const MotionTableRow = motion(S.TableRow);

export interface Column<T> {
	header: string;
	accessorKey?: keyof T | string;
	cell?: (info: { row: T }) => React.ReactNode;
	sortable?: boolean;
	responsiveHidden?: boolean;
	stickyRight?: boolean;
	tooltip?: string;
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
	currentPage?: number;
	totalPages?: number;
	pageSize?: number;
	onPageChange?: (page: number) => void;
	onPageSizeChange?: (size: number) => void;
	onRowIdCallback?: (row: T) => string | number;
	isError?: boolean;
	errorMessage?: string;
	renderExpandableRow?: (row: T) => React.ReactNode;
	externalSortConfig?: { key: string; direction: "asc" | "desc" } | null;
	onSort?: (key: string, direction: "asc" | "desc") => void;
	enableRowSelection?: boolean;
	selectedRowIds?: Array<string | number>;
	onRowSelectionChange?: (rowId: string | number, selected: boolean) => void;
	onSelectAllRows?: (selected: boolean) => void;
	bulkToolbar?: React.ReactNode;
	dense?: boolean;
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
	renderExpandableRow,
	externalSortConfig,
	onSort,
	enableRowSelection,
	selectedRowIds,
	onRowSelectionChange,
	onSelectAllRows,
	bulkToolbar,
	dense = false,
}: DataTableProps<T>) {
	const [expandedRows, setExpandedRows] = React.useState<Set<string | number>>(
		new Set(),
	);

	const toggleRowExpansion = (id: string | number) => {
		const newExpandedRows = new Set(expandedRows);
		if (newExpandedRows.has(id)) {
			newExpandedRows.delete(id);
		} else {
			newExpandedRows.add(id);
		}
		setExpandedRows(newExpandedRows);
	};
	const {
		activePage,
		activePageSize,
		effectiveTotalPages,
		paginatedData,
		sortConfig: internalSortConfig,
		handleSort: internalHandleSort,
		handlePageChange,
		setInternalPageSize,
	} = useDataTable(data, currentPage, pageSize, onPageChange, onPageSizeChange);

	const sortConfig = onSort ? externalSortConfig : internalSortConfig;

	const handleSort = (key: string) => {
		if (onSort) {
			const direction =
				externalSortConfig?.key === key &&
				externalSortConfig.direction === "asc"
					? "desc"
					: "asc";
			onSort(key, direction);
		} else {
			internalHandleSort(key);
		}
	};

	const showFooter = currentPage !== undefined || data.length > 10;
	const visibleRowIds = paginatedData.map(
		(row, rowIdx) =>
			(onRowIdCallback
				? onRowIdCallback(row)
				: resolveValue(row, rowIdAccessor) || rowIdx) as string | number,
	);
	const allVisibleSelected =
		enableRowSelection &&
		visibleRowIds.length > 0 &&
		visibleRowIds.every((id) => selectedRowIds?.includes(id));
	const someVisibleSelected =
		enableRowSelection &&
		visibleRowIds.some((id) => selectedRowIds?.includes(id));

	return (
		<S.TableRoot className={className}>
			{/* Glass Toolbar */}
			{(bulkToolbar ||
				onSearchChange ||
				leftActions ||
				rightActions ||
				filterActions) && (
				<S.Toolbar>
					<div className="flex min-w-0 flex-1 items-center gap-3">
						{onSearchChange && (
							<InfoTooltip
								content="Search and filter data records in real-time."
								side="bottom"
								align="start"
							>
								<div className="relative flex-1 sm:max-w-md group">
									<FontAwesomeIcon
										icon={faMagnifyingGlass}
										className="absolute left-4 top-1/2 -translate-y-1/2 text-mutedForeground transition-colors group-focus-within:text-primary"
										style={{ fontSize: "18px" }}
									/>
									<B.Input
										placeholder={searchPlaceholder}
										value={searchQuery}
										onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
											onSearchChange(e.target.value)
										}
										className="pl-12 h-11"
									/>
								</div>
							</InfoTooltip>
						)}
						{filterActions}
					</div>
					<div className="flex items-center gap-2 shrink-0">{rightActions}</div>
				</S.Toolbar>
			)}

			{enableRowSelection &&
				bulkToolbar &&
				(selectedRowIds?.length ?? 0) > 0 && (
					<div className="shrink-0 border-b border-border bg-muted/30 px-4 py-3">
						{bulkToolbar}
					</div>
				)}
			{/* MacOS Glass Table Body */}
			<div
				className={cn(
					"flex-1 overflow-auto custom-scrollbar relative flex flex-col",
					paginatedData.length === 0 &&
						!isLoading &&
						!isError &&
						"overflow-y-hidden",
				)}
			>
				<table className="w-full border-separate border-spacing-0 min-w-full lg:min-w-[800px]">
					<S.StickyHeader $dense={dense}>
						<tr>
							{enableRowSelection && (
								<th className="px-4 py-5 text-left w-12">
									<Checkbox
										checked={
											allVisibleSelected
												? true
												: someVisibleSelected
													? "indeterminate"
													: false
										}
										onCheckedChange={(checked) =>
											onSelectAllRows?.(checked === true)
										}
										aria-label="Select all rows"
									/>
								</th>
							)}
							{columns.map((column, idx) => (
								<th
									key={idx}
									className={cn(
										"text-left px-4 sm:px-6 py-5 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground select-none transition-colors",
										column.sortable !== false &&
											"cursor-pointer hover:bg-primary/5 hover:text-primary",
										column.responsiveHidden && "hidden lg:table-cell",
										column.stickyRight && "sticky right-0 z-20 bg-inherit",
									)}
									onClick={() => {
										const isSortable = column.sortable !== false;
										if (isSortable && column.accessorKey) {
											handleSort(column.accessorKey.toString());
										}
									}}
								>
									<InfoTooltip
										content={column.tooltip || `Sort by ${column.header}`}
										side="top"
										align="start"
									>
										<div className="flex items-center gap-2">
											{column.header}
											{column.sortable !== false && (
												<FontAwesomeIcon
													icon={faArrowsUpDown}
													style={{ fontSize: "12px" }}
													className={cn(
														"transition-opacity",
														sortConfig?.key === column.accessorKey
															? "opacity-100 text-primary"
															: "opacity-30",
													)}
												/>
											)}
										</div>
									</InfoTooltip>
								</th>
							))}
						</tr>
					</S.StickyHeader>
					<tbody className="divide-y divide-transparent">
						{isError ? (
							<tr>
								<td colSpan={columns.length} className="px-6 py-24 text-center">
									<Alert
										variant="destructive"
										className="mx-auto max-w-md bg-red-500/10 border-red-500/20 text-red-500"
									>
										<FontAwesomeIcon
											icon={faCircleExclamation}
											className="h-4 w-4"
											style={{ fontSize: "16px" }}
										/>
										<AlertTitle className="font-bold">SYNC_FAILURE</AlertTitle>
										<AlertDescription>{errorMessage}</AlertDescription>
									</Alert>
								</td>
							</tr>
						) : isLoading ? (
							<tr>
								<td colSpan={columns.length} className="px-6 py-24 text-center">
									<div className="flex flex-col items-center gap-4">
										<div className="h-8 w-8 border-2 border-primary/10 border-t-primary rounded-full animate-spin" />
										<span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-muted-foreground animate-pulse">
											Synchronizing_Ledger...
										</span>
									</div>
								</td>
							</tr>
						) : paginatedData.length === 0 ? null : (
							paginatedData.map((row, rowIdx) => {
								const rowId = (
									onRowIdCallback
										? onRowIdCallback(row)
										: resolveValue(row, rowIdAccessor) || rowIdx
								) as string | number;
								const isSelected = selectedId === rowId;
								const isChecked = selectedRowIds?.includes(rowId) ?? false;

								return (
									<React.Fragment key={rowId}>
										<MotionTableRow
											whileTap={{
												scale: 0.98,
												backgroundColor: "rgba(var(--primary-rgb), 0.05)",
											}}
											onTapStart={() => {
												const timer = setTimeout(() => {
													// Trigger Long Press Action
													onRowClick?.(row);
													// You could add a specific onLongPress here if needed
												}, 600);
												(window as any).lpTimer = timer;
											}}
											onTap={() => {
												clearTimeout((window as any).lpTimer);
											}}
											onTapCancel={() => {
												clearTimeout((window as any).lpTimer);
											}}
											$isSelected={isSelected}
											$dense={dense}
											onClick={() => {
												if (renderExpandableRow) {
													toggleRowExpansion(rowId);
												}
												onRowClick?.(row);
											}}
										>
											{enableRowSelection && (
												<td className="px-4">
													<Checkbox
														checked={isChecked}
														onCheckedChange={(checked) =>
															onRowSelectionChange?.(rowId, checked === true)
														}
														onClick={(e) => e.stopPropagation()}
														aria-label="Select row"
													/>
												</td>
											)}
											{columns.map((column, colIdx) => {
												const value = column.accessorKey
													? resolveValue(
															row,
															column.accessorKey.toLocaleString(),
														)
													: undefined;
												const isNumericOrId =
													typeof value === "number" ||
													/id|code|qty|quantity|amount|price|total|balance/i.test(
														String(column.accessorKey),
													);

												return (
													<td
														key={colIdx}
														className={cn(
															isNumericOrId &&
																"font-mono tabular-nums text-primary/80 font-bold text-[10px] sm:text-[11px] md:text-xs",
															column.responsiveHidden && "hidden lg:table-cell",
															column.stickyRight &&
																"sticky right-0 z-10 bg-card",
														)}
													>
														<div
															className={cn(
																"flex items-center justify-start gap-2",
																column.stickyRight && "justify-end pr-2",
															)}
														>
															{column.cell ? (
																column.cell({ row })
															) : (
																<S.TableCellContent>
																	{value != null &&
																	/created_at|updated_at|date_time|reportedAt|reported_at/i.test(
																		String(column.accessorKey),
																	)
																		? formatTimestamp(value)
																		: value}
																</S.TableCellContent>
															)}
														</div>
													</td>
												);
											})}
										</MotionTableRow>
										{renderExpandableRow && expandedRows.has(rowId) && (
											<S.ExpandedRow key={`${rowId}-expanded`}>
												<td
													colSpan={columns.length}
													className="px-8 py-4 bg-muted/20"
												>
													{renderExpandableRow(row)}
												</td>
											</S.ExpandedRow>
										)}
									</React.Fragment>
								);
							})
						)}
					</tbody>
				</table>
				{paginatedData.length === 0 && !isLoading && !isError && (
					<div className="flex-1 sticky left-0 right-0 flex items-center justify-center p-8 lg:p-24 min-w-full">
						<EmptyState
							title="No records found"
							description=""
							icon={faMagnifyingGlass}
							plain
						/>
					</div>
				)}
			</div>

			{/* Glass Pagination Footer */}
			{showFooter && (
				<S.Footer>
					<div className="flex flex-wrap items-center gap-6">
						<div className="flex items-center gap-3">
							<span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground">
								SHOW
							</span>
							<select
								value={activePageSize}
								onChange={(e) => {
									const newSize = Number(e.target.value);
									if (onPageSizeChange) onPageSizeChange(newSize);
									else {
										setInternalPageSize(newSize);
										handlePageChange(1);
									}
								}}
								className="h-9 px-3 rounded-xl border border-border bg-card text-[9px] sm:text-[10px] font-black text-foreground outline-none focus:border-primary/30 cursor-pointer transition-all"
							>
								{[10, 20, 50, 100].map((size) => (
									<option key={size} value={size}>
										{size} ROWS
									</option>
								))}
							</select>
						</div>
						<div className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground">
							PAGE <span className="text-primary">{activePage}</span> /{" "}
							{totalPages || effectiveTotalPages || 1}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2">
						<B.IconButton
							variant="outline"
							size="sm"
							onClick={() => handlePageChange(activePage - 1)}
							disabled={activePage === 1 || isLoading}
							className="h-10 w-10"
							title="Previous Page"
						>
							<FontAwesomeIcon
								icon={faChevronLeft}
								style={{ fontSize: "18px" }}
							/>
							<span className="sr-only">Prev</span>
						</B.IconButton>
						<B.IconButton
							variant="outline"
							size="sm"
							onClick={() => handlePageChange(activePage + 1)}
							disabled={
								activePage === (totalPages || effectiveTotalPages) || isLoading
							}
							className="h-10 w-10"
							title="Next Page"
						>
							<span className="sr-only">Next</span>
							<FontAwesomeIcon
								icon={faChevronRight}
								style={{ fontSize: "18px" }}
							/>
						</B.IconButton>
					</div>
				</S.Footer>
			)}
		</S.TableRoot>
	);
}
