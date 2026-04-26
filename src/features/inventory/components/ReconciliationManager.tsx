import { useState } from "react";
import { useGetReconciliationsQuery } from "../api/inventoryApi";
import * as B from "../../../core/styles/BaseComponents.styles";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotate, faFileExport, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { format } from "date-fns";

export default function ReconciliationManager() {
	const [page, setPage] = useState(1);
	const [pageSize] = useState(50);
	
	const { data, isLoading, refetch } = useGetReconciliationsQuery({
		pageNumber: page,
		pageSize: pageSize,
	});

	const reconciliations = data?.data || [];

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
						Inventory Reconciliation
					</h2>
					<p className="text-sm font-medium text-slate-500">
						Manual stock adjustments and audit tracking for non-sale movements.
					</p>
				</div>
				<div className="flex items-center gap-2">
					<B.Button variant="secondary" onClick={() => refetch()} disabled={isLoading}>
						<FontAwesomeIcon icon={faRotate} className={`mr-2 ${isLoading ? "animate-spin" : ""}`} />
						Refresh
					</B.Button>
				</div>
			</div>

			<B.Card className="overflow-hidden border-slate-200/60 bg-white/80 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-900/80">
				<div className="overflow-x-auto">
					<B.Table>
						<thead>
							<tr>
								<B.Th>Timestamp</B.Th>
								<B.Th>Product</B.Th>
								<B.Th>Warehouse</B.Th>
								<B.Th className="text-right">Adjustment</B.Th>
								<B.Th>Adjusted By</B.Th>
								<B.Th>Status</B.Th>
							</tr>
						</thead>
						<tbody>
							{isLoading ? (
								Array.from({ length: 5 }).map((_, i) => (
									<tr key={i} className="animate-pulse">
										<B.Td colSpan={6} className="h-16 bg-slate-50/50 dark:bg-slate-800/50" />
									</tr>
								))
							) : reconciliations.length === 0 ? (
								<tr>
									<B.Td colSpan={6} className="h-40 text-center text-slate-500">
										No manual adjustments found in the audit logs.
									</B.Td>
								</tr>
							) : (
								reconciliations.map((rec) => {
									const diff = rec.quantity_after - rec.quantity_before;
									const isPositive = diff > 0;
									
									return (
										<tr key={rec.reconciliation_id} className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
											<B.Td className="whitespace-nowrap font-medium text-slate-600 dark:text-slate-400">
												{format(new Date(rec.timestamp), "MMM dd, yyyy HH:mm")}
											</B.Td>
											<B.Td className="font-bold text-slate-900 dark:text-white">
												{rec.product_name}
											</B.Td>
											<B.Td className="text-slate-600 dark:text-slate-400">
												{rec.warehouse_name}
											</B.Td>
											<B.Td className="text-right">
												<div className={`inline-flex items-center gap-1 font-black ${isPositive ? "text-emerald-600" : "text-rose-600"}`}>
													{isPositive ? "+" : ""}{diff}
													<span className="text-[10px] font-bold text-slate-400 ml-1">
														({rec.quantity_after} total)
													</span>
												</div>
											</B.Td>
											<B.Td>
												<div className="flex items-center gap-2">
													<div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-600">
														{rec.adjusted_by.substring(0, 2).toUpperCase()}
													</div>
													<span className="text-sm font-bold text-slate-700 dark:text-slate-300">
														@{rec.adjusted_by}
													</span>
												</div>
											</B.Td>
											<B.Td>
												<B.Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none">
													MANUAL_ADJ
												</B.Badge>
											</B.Td>
										</tr>
									);
								})
							)}
						</tbody>
					</B.Table>
				</div>
			</B.Card>
		</div>
	);
}
