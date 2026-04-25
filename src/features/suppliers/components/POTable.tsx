import React from "react";
import { DataTable } from "../../../app/components/ui/DataTable";
import { PurchaseOrder } from "../../../core/types/supplier";
import { Badge } from "../../../core/styles/Surfaces.styles";
import { cn } from "../../../app/components/ui/utils";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as B from "../../../core/styles/BaseComponents.styles";
import { exportService } from "../../../core/services/exportService";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

interface POTableProps {
	orders: any[];
	isLoading?: boolean;
	onOrderClick: (id: string) => void;
	searchQuery: string;
	onSearchChange: (val: string) => void;
}

export const POTable: React.FC<POTableProps> = ({
	orders,
	isLoading,
	onOrderClick,
	searchQuery,
	onSearchChange,
}) => {
	const { isSignerModalOpen, setIsSignerModalOpen, startExport, confirmSigner } = useExportWithSigner();
	const columns = [
		{
			header: "RestockRequestID",
			accessorKey: "restock_request_id",
			sortable: true,
			cell: ({ row }: any) => (
				<span className="font-mono text-[10px] font-bold text-slate-500">
					{row.restock_request_id || "N/A"}
				</span>
			),
		},
		{
			header: "Status",
			accessorKey: "status",
			sortable: true,
			cell: ({ row }: any) => (
				<Badge
					variant={
						row.status === "received"
							? "success"
							: row.status === "cancelled"
								? "danger"
								: row.status === "rescheduled"
									? "warning"
									: "info"
					}
					className={cn(
						"text-[9px] uppercase tracking-widest px-2 py-0.5",
						row.status !== "received" &&
							row.status !== "cancelled" &&
							"animate-pulse",
					)}
				>
					{row.status}
				</Badge>
			),
		},
		{
			header: "Quantity Received",
			accessorKey: "actual_quantity_received",
			sortable: true,
			cell: ({ row }: any) => (
				<span className="text-[11px] font-black text-foreground">
					{row.actual_quantity_received ?? "N/A"}
				</span>
			),
		},
		{
			header: "Received Date",
			accessorKey: "received_date",
			sortable: true,
			cell: ({ row }: any) => (
				<span className="text-[10px] font-black text-emerald-600 uppercase">
					{row.received_date ? new Date(row.received_date).toLocaleDateString() : "N/A"}
				</span>
			),
		},
	];

	const filteredOrders = React.useMemo(() => {
		if (!searchQuery) return orders;
		const s = searchQuery.toLowerCase();
		return orders.filter(
			(o) =>
				String(o.po_id).toLowerCase().includes(s) ||
				String(o.supplier_name).toLowerCase().includes(s) ||
				String(o.status).toLowerCase().includes(s),
		);
	}, [orders, searchQuery]);

	return (
		<>
			<DataTable
				data={filteredOrders}
				columns={columns}
				isLoading={isLoading}
				searchQuery={searchQuery}
				onSearchChange={onSearchChange}
				searchPlaceholder="Filter procurement vouchers..."
				onRowClick={(row) => onOrderClick(row.po_id)}
				rightActions={
					<B.Button
						variant="outline"
						size="sm"
						onClick={() => {
							startExport(exportService.exportAllPurchaseOrdersToPDF, orders);
						}}
						className="h-9 px-3.5 text-[10px] uppercase font-black tracking-widest gap-2"
					>
						<FontAwesomeIcon icon={faDownload} style={{ fontSize: "14px" }} />
						Export PDF
					</B.Button>
				}
				className="border-none shadow-none"
			/>
			<ExportSignerModal
				isOpen={isSignerModalOpen}
				onClose={() => setIsSignerModalOpen(false)}
				onConfirm={confirmSigner}
			/>
		</>
	);
};

