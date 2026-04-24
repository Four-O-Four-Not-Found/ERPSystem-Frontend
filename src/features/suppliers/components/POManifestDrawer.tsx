import React, { useState, useEffect } from "react";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { PurchaseOrderItem } from "../api/supplierApi";
import { PurchaseOrder } from "../../../core/types/supplier";
import { exportService } from "../../../core/services/exportService";
import { toast } from "sonner";

interface POManifestDrawerProps {
	selectedPOId: string | null;
	purchaseOrder?: PurchaseOrder | null;
	status: string;
	onClose: () => void;
	poItems: PurchaseOrderItem[];
	isLoading: boolean;
	onMarkAsReceived?: (id: string, quantity: number) => void;
	isUpdating?: boolean;
}

const POManifestDrawer: React.FC<POManifestDrawerProps> = ({
	selectedPOId,
	purchaseOrder,
	status,
	onClose,
	poItems,
	isLoading,
	onMarkAsReceived,
	isUpdating = false,
}) => {
	const [actualQuantity, setActualQuantity] = useState<number>(0);

	const totalRequested = poItems.reduce(
		(acc, item) => acc + (item.quantity || 0),
		0,
	);

	useEffect(() => {
		if (selectedPOId && totalRequested > 0) {
			setActualQuantity((prev) => (prev > 0 ? prev : totalRequested));
		}
	}, [selectedPOId, totalRequested]);

	const isPending = status.toLowerCase() === "pending";

	return (
		<RightDrawer
			isOpen={!!selectedPOId}
			onClose={onClose}
			title={`Voucher Manifest: ${selectedPOId}`}
			description="Detailed itemization of the procurement order."
			footer={
				<div className="flex flex-col gap-3">
					{isPending && (
						<div className="mb-2 flex flex-col gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
							<label className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
								Actual Quantity Received
							</label>
							<div className="flex gap-2">
								<input
									type="number"
									value={actualQuantity}
									onChange={(e) => setActualQuantity(Number(e.target.value))}
									className="flex-1 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm font-bold outline-none focus:border-emerald-400"
								/>
								<B.Button
									variant="primary"
									disabled={isUpdating || actualQuantity <= 0}
									onClick={() =>
										onMarkAsReceived?.(selectedPOId!, actualQuantity)
									}
									className="!border-emerald-600 !bg-emerald-600 !hover:bg-emerald-700"
								>
									{isUpdating ? "Processing..." : "Mark Received"}
								</B.Button>
							</div>
						</div>
					)}
					<div className="flex gap-3">
						<B.Button variant="outline" onClick={onClose} className="flex-1">
							Close Manifest
						</B.Button>
						<B.Button
							variant="primary"
							className="flex-1"
							disabled={!selectedPOId || isLoading || !purchaseOrder}
							onClick={async () => {
								if (!purchaseOrder) return;
								try {
									exportService.printPurchaseOrder(purchaseOrder, poItems);
									toast.success(
										`Purchase Order ${purchaseOrder.po_id} ready to print`,
									);
								} catch {
									toast.error("Failed to print purchase order");
								}
							}}
						>
							Print PO
						</B.Button>
					</div>
				</div>
			}
		>
			<div className="space-y-6">
				{/* Basic Details Section */}
				<div className="grid grid-cols-1 gap-4 bg-slate-50/50 rounded-2xl border border-slate-100 p-5 shadow-sm">
					<div className="space-y-1">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
							Supplier
						</label>
						<div className="text-sm font-black text-slate-900 flex items-center gap-2">
							<div className="w-2 h-2 rounded-full bg-primary" />
							{purchaseOrder?.supplier_name || "Unknown Supplier"}
						</div>
					</div>

					<div className="space-y-1">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
							Destination Warehouse
						</label>
						<div className="text-sm font-black text-slate-900 flex items-center gap-2">
							<div className="w-2 h-2 rounded-full bg-emerald-500" />
							{purchaseOrder?.warehouse_name ||
								purchaseOrder?.destination_warehouse?.warehouse_name ||
								"Unknown Warehouse"}
						</div>
					</div>

					{purchaseOrder?.received_date && (
						<div className="space-y-1">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">
								Received Date
							</label>
							<div className="text-sm font-black text-emerald-600 flex items-center gap-2">
								<div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
								{new Date(purchaseOrder.received_date).toLocaleString()}
							</div>
						</div>
					)}
				</div>

				<h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
					Order Items
				</h3>
				{isLoading ? (
					<div className="text-xs text-slate-400 italic p-4">
						Loading order items...
					</div>
				) : (
					<div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
						<table className="w-full text-left text-sm">
							<thead className="bg-slate-50 border-b border-slate-100">
								<tr>
									<th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
										Product
									</th>
									<th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
										Qty
									</th>
									<th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
										Unit Cost
									</th>
									<th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
										Total
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-50">
								{poItems.length === 0 && (
									<tr>
										<td
											colSpan={4}
											className="px-4 py-6 text-center text-xs text-slate-400 italic"
										>
											No line items on this purchase order.
										</td>
									</tr>
								)}
								{poItems.map((item: PurchaseOrderItem) => (
									<tr
										key={item.item_id}
										className="hover:bg-slate-50/50 transition-colors"
									>
										<td className="px-4 py-3">
											<div className="font-bold text-slate-900">
												{item.product?.product_name ??
													`Product #${item.product_id}`}
											</div>
											<div className="text-[9px] font-bold text-slate-400">
												ID: {item.product_id}
											</div>
										</td>
										<td className="px-4 py-3 font-mono font-bold">
											{item.quantity}
										</td>
										<td className="px-4 py-3 font-medium">
											₱{Number(item.unit_cost || 0).toLocaleString()}
										</td>
										<td className="px-4 py-3 font-black text-slate-900">
											₱{Number(item.total_cost || 0).toLocaleString()}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>
		</RightDrawer>
	);
};

export default POManifestDrawer;
