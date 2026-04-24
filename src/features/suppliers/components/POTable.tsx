import React from "react";
import { DataTable } from "../../../app/components/ui/DataTable";
import { PurchaseOrder } from "../../../core/types/supplier";
import { Badge } from "../../../core/styles/Surfaces.styles";
import { cn } from "../../../app/components/ui/utils";
import { Download } from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { exportService } from "../../../core/services/exportService";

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
	const columns = [
		{
			header: "Voucher ID",
			accessorKey: "po_id",
			sortable: true,
			cell: ({ row }: any) => (
				<span className="font-mono text-[10px] font-black uppercase tracking-tight text-primary">
					#{row.po_id}
				</span>
			),
		},
		{
			header: "Counterparty",
			accessorKey: "supplier_name",
			sortable: true,
			cell: ({ row }: any) => (
				<span className="text-[11px] font-black uppercase text-foreground">
					{row.supplier_name}
				</span>
			),
		},
		{
			header: "Manifest Density",
			accessorKey: "item_count",
			sortable: true,
			cell: ({ row }: any) => (
				<span className="text-[10px] font-bold text-mutedForeground">
					{row.item_count} ITEMS
				</span>
			),
		},
		{
			header: "Valuation",
			accessorKey: "total_amount",
			sortable: true,
			cell: ({ row }: any) => (
				<span className="text-[11px] font-black text-foreground">
					₱ {Number(row.total_amount).toLocaleString()}
				</span>
			),
		},
		{
			header: "Timeline",
			accessorKey: "date",
			sortable: true,
			cell: ({ row }: any) => (
				<span className="text-[10px] font-bold uppercase text-mutedForeground">
					{new Date(row.date).toLocaleDateString()}
				</span>
			),
		},
		{
			header: "Pipeline State",
			accessorKey: "status",
			sortable: true,
			cell: ({ row }: any) => (
				<Badge
					variant={row.status === "received" ? "success" : "warning"}
					className={cn(
						"text-[9px] uppercase tracking-widest",
						row.status !== "received" && "animate-pulse",
					)}
				>
					{row.status}
				</Badge>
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
						exportService.exportAllPurchaseOrdersToPDF(orders);
					}}
					className="h-9 px-3.5 text-[10px] uppercase font-black tracking-widest gap-2"
				>
					<Download size={14} />
					Export PDF
				</B.Button>
			}
			className="border-none shadow-none"
		/>
	);
};
