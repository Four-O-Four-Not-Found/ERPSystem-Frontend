import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";

interface SupplierOverviewProps {
	vendorSummary: any[];
}

export default function SupplierOverview({ vendorSummary }: SupplierOverviewProps) {
	return (
		<div className="p-5 overflow-auto h-full custom-scrollbar bg-slate-50/20">
			<DataTable
				data={vendorSummary}
				columns={[
					{ header: "Overview Metric", accessorKey: "metric" },
					{
						header: "Current Value",
						accessorKey: "value",
						cell: ({ row }: any) => (
							<span className="font-black text-slate-900 uppercase tracking-widest">
								{row.value}
							</span>
						),
					},
					{
						header: "Status",
						accessorKey: "status",
						cell: ({ row }: any) => (
							<span
								className={cn(
									"text-[10px] font-black uppercase tracking-widest",
									row.status === "ACTIVE"
										? "text-emerald-500"
										: row.status === "AVERAGE"
											? "text-blue-500"
											: row.status === "OPEN"
												? "text-amber-500"
												: "text-slate-400",
								)}
							>
								{row.status}
							</span>
						),
					},
				]}
				className="border-none shadow-none"
			/>
		</div>
	);
}
