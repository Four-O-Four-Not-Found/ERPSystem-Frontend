import { useState } from "react";
import { DataTable } from "../../../app/components/ui/DataTable";
import { 
    useGetExpenseRequestsQuery, 
    useUpdateExpenseRequestStatusMutation, 
    useCreateExpenseRequestMutation,
    ExpenseRequestStatus,
    ExpenseRequest
} from "../api/financeApi";
import { Badge } from "../../../core/styles/Surfaces.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import { useAuth } from "../../../app/auth";
import { Check, X, Plus, Clock, FileText } from "lucide-react";
import RightDrawer from "../../../app/components/ui/RightDrawer";

export default function ExpenseRequestsPage() {
    const { user } = useAuth();
    const isAdmin = user?.staff_type === "admin";
    
    const { data: requests, isLoading, refetch } = useGetExpenseRequestsQuery();
    const [updateStatus] = useUpdateExpenseRequestStatusMutation();
    const [createRequest] = useCreateExpenseRequestMutation();

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<ExpenseRequest | null>(null);
    
    const [newRequest, setNewRequest] = useState({
        title: "",
        description: "",
        amount: 0,
        category: "Operations"
    });

    const handleCreate = async () => {
        try {
            await createRequest(newRequest).unwrap();
            setIsCreateModalOpen(false);
            setNewRequest({ title: "", description: "", amount: 0, category: "Operations" });
            refetch();
        } catch (err) {
            console.error("Failed to create request:", err);
        }
    };

    const handleStatusUpdate = async (id: string, status: ExpenseRequestStatus) => {
        try {
            const admin_notes = prompt("Add admin notes (optional):") || "";
            await updateStatus({ id, status, admin_notes }).unwrap();
            setSelectedRequest(null);
            refetch();
        } catch (err) {
            console.error("Failed to update status:", err);
        }
    };

    const getStatusBadge = (status: ExpenseRequestStatus) => {
        switch (status) {
            case ExpenseRequestStatus.Pending:
                return <Badge variant="warning" className="text-[9px] uppercase tracking-widest font-black">Pending</Badge>;
            case ExpenseRequestStatus.Approved:
                return <Badge variant="success" className="text-[9px] uppercase tracking-widest font-black">Approved</Badge>;
            case ExpenseRequestStatus.Rejected:
                return <Badge variant="danger" className="text-[9px] uppercase tracking-widest font-black">Rejected</Badge>;
            default:
                return null;
        }
    };

    return (
        <div className="h-full flex flex-col">
            <DataTable
                data={requests || []}
                isLoading={isLoading}
                dense
                rightActions={
                    <B.Button 
                        variant="primary" 
                        size="sm" 
                        className="h-9 px-4 gap-2"
                        onClick={() => setIsCreateModalOpen(true)}
                    >
                        <Plus size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest">New Request</span>
                    </B.Button>
                }
                columns={[
                    {
                        header: "Title",
                        accessorKey: "title",
                        cell: ({ row }: any) => (
                            <div className="flex flex-col">
                                <span className="text-[11px] font-black uppercase text-foreground">{row.title}</span>
                                <span className="text-[9px] font-bold text-mutedForeground lowercase opacity-60 line-clamp-1">{row.description}</span>
                            </div>
                        )
                    },
                    {
                        header: "Amount",
                        accessorKey: "amount",
                        cell: ({ row }: any) => (
                            <span className="text-[11px] font-black text-primary tracking-tighter">
                                PHP {row.amount.toLocaleString()}
                            </span>
                        )
                    },
                    {
                        header: "Requested By",
                        accessorKey: "requested_by_name",
                        cell: ({ row }: any) => (
                            <span className="text-[10px] font-bold uppercase text-mutedForeground">
                                {row.requested_by_name}
                            </span>
                        )
                    },
                    {
                        header: "Status",
                        accessorKey: "status",
                        cell: ({ row }: any) => getStatusBadge(row.status)
                    },
                    {
                        header: "Actions",
                        accessorKey: "id",
                        cell: ({ row }: any) => (
                            <div className="flex gap-2">
                                <B.Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="h-7 w-7 p-0"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedRequest(row);
                                    }}
                                >
                                    <FileText size={12} />
                                </B.Button>
                                {isAdmin && row.status === ExpenseRequestStatus.Pending && (
                                    <>
                                        <B.Button 
                                            variant="outline" 
                                            size="sm" 
                                            className="h-7 w-7 p-0 text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleStatusUpdate(row.id, ExpenseRequestStatus.Approved);
                                            }}
                                        >
                                            <Check size={12} />
                                        </B.Button>
                                        <B.Button 
                                            variant="outline" 
                                            size="sm" 
                                            className="h-7 w-7 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleStatusUpdate(row.id, ExpenseRequestStatus.Rejected);
                                            }}
                                        >
                                            <X size={12} />
                                        </B.Button>
                                    </>
                                )}
                            </div>
                        )
                    }
                ]}
                onRowClick={(row) => setSelectedRequest(row)}
                className="border-none shadow-none"
            />

            {/* Create Request Drawer */}
            <RightDrawer
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="New Expense Request"
                description="Submit a new funding request for administrative approval."
                footer={
                    <div className="flex gap-3">
                        <B.Button variant="outline" className="flex-1" onClick={() => setIsCreateModalOpen(false)}>Cancel</B.Button>
                        <B.Button variant="primary" className="flex-1" onClick={handleCreate}>Submit Request</B.Button>
                    </div>
                }
            >
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">Title</label>
                        <B.Input 
                            value={newRequest.title}
                            onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
                            placeholder="e.g. Office Supplies, Travel Expense"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">Category</label>
                        <select 
                            value={newRequest.category}
                            onChange={(e) => setNewRequest({ ...newRequest, category: e.target.value })}
                            className="w-full h-12 px-4 rounded-xl border border-border bg-card text-sm font-bold outline-none focus:border-primary/30"
                        >
                            <option value="Operations">Operations</option>
                            <option value="Maintenance">Maintenance</option>
                            <option value="Travel">Travel</option>
                            <option value="Logistics">Logistics</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">Amount (PHP)</label>
                        <B.Input 
                            type="number"
                            value={newRequest.amount}
                            onChange={(e) => setNewRequest({ ...newRequest, amount: Number(e.target.value) })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-mutedForeground">Description</label>
                        <textarea 
                            value={newRequest.description}
                            onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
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
                {selectedRequest && (
                    <div className="space-y-8">
                        <div className="p-6 rounded-2xl bg-muted/20 border border-border">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-xl font-black text-foreground">{selectedRequest.title}</h2>
                                    <span className="text-xs font-bold text-mutedForeground uppercase tracking-widest">{selectedRequest.category}</span>
                                </div>
                                {getStatusBadge(selectedRequest.status)}
                            </div>
                            <div className="text-3xl font-black text-primary mb-2">PHP {selectedRequest.amount.toLocaleString()}</div>
                            <p className="text-sm font-medium text-mutedForeground leading-relaxed">{selectedRequest.description || "No description provided."}</p>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-mutedForeground">Request Audit</h3>
                            <div className="space-y-3">
                                <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
                                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                        <Plus size={14} className="text-primary" />
                                    </div>
                                    <div>
                                        <div className="text-xs font-black uppercase text-foreground">Requested By</div>
                                        <div className="text-[10px] font-bold text-mutedForeground">{selectedRequest.requested_by_name} • {new Date(selectedRequest.created_at).toLocaleString()}</div>
                                    </div>
                                </div>
                                {selectedRequest.status !== ExpenseRequestStatus.Pending && (
                                    <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border">
                                        <div className={`h-8 w-8 rounded-lg ${selectedRequest.status === ExpenseRequestStatus.Approved ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'} flex items-center justify-center`}>
                                            {selectedRequest.status === ExpenseRequestStatus.Approved ? <Check size={14} /> : <X size={14} />}
                                        </div>
                                        <div>
                                            <div className="text-xs font-black uppercase text-foreground">{selectedRequest.status === ExpenseRequestStatus.Approved ? 'Approved' : 'Rejected'} By</div>
                                            <div className="text-[10px] font-bold text-mutedForeground">{selectedRequest.approved_by_name || 'Admin'}</div>
                                        </div>
                                    </div>
                                )}
                                {selectedRequest.admin_notes && (
                                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                                        <div className="text-[10px] font-black uppercase text-amber-700 mb-1">Admin Notes</div>
                                        <p className="text-xs font-medium text-amber-800 italic">"{selectedRequest.admin_notes}"</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {isAdmin && selectedRequest.status === ExpenseRequestStatus.Pending && (
                            <div className="flex gap-3 pt-6">
                                <B.Button 
                                    variant="outline" 
                                    className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                                    onClick={() => handleStatusUpdate(selectedRequest.id, ExpenseRequestStatus.Rejected)}
                                >
                                    Reject Request
                                </B.Button>
                                <B.Button 
                                    variant="primary" 
                                    className="flex-1 !bg-emerald-600 !hover:bg-emerald-700 !border-emerald-600"
                                    onClick={() => handleStatusUpdate(selectedRequest.id, ExpenseRequestStatus.Approved)}
                                >
                                    Approve Funding
                                </B.Button>
                            </div>
                        )}
                    </div>
                )}
            </RightDrawer>
        </div>
    );
}
