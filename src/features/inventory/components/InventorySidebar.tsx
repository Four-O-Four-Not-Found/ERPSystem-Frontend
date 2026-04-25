import {
	faClockRotateLeft,
	faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
	InventoryHistoryEntry,
	RestockRequest,
	Product,
} from "../../../core/types/inventory";
import { Supplier } from "../../../core/types/supplier";
import { Staff } from "../../../core/types/auth";

interface InventorySidebarProps {
	isAdmin: boolean;
	pendingRequests: RestockRequest[];
	recentHistory: InventoryHistoryEntry[];
	products: Product[];
	suppliers: Supplier[];
	users: Staff[];
	onSetRequestDecisionTarget: (request: RestockRequest) => void;
	onSetSelectedHistoryEntry: (entry: InventoryHistoryEntry) => void;
}

export default function InventorySidebar({
	isAdmin,
	pendingRequests,
	recentHistory,
	products,
	suppliers,
	users,
	onSetRequestDecisionTarget,
	onSetSelectedHistoryEntry,
}: InventorySidebarProps) {
	return (
		<div className="rounded-lg border border-gray-200 bg-white">
			{isAdmin ? (
				<>
					<div className="flex items-center gap-2 border-b border-gray-200 p-5">
						<FontAwesomeIcon
							icon={faCircleExclamation}
							style={{ fontSize: "18px" }}
							className="text-slate-600"
						/>
						<h3 className="font-medium text-gray-900">Restock Requests</h3>
					</div>
					<div className="max-h-[70vh] space-y-3 overflow-y-auto p-5">
						{pendingRequests.length === 0 ? (
							<div className="rounded-lg border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
								No pending restock requests.
							</div>
						) : (
							pendingRequests.map((request) => {
								const rid = request.request_id || (request as any).requestId;
								const product = products.find(
									(i) =>
										(i.product_id || (i as any).productId) ===
										(request.product_id || (request as any).productId),
								);
								const supplier = suppliers.find(
									(i) =>
										(i.supplier_id || (i as any).supplier_id) ===
										(request.supplier_id || (request as any).supplierId),
								);
								const requester = users.find(
									(i) =>
										(i.staff_id || (i as any).staffId) ===
										(request.requested_by || (request as any).requestedBy),
								);
								return (
									<div
										key={rid}
										className="cursor-pointer rounded-lg border border-gray-200 p-4 hover:bg-gray-50"
										onClick={() => onSetRequestDecisionTarget(request)}
									>
										<div className="flex items-start justify-between gap-3">
											<div>
												<div className="text-sm font-medium text-gray-900">
													{product?.product_name ??
														`product_id ${request.product_id}`}
												</div>
												<div className="text-xs text-gray-500">{rid}</div>
											</div>
											<span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700">
												{request.status}
											</span>
										</div>
										<div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-600">
											<button
												type="button"
												className="text-left text-slate-600 hover:text-slate-900"
												onClick={(e) => {
													e.stopPropagation();
													onSetRequestDecisionTarget(request);
												}}
											>
												Inventory:{" "}
												{request.inventory_id ??
													(request as any).inventoryId ??
													"N/A"}
											</button>
											<span>
												Warehouse:{" "}
												{request.warehouse_id ??
													(request as any).warehouseId ??
													"N/A"}
											</span>
											<span>Quantity: {request.quantity}</span>
											<span>Amount: ₱ {(request.amount || 0).toFixed(2)}</span>
											<span>
												Supplier:{" "}
												{supplier?.supplier_name ?? request.supplier_id}
											</span>
											<span>
												Deliver:{" "}
												{request.date_to_deliver
													? new Date(request.date_to_deliver).toLocaleString()
													: "N/A"}
											</span>
											<span>
												Requested by:{" "}
												{requester?.staff_id ?? request.requested_by}
											</span>
											<span>
												Requested at:{" "}
												{request.created_at
													? new Date(request.created_at).toLocaleString()
													: "N/A"}
											</span>
										</div>
									</div>
								);
							})
						)}
					</div>
				</>
			) : (
				<>
					<div className="flex items-center gap-2 border-b border-gray-200 p-5">
						<FontAwesomeIcon
							icon={faClockRotateLeft}
							style={{ fontSize: "18px" }}
							className="text-slate-600"
						/>
						<h3 className="font-medium text-gray-900">Inventory History</h3>
					</div>
					<div className="max-h-[70vh] space-y-3 overflow-y-auto p-5">
						{recentHistory.map((entry) => {
							const eid = entry.transaction_id || Math.random();
							return (
								<div
									key={eid}
									onClick={() => onSetSelectedHistoryEntry(entry)}
									className="cursor-pointer rounded-lg border border-gray-200 p-4 hover:bg-gray-50 transition-colors"
								>
									<div className="flex items-start justify-between gap-3">
										<div>
											<div className="text-sm font-medium text-gray-900">
												{entry.product?.product_name ||
													`Product #${entry.product_id}`}
											</div>
											<div className="text-xs text-gray-500 uppercase tracking-widest font-bold">
												ID: {entry.product?.product_id}
											</div>
										</div>
										<span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700">
											{entry.transaction_type}
										</span>
									</div>
									<div className="mt-3 grid grid-cols-1 gap-2 text-xs text-gray-500">
										<span
											className={
												(entry.quantity_change || 0) >= 0
													? "text-emerald-600"
													: "text-red-600"
											}
										>
											Change: {(entry.quantity_change || 0) >= 0 ? "+" : ""}
											{entry.quantity_change}
										</span>
										<span>
											{entry.transaction_date
												? new Date(entry.transaction_date).toLocaleString()
												: "N/A"}
										</span>
									</div>
								</div>
							);
						})}
					</div>
				</>
			)}
		</div>
	);
}
