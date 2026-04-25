import * as React from "react";
import { DataTable, Column } from "../../../app/components/ui/DataTable";
import { Supplier } from "../../../core/types/supplier";
import { Badge } from "../../../app/components/ui/badge";
import { faPlus, faDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as B from "../../../core/styles/BaseComponents.styles";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

interface SupplierTableProps {
	suppliers: Supplier[];
	selectedId: string | null;
	onSelect: (id: string) => void;
	onViewDetails: (supplier: Supplier) => void;
	searchQuery: string;
	onSearchChange: (val: string) => void;
	onOnboardClick?: () => void;
	isLoading?: boolean;
}

export default function SupplierTable({
	suppliers,
	selectedId,
	onSelect,
	onViewDetails,
	searchQuery,
	onSearchChange,
	onOnboardClick,
	isLoading,
}: SupplierTableProps) {
	const {
		isSignerModalOpen,
		setIsSignerModalOpen,
		startExport,
		confirmSigner,
	} = useExportWithSigner();
	const columns: Column<Supplier>[] = [
		{
			header: "Vendor Name",
			accessorKey: "supplier_name",
			sortable: true,
			cell: ({ row }: { row: Supplier }) => (
				<div className="flex flex-col">
					<span className="text-xs font-black text-slate-900 uppercase tracking-tight">
						{row.supplier_name}
					</span>
				</div>
			),
		},
		{
			header: "Status",
			accessorKey: "status",
			sortable: true,
			cell: ({ row }: { row: Supplier }) => (
				<Badge
					variant={row.status === "active" ? "success" : "default"}
					className="h-4 px-2 text-[9px] font-black uppercase tracking-widest"
				>
					{row.status}
				</Badge>
			),
		},
		{
			header: "Contact Intelligence",
			accessorKey: "contact_person",
			cell: ({ row }: { row: Supplier }) => (
				<div className="flex flex-col">
					<span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">
						{row.contact_person || "Unassigned"}
					</span>
					<span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
						{row.phone_number}
					</span>
				</div>
			),
		},
	];

	const rightActions = (
		<div className="flex items-center gap-3">
			<B.Button
				variant="outline"
				size="sm"
				onClick={() => {
					import("../../../core/services/exportService").then((m) => {
						startExport(m.exportService.exportSuppliersToPDF, suppliers);
					});
				}}
				className="h-9 px-3.5 text-[10px] uppercase font-black tracking-widest gap-2"
			>
				<FontAwesomeIcon icon={faDownload} style={{ fontSize: "14px" }} />
				Export PDF
			</B.Button>
			<B.Button
				variant="primary"
				size="sm"
				onClick={onOnboardClick}
				className="h-9 px-3.5 text-[10px] shadow-sm uppercase font-black tracking-widest"
			>
				<FontAwesomeIcon icon={faPlus} style={{ fontSize: "14px" }} />
				Onboard Vendor
			</B.Button>
		</div>
	);

	return (
		<>
			<DataTable
				data={suppliers}
				columns={columns}
				searchQuery={searchQuery}
				onSearchChange={onSearchChange}
				searchPlaceholder="Search vendor directory..."
				onRowClick={(row: Supplier) => onSelect(row.supplier_id)}
				selectedId={selectedId ?? undefined}
				rowIdAccessor="supplier_id"
				isLoading={isLoading}
				rightActions={rightActions}
				className="border-t-4 border-t-blue-600"
			/>
			<ExportSignerModal
				isOpen={isSignerModalOpen}
				onClose={() => setIsSignerModalOpen(false)}
				onConfirm={confirmSigner}
			/>
		</>
	);
}
