import {
	ArrowUpRight,
	ArrowDownRight,
	Clock,
	Building2,
	User,
} from "lucide-react";
import { DataTable } from "../../../app/components/ui/DataTable";
import { cn } from "../../../app/components/ui/utils";

interface ARItem {
	customer: string;
	amount: number;
	due_date: string;
	status: "pending" | "overdue";
}

interface APItem {
	vendor: string;
	amount: number;
	due_date: string;
	status: "pending" | "overdue";
}

interface CashFlowGridProps {
	receivables: ARItem[];
	payables: APItem[];
	liquidity: {
		current_cash: number;
		receivables: number;
		payables: number;
		net_forecast: number;
	};
}

export default function CashFlowGrid({
	receivables,
	payables,
	liquidity,
}: CashFlowGridProps) {
	return (
		<div className="flex flex-col gap-8 h-full">
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0">
				{/* Accounts Receivable Section */}
				<div className="flex flex-col bg-card rounded-[2.5rem] border border-border shadow-sm overflow-hidden min-h-0">
					<div className="p-6 sm:p-9 border-b border-border flex items-center justify-between shrink-0">
						<div>
							<h4 className="text-sm font-black uppercase tracking-widest text-foreground">
								Accounts Receivable
							</h4>
							<p className="text-[10px] text-mutedForeground font-black uppercase tracking-widest mt-1">
								Expected Sales Inflows
							</p>
						</div>
						<div className="h-10 w-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center">
							<ArrowUpRight size={20} />
						</div>
					</div>
					<div className="flex-1 min-h-0 overflow-hidden">
                        <DataTable 
                            data={receivables}
                            columns={[
                                { header: "Customer", accessorKey: "customer" },
                                { header: "Due Date", accessorKey: "due_date" },
                                { 
                                    header: "Amount", 
                                    accessorKey: "amount",
                                    cell: ({row}: any) => `₱${(row.amount ?? 0).toLocaleString()}`
                                },
                                {
                                    header: "Status",
                                    accessorKey: "status",
                                    cell: ({row}: any) => (
                                        <span className={cn(
                                            "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                            row.status === "overdue" ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-500"
                                        )}>
                                            {row.status}
                                        </span>
                                    )
                                }
                            ]}
                            className="border-none shadow-none"
                        />
					</div>
				</div>

				{/* Accounts Payable Section */}
				<div className="flex flex-col bg-card rounded-[2.5rem] border border-border shadow-sm overflow-hidden min-h-0">
					<div className="p-6 sm:p-9 border-b border-border flex items-center justify-between shrink-0">
						<div>
							<h4 className="text-sm font-black uppercase tracking-widest text-foreground">
								Accounts Payable
							</h4>
							<p className="text-[10px] text-mutedForeground font-black uppercase tracking-widest mt-1">
								Vendor & Project Obligations
							</p>
						</div>
						<div className="h-10 w-10 bg-rose-500/10 text-rose-500 rounded-xl flex items-center justify-center">
							<ArrowDownRight size={20} />
						</div>
					</div>
					<div className="flex-1 min-h-0 overflow-hidden">
                        <DataTable 
                            data={payables}
                            columns={[
                                { header: "Vendor", accessorKey: "vendor" },
                                { header: "Due Date", accessorKey: "due_date" },
                                { 
                                    header: "Amount", 
                                    accessorKey: "amount",
                                    cell: ({row}: any) => `₱${(row.amount ?? 0).toLocaleString()}`
                                },
                                {
                                    header: "Status",
                                    accessorKey: "status",
                                    cell: ({row}: any) => (
                                        <span className={cn(
                                            "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                            row.status === "overdue" ? "bg-rose-50 text-rose-500" : "bg-blue-50 text-blue-500"
                                        )}>
                                            {row.status}
                                        </span>
                                    )
                                }
                            ]}
                            className="border-none shadow-none"
                        />
					</div>
				</div>
			</div>
		</div>
	);
}
