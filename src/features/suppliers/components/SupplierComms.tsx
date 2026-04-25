import { faReply } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { DataTable } from "../../../app/components/ui/DataTable";

interface SupplierCommsProps {
	messages: any[];
	isLoading: boolean;
	onReply: (message: any) => void;
}

export default function SupplierComms({ messages, isLoading, onReply }: SupplierCommsProps) {
	return (
		<div className="h-full p-8 bg-slate-50/20">
			<DataTable
				data={messages}
				isLoading={isLoading}
				columns={[
					{
						header: "Message ID",
						accessorKey: "message_id",
						cell: ({ row }: any) => (
							<span className="font-mono text-xs font-black text-slate-900">
								{String(row.message_id).substring(0, 8)}...
							</span>
						),
					},
					{
						header: "Supplier ID",
						accessorKey: "supplier_id",
						cell: ({ row }: any) => (
							<span className="font-bold text-slate-500">
								#{row.supplier_id}
							</span>
						),
					},
					{ header: "Content", accessorKey: "message_body" },
					{
						header: "Timestamp",
						accessorKey: "sent_at",
						cell: ({ row }: any) => (
							<span className="text-xs text-slate-500">
								{row.sent_at ? new Date(row.sent_at).toLocaleString() : "—"}
							</span>
						),
					},
					{
						header: "Status",
						accessorKey: "status",
						cell: ({ row }: any) => (
							<span
								className={`px-2 py-1 text-[10px] uppercase font-black tracking-widest rounded-full border ${row.status === "sent" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : row.status === "failed" ? "bg-rose-50 text-rose-600 border-rose-100" : "bg-amber-50 text-amber-600 border-amber-100"}`}
							>
								{row.status}
							</span>
						),
					},
					{
						header: "Actions",
						accessorKey: "actions",
						cell: ({ row }: any) => (
							<div className="flex items-center gap-2">
								<button
									onClick={(e) => {
										e.stopPropagation();
										onReply(row);
									}}
									className="h-8 w-8 rounded-lg border border-slate-200 text-slate-400 hover:text-blue-500 hover:border-blue-200 flex items-center justify-center transition-colors"
									title="Reply"
								>
									<FontAwesomeIcon icon={faReply} style={{ fontSize: "16px" }} />
								</button>
							</div>
						),
					},
				]}
				className="bg-white rounded-xl shadow-sm border border-slate-100"
			/>
		</div>
	);
}
