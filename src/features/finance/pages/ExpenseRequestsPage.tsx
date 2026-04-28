import { useState } from "react";
import { DataTable } from "../../../app/components/ui/DataTable";
import {
	useGetExpenseRequestsQuery,
	useUpdateExpenseRequestStatusMutation,
	useCreateExpenseRequestMutation,
	ExpenseRequestStatus,
	ExpenseRequest,
} from "../api/financeApi";
import { Badge } from "../../../core/styles/Surfaces.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import { useAuth } from "../../../app/auth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
	faCheck,
	faXmark,
	faPlus,
	faClock,
	faFileLines,
} from "@fortawesome/free-solid-svg-icons";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { Skeleton } from "../../../app/components/ui/skeleton";
import { useConfirm } from "../../../app/hooks/useConfirm";

export default function ExpenseRequestsPage() {
	const { user } = useAuth();
	const confirm = useConfirm();
	const isAdmin =
		user?.staff_type?.toLowerCase() === "admin" ||
		(user as any)?.role?.toLowerCase() === "admin" ||
		(user as any)?.staff_type === "Admin";
	const [searchQuery, setSearchQuery] = useState("");

	const { data: requests, isLoading, refetch } = useGetExpenseRequestsQuery();
	const [updateStatus] = useUpdateExpenseRequestStatusMutation();
	const [createRequest] = useCreateExpenseRequestMutation();

	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
	const [selectedRequest, setSelectedRequest] = useState<ExpenseRequest | null>(
		null,
	);

	const [newRequest, setNewRequest] = useState({
		title: "",
		description: "",
		amount: 0,
		category: "Operations",
		payment_method: 0,
	});

	const [approvalConfig, setApprovalConfig] = useState({
		payment_method: 0, // Cash
		due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
			.toISOString()
			.split("T")[0],
		admin_notes: "",
	});

	const handleCreate = async () => {
		try {
			await createRequest(newRequest).unwrap();
			setIsCreateModalOpen(false);
			setNewRequest({
				title: "",
				description: "",
				amount: 0,
				category: "Operations",
				payment_method: 0,
			});
			refetch();
		} catch (err) {
			console.error("Failed to create request:", err);
		}
	};

	const handleStatusUpdate = async (
		id: string,
		status: ExpenseRequestStatus,
		notes: string = "",
	) => {
		try {
			await updateStatus({
				id,
				status,
				payment_method: approvalConfig.payment_method,
				due_date: approvalConfig.due_date,
				admin_notes: notes || approvalConfig.admin_notes,
			}).unwrap();

			setSelectedRequest(null);
			refetch();
		} catch (err) {
			console.error("Failed to update status:", err);
		}
	};

	const getStatusBadge = (statusValue: any) => {
		const val = statusValue !== undefined ? statusValue : "";
		const s = Number(val);
		const sStr = String(val).toLowerCase();

		if (val === 0 || s === 0 || sStr === "pending") {
			return (
				<Badge
					variant="warning"
					className="text-[9px] uppercase tracking-widest font-black"
				>
					Pending
				</Badge>
			);
		}
		if (val === 1 || s === 1 || sStr === "approved") {
			return (
				<Badge
					variant="success"
					className="text-[9px] uppercase tracking-widest font-black"
				>
					Approved
				</Badge>
			);
		}
		if (val === 2 || s === 2 || sStr === "rejected") {
			return (
				<Badge
					variant="danger"
					className="text-[9px] uppercase tracking-widest font-black"
				>
					Rejected
				</Badge>
			);
		}
		if (val === 3 || s === 3 || sStr === "cancelled") {
			return (
				<Badge
					variant="secondary"
					className="text-[9px] uppercase tracking-widest font-black opacity-60"
				>
					Cancelled
				</Badge>
			);
		}
		return (
			<span className="text-[10px] text-mutedForeground">
				{String(val) || "Unknown"}
			</span>
		);
	};

	if (isLoading) {
		return (
			<div className="space-y-4 p-4">
				{[1, 2, 3, 4, 5].map((i) => (
					<Skeleton key={i} className="h-16 w-full rounded-2xl" />
				))}
			</div>
		);
	}

	return (
		<div className="h-full flex flex-col">
            <div className="flex-1 min-h-0">
			<DataTable
				data={requests || []}
				isLoading={isLoading}
				dense
				searchQuery={searchQuery}
				onSearchChange={setSearchQuery}
				searchPlaceholder="Search expense title, category, or requested by..."
				rightActions={
					<B.Button
						variant="primary"
						size="sm"
						className="h-9 px-4 gap-2"
						onClick={() => setIsCreateModalOpen(true)}
					>
						<FontAwesomeIcon icon={faPlus} className="text-[10px]" />
						<span className="text-[10px] font-black uppercase tracking-widest">
							New Request
						</span>
					</B.Button>
				}
				columns={[
					{
						header: "Title",
						accessorKey: "title",
						cell: ({ row }: any) => (
							<div className="flex flex-col">
								<span className="text-[11px] font-black uppercase text-foreground">
									{row.title}
								</span>
								<span className="text-[9px] font-bold text-mutedForeground lowercase opacity-60 line-clamp-1">
									{row.description}
								</span>
							</div>
						),
					},
					{
						header: "Amount",
						accessorKey: "amount",
						cell: ({ row }: any) => (
							<span className="text-[11px] font-black text-primary tracking-tighter">
								₱{" "}
								{row.amount.toLocaleString(undefined, {
									minimumFractionDigits: 2,
								})}
							</span>
						),
					},
					{
						header: "Requested By",
						accessorKey: "requested_by_name",
						cell: ({ row }: any) => (
							<span className="text-[10px] font-bold uppercase text-mutedForeground">
								{row.requested_by_name}
							</span>
						),
					},
					{
						header: "Status",
						accessorKey: "status",
						cell: ({ row }: any) =>
							getStatusBadge(row.status ?? (row as any).Status),
					},
					{
						header: "Handled By",
						accessorKey: "handled_by_name",
						cell: ({ row }: any) => {
							const name = row.handled_by_name ?? (row as any).HandledByName;
							return (
								<span className="text-[10px] font-bold text-mutedForeground">
									{name || "Up for Approval"}
								</span>
							);
						},
					},
					{
						header: "Actions",
						accessorKey: "id",
						cell: ({ row }: any) => {
							const status = row.status ?? (row as any).Status;
							const isPending =
								Number(status) === 0 ||
								String(status).toLowerCase() === "pending";
							const isOwnRequest = row.requested_by_id === user?.staff_id;

							return (
								<div className="flex gap-2">
									{isAdmin && isPending && (
										<>
											<B.Button
												variant="primary"
												size="sm"
												className="h-8 w-8 p-0 flex items-center justify-center !bg-emerald-600 !text-white hover:!bg-emerald-700 border-none shadow-sm disabled:opacity-30 disabled:cursor-not-allowed"
												disabled={isOwnRequest}
												title={
													isOwnRequest
														? "You cannot approve your own request"
														: "Approve Funding"
												}
												onClick={(e) => {
													e.stopPropagation();
													handleStatusUpdate(
														row.id,
														ExpenseRequestStatus.Approved,
													);
												}}
											>
												<FontAwesomeIcon
													icon={faCheck}
													className="text-white text-sm"
												/>
											</B.Button>
											<B.Button
												variant="primary"
												size="sm"
												className="h-8 w-8 p-0 flex items-center justify-center !bg-red-600 !text-white hover:!bg-red-700 border-none shadow-sm disabled:opacity-30 disabled:cursor-not-allowed"
												disabled={isOwnRequest}
												title={
													isOwnRequest
														? "You cannot reject your own request"
														: "Reject Request"
												}
												onClick={(e) => {
													e.stopPropagation();
													handleStatusUpdate(
														row.id,
														ExpenseRequestStatus.Rejected,
													);
												}}
											>
												<FontAwesomeIcon
													icon={faXmark}
													className="text-white text-sm"
												/>
											</B.Button>
										</>
									)}
									{isOwnRequest && isPending && (
										<B.Button
											variant="outline"
											size="sm"
											className="h-8 w-8 p-0 flex items-center justify-center border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600"
											title="Cancel Request"
											onClick={async (e) => {
												e.stopPropagation();
												const confirmed = await confirm({
													title: "Cancel Request",
													message:
														"Are you sure you want to cancel this expense request?",
													type: "warning",
													confirmText: "Cancel Request",
												});
												if (confirmed) {
													handleStatusUpdate(
														row.id,
														ExpenseRequestStatus.Cancelled,
													);
												}
											}}
										>
											<FontAwesomeIcon icon={faXmark} className="text-[12px]" />
										</B.Button>
									)}
								</div>
							);
						},
					},
				]}
				onRowClick={(row) => setSelectedRequest(row)}
				className="border-none shadow-none h-full"
			/>
            </div>

			{/* Create Request Drawer */}
			<RightDrawer
				isOpen={isCreateModalOpen}
				onClose={() => setIsCreateModalOpen(false)}
				title="New Expense Request"
				description="Submit a new funding request for administrative approval."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="outline"
							className="flex-1"
							onClick={() => setIsCreateModalOpen(false)}
						>
							Cancel
						</B.Button>
						<B.Button
							variant="primary"
							className="flex-1"
							onClick={handleCreate}
						>
							Submit Request
						</B.Button>
					</div>
				}
			>
				<div className="space-y-6">
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
							Title
						</label>
						<B.Input
							value={newRequest.title}
							onChange={(e) =>
								setNewRequest({ ...newRequest, title: e.target.value })
							}
							placeholder="e.g. Office Supplies, Travel Expense"
						/>
					</div>
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
							Category
						</label>
						<select
							value={newRequest.category}
							onChange={(e) =>
								setNewRequest({ ...newRequest, category: e.target.value })
							}
							className="w-full h-12 px-4 rounded-xl border border-border bg-card text-sm font-bold outline-none focus:border-primary/30"
						>
							<option value="Operations">Operations</option>
							<option value="Maintenance">Maintenance</option>
							<option value="Travel">Travel</option>
							<option value="Logistics">Logistics</option>
						</select>
					</div>
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
							Amount (₱)
						</label>
						<B.Input
							type="number"
							value={newRequest.amount}
							onChange={(e) =>
								setNewRequest({ ...newRequest, amount: Number(e.target.value) })
							}
						/>
					</div>
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
							Payment Method
						</label>
						<select
							value={newRequest.payment_method}
							onChange={(e) =>
								setNewRequest({
									...newRequest,
									payment_method: Number(e.target.value),
								})
							}
							className="w-full h-12 px-4 rounded-xl border border-border bg-card text-sm font-bold outline-none focus:border-primary/30"
						>
							<option value="0">Cash</option>
							<option value="3">Credit</option>
							<option value="1">Card</option>
							<option value="2">Online</option>
						</select>
					</div>
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">
							Description
						</label>
						<textarea
							value={newRequest.description}
							onChange={(e) =>
								setNewRequest({ ...newRequest, description: e.target.value })
							}
							className="w-full p-4 min-h-[120px] rounded-xl border border-border bg-card text-sm font-medium outline-none focus:border-primary/30"
							placeholder="Provide details about the expense..."
						/>
					</div>
				</div>
			</RightDrawer>

			{/* View Detail Drawer */}
			<RightDrawer
				isOpen={!!selectedRequest}
				onClose={() => setSelectedRequest(null)}
				title="Expense Request Details"
				description="Detailed audit and status information for this request."
			>
				{selectedRequest &&
					(() => {
						const status =
							selectedRequest.status ?? (selectedRequest as any).Status;
						const isPending =
							Number(status) === 0 ||
							String(status).toLowerCase() === "pending";
						const isOwnRequest =
							selectedRequest.requested_by_id === user?.staff_id;

						return (
							<div className="space-y-8">
								<div className="p-6 rounded-2xl bg-muted/20 border border-border">
									<div className="flex justify-between items-start mb-6">
										<div>
											<h2 className="text-xl font-black text-foreground">
												{selectedRequest.title}
											</h2>
											<span className="text-xs font-bold text-mutedForeground uppercase tracking-widest">
												{selectedRequest.category}
											</span>
										</div>
										{getStatusBadge(selectedRequest.status)}
									</div>
									<div className="text-3xl font-black text-primary mb-2">
										₱{" "}
										{selectedRequest.amount.toLocaleString(undefined, {
											minimumFractionDigits: 2,
										})}
									</div>
									<p className="text-sm font-medium text-mutedForeground leading-relaxed">
										{selectedRequest.description || "No description provided."}
									</p>
								</div>

								<div className="space-y-4">
									<h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">
										Request Audit
									</h3>
									<div className="space-y-3">
										<div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
											<div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
												<FontAwesomeIcon
													icon={faPlus}
													className="text-primary text-xs"
												/>
											</div>
											<div>
												<div className="text-xs font-black uppercase text-foreground">
													Requested By
												</div>
												<div className="text-[10px] font-bold text-mutedForeground">
													{selectedRequest.requested_by_name} •{" "}
													{new Date(
														selectedRequest.created_at,
													).toLocaleString()}
												</div>
											</div>
										</div>
										<div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
											<div
												className={`h-8 w-8 rounded-lg ${
													Number(selectedRequest.status) ===
													ExpenseRequestStatus.Approved
														? "bg-emerald-100 text-emerald-600"
														: Number(selectedRequest.status) ===
															  ExpenseRequestStatus.Pending
															? "bg-amber-100 text-amber-600"
															: "bg-red-100 text-red-600"
												} flex items-center justify-center`}
											>
												{Number(selectedRequest.status) ===
												ExpenseRequestStatus.Approved ? (
													<FontAwesomeIcon icon={faCheck} className="text-xs" />
												) : Number(selectedRequest.status) ===
												  ExpenseRequestStatus.Pending ? (
													<FontAwesomeIcon icon={faClock} className="text-xs" />
												) : (
													<FontAwesomeIcon icon={faXmark} className="text-xs" />
												)}
											</div>
											<div>
												<div className="text-xs font-black uppercase text-foreground">
													Handled By
												</div>
												<div className="text-[10px] font-bold text-mutedForeground">
													{selectedRequest.handled_by_name || "Up for Approval"}
												</div>
											</div>
										</div>
										{selectedRequest.admin_notes && (
											<div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
												<div className="text-[10px] font-black uppercase text-amber-700 mb-1">
													Admin Notes
												</div>
												<p className="text-xs font-medium text-amber-800 italic">
													"{selectedRequest.admin_notes}"
												</p>
											</div>
										)}
									</div>
								</div>

								{isAdmin && !isOwnRequest && isPending && (
									<div className="flex gap-3 pt-6">
										<B.Button
											variant="outline"
											className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
											onClick={async () => {
												const result = await confirm({
													title: "Reject Request",
													message:
														"Are you sure you want to reject this request? Please provide a reason.",
													type: "danger",
													confirmText: "Reject Request",
													showInput: true,
													inputPlaceholder: "Enter rejection reason...",
												});
												if (result !== false) {
													handleStatusUpdate(
														selectedRequest.id,
														ExpenseRequestStatus.Rejected,
														result as string,
													);
												}
											}}
										>
											Reject Request
										</B.Button>
										<B.Button
											variant="primary"
											className="flex-1 !bg-emerald-600 !hover:bg-emerald-700 !border-emerald-600"
											onClick={async () => {
												const result = await confirm({
													title: "Approve Funding",
													message:
														"Are you sure you want to approve this request? You can add optional notes below.",
													type: "success",
													confirmText: "Approve Funding",
													showInput: true,
													inputPlaceholder: "Add approval notes (optional)...",
												});
												if (result !== false) {
													handleStatusUpdate(
														selectedRequest.id,
														ExpenseRequestStatus.Approved,
														result as string,
													);
												}
											}}
										>
											Approve Funding
										</B.Button>
									</div>
								)}

								{isOwnRequest && isPending && (
									<div className="pt-6">
										<B.Button
											variant="outline"
											className="w-full border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600 h-11"
											onClick={async (e) => {
												e.stopPropagation();
												const confirmed = await confirm({
													title: "Cancel Request",
													message:
														"Are you sure you want to cancel this expense request?",
													type: "warning",
													confirmText: "Cancel Request",
												});
												if (confirmed) {
													handleStatusUpdate(
														selectedRequest.id,
														ExpenseRequestStatus.Cancelled,
													);
												}
											}}
										>
											<span className="text-[10px] font-black uppercase tracking-widest">
												Cancel Request
											</span>
										</B.Button>
									</div>
								)}
							</div>
						);
					})()}
			</RightDrawer>
		</div>
	);
}
