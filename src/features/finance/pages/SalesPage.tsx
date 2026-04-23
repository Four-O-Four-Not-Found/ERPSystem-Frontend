import { useState, useMemo } from "react";
import { DollarSign, Receipt, TrendingUp, Printer, Ban } from "lucide-react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { useAuth } from "../../../app/auth";
import { toast } from "sonner";

// Components
import TransactionDetailView from "../../../app/components/transactions/TransactionDetailView";
import TaxModal from "../../../app/components/transactions/TaxModal";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { DataTable } from "../../../app/components/ui/DataTable";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../../app/components/ui/dialog";
import { Button } from "../../../core/styles/Controls.styles";
import {
  Badge,
  UnifiedCard,
  StatCard,
  GlassPanel,
} from "../../../core/styles/Surfaces.styles";
import { exportService } from "../../../core/services/exportService";

// Hooks & API
import { useVoidTransactionMutation } from "../../pos/api/posApi";
import { useGetTransactionsQuery } from "../api/financeApi";
import { setTaxConfiguration, setTaxHistory } from "../redux/financeSlice";

export default function SalesPage() {
  const { user } = useAuth();
  const dispatch = useAppDispatch();

  // -- Transactions DATA --
  const [salesPage, setSalesPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { data: historyData, isLoading: salesLoading } =
    useGetTransactionsQuery({
      pageNumber: salesPage,
      pageSize: pageSize,
    });
  const { users: staffInformation } = useAppSelector((state) => state.users);
  const { taxConfiguration, taxHistory } = useAppSelector(
    (state) => state.finance,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTransactionId, setSelectedTransactionId] = useState<
    string | null
  >(null);
  const [voidTransaction, { isLoading: isVoidingTxn }] =
    useVoidTransactionMutation();
  const [isVoiding, setIsVoiding] = useState(false);
  const [voidReason, setVoidReason] = useState("");

  const transactions = useMemo(() => {
    return [...(historyData?.data || [])]
      .map((item) => ({
        ...item,
        display_id: `TXN-${item.id}`,
        product_name: item.description,
        order_id: item.orderId || "N/A",
        order_type: item.type,
        quantity: 1,
        reference_id: item.handledBy || "SYSTEM",
        created_at: item.date,
        cashier_id: item.handledBy || "SYSTEM",
        is_deleted: item.status === "voided",
      }))
      .sort(
        (a, b) =>
          new Date(b.created_at || "").getTime() -
          new Date(a.created_at || "").getTime(),
      );
  }, [historyData]);

  const selectedTransaction = useMemo(
    () =>
      transactions.find((item) => item.id === selectedTransactionId) ?? null,
    [transactions, selectedTransactionId],
  );

  const filteredTransactions = useMemo(
    () =>
      transactions.filter((txn) => {
        const cashier = staffInformation.find(
          (info) => info.staff_id === txn.cashier_id,
        );
        const fullName =
          `${cashier?.information?.firstname ?? ""} ${cashier?.information?.lastname ?? ""}`.trim() ||
          txn.cashier_id;
        const matchesSearch =
          txn.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          txn.cashier_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          fullName.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
      }),
    [searchQuery, staffInformation, transactions],
  );

  // -- HANDLERS --
  const handleVoidTransaction = async () => {
    if (!voidReason) {
      toast.error("Please provide a reason for voiding this transaction.");
      return;
    }

    try {
      if (!selectedTransactionId) return;
      await voidTransaction(selectedTransactionId).unwrap();
      toast.success("Transaction voided and items restocked.");
      setIsVoiding(false);
      setVoidReason("");
      setSelectedTransactionId(null);
    } catch (err: any) {
      toast.error(err.data?.message || "Failed to void transaction");
    }
  };

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0">
        <DataTable
          data={filteredTransactions}
          columns={[
            {
              header: "TRANSACTION ID",
              accessorKey: "display_id",
              cell: ({ row }: any) => (
                <span className="font-mono text-[10px] font-black text-foreground">
                  {row.display_id}
                </span>
              ),
            },
            {
              header: "PRODUCT",
              accessorKey: "product_name",
              cell: ({ row }: any) => (
                <span className="text-[10px] font-bold text-foreground truncate max-w-[150px] inline-block uppercase">
                  {row.product_name}
                </span>
              ),
            },
            {
              header: "ORDER ID",
              accessorKey: "order_id",
              cell: ({ row }: any) => (
                <span className="font-mono text-[10px] opacity-60">
                  {row.order_id}
                </span>
              ),
            },
            {
              header: "TYPE",
              accessorKey: "order_type",
              cell: ({ row }: any) => (
                <Badge
                  variant={
                    row.order_type === "delivery" ? "secondary" : "success"
                  }
                  className="text-[9px]"
                >
                  {row.order_type}
                </Badge>
              ),
            },
            {
              header: "QTY",
              accessorKey: "quantity",
              cell: ({ row }: any) => (
                <span className="text-[10px] font-black text-primary">
                  {row.quantity}
                </span>
              ),
            },
            {
              header: "TIMEDATE",
              accessorKey: "created_at",
              cell: ({ row }: any) => (
                <span className="text-[10px] font-bold text-mutedForeground">
                  {new Date(row.created_at).toLocaleString()}
                </span>
              ),
            },
            {
              header: "PAYMENT",
              accessorKey: "payment_method",
              cell: ({ row }: any) => {
                const methods = ["CASH", "CARD", "ONLINE"];
                const method = methods[row.payment_method] || "CASH";
                return (
                  <Badge
                    variant={method === "CASH" ? "outline" : "secondary"}
                    className="text-[9px] font-black"
                  >
                    {method}
                  </Badge>
                );
              },
            },
            {
              header: "GIVEN",
              accessorKey: "amount_given",
              cell: ({ row }: any) => (
                <span className="text-[10px] font-bold text-mutedForeground">
                  {row.amount_given ? `₱${row.amount_given.toLocaleString()}` : "-"}
                </span>
              ),
            },
            {
              header: "CHANGE",
              accessorKey: "change_amount",
              cell: ({ row }: any) => (
                <span className="text-[10px] font-bold text-emerald-600">
                  {row.change_amount ? `₱${row.change_amount.toLocaleString()}` : "-"}
                </span>
              ),
            },
            {
              header: "TOTAL",
              accessorKey: "total",
              cell: ({ row }: any) => (
                <span className="text-[10px] font-black text-foreground">
                  ₱{(row.total ?? 0).toLocaleString()}
                </span>
              ),
            },
          ]}
          selectedId={selectedTransactionId ?? undefined}
          onRowClick={(row: any) => setSelectedTransactionId(row.id)}
          // Integrated Header Props
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search Node ID, Cashier name..."
          // Pagination Props
          currentPage={salesPage}
          totalPages={Math.ceil((historyData?.total_records || 0) / pageSize)}
          pageSize={pageSize}
          onPageChange={setSalesPage}
          onPageSizeChange={setPageSize}
          isLoading={salesLoading}
          className="border-none shadow-none rounded-none"
          rightActions={
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-2"
              onClick={async () => {
                await exportService.exportTransactionsToPDF(
                  filteredTransactions,
                  "Transactions",
                  {
                    count: filteredTransactions.length,
                    total: filteredTransactions.reduce(
                      (acc: any, t: any) => acc + Number(t.total || 0),
                      0,
                    ),
                  },
                );
                toast.success("Ledger exported");
              }}
            >
              <Printer size={14} />
              Export
            </Button>
          }
        />
      </div>

      <RightDrawer
        isOpen={!!selectedTransactionId}
        onClose={() => setSelectedTransactionId(null)}
        title="Transaction Detail"
        description="Complete itemization & delivery audit"
        footer={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              size="md"
              className="flex-1"
              onClick={() => toast.info("Printing receipt...")}
            >
              <Printer size={16} />
              Print Receipt
            </Button>
            {user?.staff_type === "admin" &&
              !selectedTransaction?.is_deleted && (
                <Button
                  variant="primary"
                  size="md"
                  className="flex-1"
                  onClick={() => setIsVoiding(true)}
                  disabled={isVoidingTxn}
                >
                  <Ban size={16} />
                  {isVoidingTxn ? "Voiding..." : "Void"}
                </Button>
              )}
          </div>
        }
      >
        <TransactionDetailView
          transaction={selectedTransaction}
          products={[]}
        />
      </RightDrawer>

      {/* Void Confirmation Modal */}
      <Dialog open={isVoiding} onOpenChange={setIsVoiding}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tight">
              Void Transaction
            </DialogTitle>
            <DialogDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              This action is irreversible and will be logged to the audit trail.
            </DialogDescription>
          </DialogHeader>
            <div className="py-6 space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Reason for Voiding
                </label>
                <select
                  className="w-full p-4 border border-slate-100 rounded-2xl bg-slate-50 text-xs font-bold uppercase transition-all focus:ring-2 focus:ring-red-100 outline-none"
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                >
                  <option value="">Select a reason...</option>
                  <option value="Customer Cancelled">Customer Cancelled</option>
                  <option value="Clerical Error">Clerical Error</option>
                  <option value="Spoiled Goods">Spoiled Goods</option>
                  <option value="Wrong Item">Wrong Item</option>
                  <option value="Pricing Error">Pricing Error</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsVoiding(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleVoidTransaction}
                disabled={!voidReason}
              >
                Confirm Void
              </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
