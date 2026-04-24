import * as S from "../TransactionHistory.styles";
import * as B from "../../../core/styles/BaseComponents.styles";
import EmptyState from "../ui/EmptyState";
import { Receipt } from "lucide-react";

interface TransactionDetailViewProps {
  transaction: any | null;
  products: any[];
}

const TransactionDetailView = ({
  transaction,
  products,
}: TransactionDetailViewProps) => {
  if (!transaction) {
    return (
      <EmptyState 
        icon={Receipt}
        title="No Transaction Selected"
        description="Select a transaction from the list on the left to view itemized details and delivery information."
      />
    );
  }

  return (
    <S.DetailView>
      <S.DetailHeader>
        <h3>{transaction.transaction_id ? "Movement Details" : "Transaction Details"}</h3>
      </S.DetailHeader>
      <S.DetailBody>
        {transaction.transaction_id ? (
          /* Inventory Move Detail */
          <>
            <S.DetailRow>
              <div className="field">
                <div className="label">movement_id</div>
                <div className="value mono">{transaction.transaction_id}</div>
              </div>
              <div className="field">
                <div className="label">created_at</div>
                <div className="value">{new Date(transaction.created_at).toLocaleString()}</div>
              </div>
              <div className="field">
                <div className="label">warehouse_id</div>
                <div className="value">{transaction.warehouse_id}</div>
              </div>
              <div className="field">
                <div className="label">type</div>
                <div className="value uppercase text-primary font-bold">{transaction.transaction_type.replace('_', ' ')}</div>
              </div>
            </S.DetailRow>

            <div className="p-4 bg-muted/30 rounded-2xl border border-border mt-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-card border border-border rounded-xl flex items-center justify-center font-bold text-muted-foreground">
                  #
                </div>
                <div>
                  <div className="font-bold text-foreground">{transaction.product?.product_name || `Product #${transaction.product_id}`}</div>
                  <div className="text-[10px] uppercase tracking-widest opacity-50">ID: #{transaction.product?.product_id}</div>
                </div>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-border mt-2">
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">Quantity Change</span>
                <span className={`text-xl font-black ${transaction.quantity_change >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {transaction.quantity_change >= 0 ? "+" : ""}{transaction.quantity_change}
                </span>
              </div>
            </div>

            {transaction.reference_id && (
              <div className="mt-4 pt-4 border-t border-border/30">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">reference_id</span>
                <div className="mt-1 font-mono text-sm text-foreground">{transaction.reference_id}</div>
              </div>
            )}
          </>
        ) : (
          /* Sales Transaction Detail */
          <>
            <S.DetailRow>
              <div className="field">
                <div className="label">transaction_id</div>
                <div className="value mono">{transaction.id}</div>
              </div>
              <div className="field">
                <div className="label">created_at</div>
                <div className="value">{new Date(transaction.created_at).toLocaleString()}</div>
              </div>
              <div className="field">
                <div className="label">handled_by</div>
                <div className="value uppercase font-black">{transaction.handledBy || transaction.handled_by_id}</div>
              </div>
              <div className="field">
                <div className="label">status</div>
                <div className={transaction.is_void || transaction.status === "voided" ? "value text-red-600 uppercase" : "value text-emerald-600 uppercase"}>
                  {transaction.is_void || transaction.status === "voided" ? "Voided" : "Active"}
                </div>
              </div>
            </S.DetailRow>

            {/* Record Identifiers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 p-4 bg-slate-50 rounded-2xl border border-border/50">
              <div className="space-y-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Order ID</span>
                <div className="font-mono text-[10px] font-black text-foreground uppercase">{transaction.order_id || "N/A"}</div>
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Purchase Order ID</span>
                <div className="font-mono text-[10px] font-black text-foreground uppercase">{transaction.purchase_order_id || "N/A"}</div>
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Expense Request ID</span>
                <div className="font-mono text-[10px] font-black text-foreground uppercase">{transaction.expense_request_id || "N/A"}</div>
              </div>
            </div>

            {transaction.delivery_information && (
              <S.DeliveryInfo>
                <span className="title">delivery_information</span>
                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  <div className="field">
                    <div className="label">recipient</div>
                    <div className="value">{transaction.delivery_information.recipient}</div>
                  </div>
                  <div className="field">
                    <div className="label">phone</div>
                    <div className="value">{transaction.delivery_information.phone}</div>
                  </div>
                  <div className="field">
                    <div className="label">location</div>
                    <div className="value">{transaction.delivery_information.location}</div>
                  </div>
                  <div className="field">
                    <div className="label">distance</div>
                    <div className="value">{transaction.delivery_information.distance_km} km</div>
                  </div>
                </div>
              </S.DeliveryInfo>
            )}

            <div className="mt-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Itemized Receipt</h4>
              <div className="space-y-0">
                {transaction.items.map((item: any, idx: number) => {
                  return (
                    <div key={`${item.product_id}-${idx}`} className="py-4 border-b border-border last:border-0">
                      <div className="flex flex-col gap-3">
                        <div className="min-w-0">
                          <div className="text-foreground font-black uppercase text-[11px] leading-tight mb-1">
                            {item.product_name ?? "Unknown product"}
                          </div>
                          <div className="text-[9px] font-mono font-bold text-muted-foreground opacity-50 lowercase truncate">
                            id: {item.product_id}
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-end">
                          <div className="flex gap-4">
                            <div className="flex flex-col">
                              <span className="text-[8px] font-black uppercase opacity-40 mb-1">Qty</span>
                              <span className="text-[11px] font-black text-foreground">
                                {item.quantity}
                              </span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[8px] font-black uppercase opacity-40 mb-1">Price</span>
                              <span className="text-[11px] font-bold text-muted-foreground">
                                ₱{(item.unit_price ?? 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end">
                            <span className="text-[8px] font-black uppercase opacity-40 mb-1 text-right">Subtotal</span>
                            <span className="text-[13px] font-black text-primary">
                              ₱{(item.total_price ?? 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-border/50">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4">Payment Settlement</h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-tight">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span className="text-foreground">
                    {["CASH", "CARD", "ONLINE"][transaction.payment_method] || "CASH"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-tight">
                  <span className="text-muted-foreground">Amount Given</span>
                  <span className="text-foreground">₱ {(transaction.amount_given ?? 0).toLocaleString()}</span>
                </div>
                {transaction.payment_method === 0 && (
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-tight">
                    <span className="text-muted-foreground">Change Given</span>
                    <span className="text-emerald-600 font-black">₱ {(transaction.change_amount ?? 0).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            <S.TotalSection>
              <span className="label">Total Amount</span>
              <span className="value">₱ {(transaction.total ?? 0).toLocaleString()}</span>
            </S.TotalSection>
          </>
        )}
      </S.DetailBody>
    </S.DetailView>
  );
};

export default TransactionDetailView;
