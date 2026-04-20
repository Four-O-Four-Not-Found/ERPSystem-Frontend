import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { PurchaseOrderItem } from "../api/supplierApi";

interface POManifestDrawerProps {
	selectedPOId: string | null;
	onClose: () => void;
	poItems: PurchaseOrderItem[];
	isLoading: boolean;
}

export default function POManifestDrawer({
	selectedPOId,
	onClose,
	poItems,
	isLoading,
}: POManifestDrawerProps) {
	return (
		<RightDrawer
			isOpen={!!selectedPOId}
			onClose={onClose}
			title={`Voucher Manifest: ${selectedPOId}`}
			description="Detailed itemization of the procurement order."
			footer={
				<div className="flex gap-3">
					<B.Button
						variant="outline"
						onClick={onClose}
						className="flex-1"
					>
						Close Manifest
					</B.Button>
					<B.Button variant="primary" className="flex-1">
						Print PO
					</B.Button>
				</div>
			}
		>
			<div className="space-y-6">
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
												{item.product?.product_name ?? `Product #${item.product_id}`}
											</div>
											<div className="text-[9px] font-bold text-slate-400">
												ID: {item.product_id}
											</div>
										</td>
										<td className="px-4 py-3 font-mono font-bold">
											{item.quantity}
										</td>
										<td className="px-4 py-3 font-medium">
											₱
											{Number(
												item.unit_cost || 0,
											).toLocaleString()}
										</td>
										<td className="px-4 py-3 font-black text-slate-900">
											₱
											{Number(
												item.total_cost || 0,
											).toLocaleString()}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
				<div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-center justify-between">
					<span className="text-xs font-black uppercase tracking-widest text-blue-600">
						Total Pipeline Cost
					</span>
					<span className="text-lg font-black text-blue-700">
						₱
						{poItems
							.reduce(
								(acc: number, i: PurchaseOrderItem) =>
									acc + Number(i.total_cost || 0),
								0,
							)
							.toLocaleString()}
					</span>
				</div>
			</div>
		</RightDrawer>
	);
}
