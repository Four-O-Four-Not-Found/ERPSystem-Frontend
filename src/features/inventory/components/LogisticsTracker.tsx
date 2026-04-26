import { useState } from "react";
import { useGetRestockRequestsQuery } from "../api/inventoryApi";
import * as B from "../../../core/styles/BaseComponents.styles";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotate, faTruckFast, faCircleCheck, faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { format } from "date-fns";

export default function LogisticsTracker() {
	const [page, setPage] = useState(1);
	const [pageSize] = useState(50);
	
	const { data, isLoading, refetch } = useGetRestockRequestsQuery({
		pageNumber: page,
		pageSize: pageSize,
		sortBy: "created_at",
		sortOrder: "desc",
	});

	const requests = data?.data || [];
	// Only show requests that have been processed (Approved/Received) or at least have a PO
	const logisticsData = requests.filter(r => r.status === "approved" || r.received_date);

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
						Logistics Monitoring
					</h2>
					<p className="text-sm font-medium text-slate-500">
						Tracking fulfillment accuracy: compare requested stock vs actual received quantities.
					</p>
				</div>
				<div className="flex items-center gap-2">
					<B.Button variant="secondary" onClick={() => refetch()} disabled={isLoading}>
						<FontAwesomeIcon icon={faRotate} className={`mr-2 ${isLoading ? "animate-spin" : ""}`} />
						Refresh
					</B.Button>
				</div>
			</div>

			<div className="grid gap-6">
				<B.Card className="overflow-hidden border-slate-200/60 bg-white/80 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-900/80">
					<div className="overflow-x-auto">
						<B.Table>
							<thead>
								<tr>
									<B.Th>Date</B.Th>
									<B.Th>Product / Warehouse</B.Th>
									<B.Th className="text-center">Requested</B.Th>
									<B.Th className="text-center">Received</B.Th>
									<B.Th>Fulfillment Accuracy</B.Th>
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
								) : logisticsData.length === 0 ? (
									<tr>
										<B.Td colSpan={6} className="h-40 text-center text-slate-500">
											No logistics data available. Approve or receive restock requests to see metrics here.
										</B.Td>
									</tr>
								) : (
									logisticsData.map((req) => {
										const requested = req.quantity || 0;
										const received = req.received_quantity || 0;
										const accuracy = requested > 0 ? (received / requested) * 100 : 0;
										const isUnder = received < requested;
										const isOver = received > requested;
										const isPerfect = received === requested && requested > 0;
										
										return (
											<tr key={req.request_id} className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
												<B.Td className="whitespace-nowrap text-xs font-medium text-slate-500">
													{format(new Date(req.created_at), "MMM dd, yyyy")}
												</B.Td>
												<B.Td>
													<div className="flex flex-col">
														<span className="font-bold text-slate-900 dark:text-white">{req.product?.product_name || "Unknown Product"}</span>
														<span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{req.warehouse_name}</span>
													</div>
												</B.Td>
												<B.Td className="text-center font-black text-slate-600">
													{requested}
												</B.Td>
												<B.Td className="text-center">
													<div className={`font-black ${isUnder ? "text-amber-600" : isOver ? "text-indigo-600" : isPerfect ? "text-emerald-600" : "text-slate-400"}`}>
														{received || "--"}
													</div>
												</B.Td>
												<B.Td>
													<div className="flex flex-col gap-1.5 min-w-[120px]">
														<div className="flex items-center justify-between text-[10px] font-black uppercase tracking-tighter">
															<span className={isUnder ? "text-amber-600" : isPerfect ? "text-emerald-600" : "text-slate-500"}>
																{accuracy.toFixed(0)}% Match
															</span>
															{isUnder && <FontAwesomeIcon icon={faCircleExclamation} className="text-amber-500" />}
															{isPerfect && <FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" />}
														</div>
														<div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
															<div 
																className={`h-full transition-all duration-500 ${isUnder ? "bg-amber-500" : isOver ? "bg-indigo-500" : "bg-emerald-500"}`}
																style={{ width: `${Math.min(accuracy, 100)}%` }}
															/>
														</div>
													</div>
												</B.Td>
												<B.Td>
													<div className="flex flex-col gap-1">
														<B.Badge variant={req.received_date ? "success" : "warning"} className="text-[9px] uppercase tracking-widest">
															{req.received_date ? "Delivered" : "In Procurement"}
														</B.Badge>
														{req.purchase_order_id && (
															<span className="text-[9px] font-bold text-slate-400">PO: #{req.purchase_order_id.substring(0, 8)}</span>
														)}
													</div>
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
		</div>
	);
}
