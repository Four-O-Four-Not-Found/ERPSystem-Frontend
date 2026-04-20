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
        <div className="space-y-4">
          {transaction.transaction_id ? (
            /* Inventory Move Detail */
            <>
              <S.DetailRow>
                <div className="label">movement_id:</div>
                <div className="value mono">{transaction.transaction_id}</div>
                <div className="label">created_at:</div>
                <div className="value">{new Date(transaction.created_at).toLocaleString()}</div>
                <div className="label">warehouse_id:</div>
                <div className="value">{transaction.warehouse_id}</div>
                <div className="label">type:</div>
                <div className="value font-bold uppercase text-primary">{transaction.transaction_type.replace('_', ' ')}</div>
              </S.DetailRow>
              
              <div className="p-4 bg-muted/30 rounded-lg border border-border">
                <div className="flex items-center gap-3 mb-2">
                   <div className="w-10 h-10 bg-card border border-border rounded flex items-center justify-center font-bold text-muted-foreground">
                    #
                   </div>
                   <div>
                      <div className="font-bold text-foreground">{transaction.product?.product_name || `Product #${transaction.product_id}`}</div>
                      <div className="text-xs text-muted-foreground">{transaction.product?.sku}</div>
                   </div>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-border mt-2">
                   <span className="text-sm text-muted-foreground">Quantity Changed:</span>
                   <span className={`text-lg font-black ${transaction.quantity_change >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                      {transaction.quantity_change >= 0 ? "+" : ""}{transaction.quantity_change}
                   </span>
                </div>
              </div>

              {transaction.reference_id && (
                 <div className="text-sm">
                    <span className="text-muted-foreground">reference_id:</span>
                    <span className="ml-2 font-mono text-foreground">{transaction.reference_id}</span>
                 </div>
              )}
            </>
          ) : (
            /* Sales Transaction Detail */
            <>
              <S.DetailRow>
                <div className="label">{transaction.type === "delivery" ? "order_delivery_id" : "order_instore_id"}:</div>
                <div className="value mono">{transaction.id}</div>
                <div className="label">created_at:</div>
                <div className="value">{new Date(transaction.created_at).toLocaleString()}</div>
                <div className="label">cashier_id:</div>
                <div className="value">{transaction.cashier_id}</div>
                <div className="label">is_void:</div>
                <div className={transaction.is_void ? "value text-red-700" : "value text-emerald-700"}>{String(transaction.is_void)}</div>
              </S.DetailRow>

              {transaction.delivery_information && (
                <S.DeliveryInfo>
                  <div className="title">orders_delivery_informations</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-muted-foreground">recipient:</div>
                    <div className="font-medium text-foreground">{transaction.delivery_information.recipient}</div>
                    <div className="text-muted-foreground">phone:</div>
                    <div className="font-medium text-foreground">{transaction.delivery_information.phone}</div>
                    <div className="text-muted-foreground">location:</div>
                    <div className="font-medium text-foreground">{transaction.delivery_information.location}</div>
                    <div className="text-muted-foreground">distance:</div>
                    <div className="font-medium text-foreground">{transaction.delivery_information.distance_km} km</div>
                    <div className="text-muted-foreground">delivery_fee:</div>
                    <div className="font-medium text-foreground">₱ {(transaction.total ?? 0).toLocaleString()}</div>
                    <div className="text-muted-foreground">driver:</div>
                    <div className="font-medium text-foreground">{transaction.delivery_information.driver}</div>
                  </div>
                </S.DeliveryInfo>
              )}

              <div>
                <h4 className="font-medium text-foreground mb-3">Items</h4>
                <div className="space-y-1">
                  {transaction.items.map((item: any) => {
                    const product = products.find((p) => p.product_id === item.product_id);
                    return (
                      <S.ItemRow key={`${item.item_id}-${item.product_id}`}>
                        <div className="item-info">
                          <div className="item-name">{product?.product_name ?? "Unknown product"}</div>
                          <div className="item-meta">item_id {item.item_id} • product_id {item.product_id}</div>
                        </div>
                        <div className="item-price">₱ {product ? (product.price ?? 0).toLocaleString() : "-"}</div>
                      </S.ItemRow>
                    );
                  })}
                </div>
              </div>

              <S.TotalSection>
                <span className="label">total</span>
                <span className="value">₱ {(transaction.total ?? 0).toLocaleString()}</span>
              </S.TotalSection>
            </>
          )}
        </div>
        
      </S.DetailView>
  );
};

export default TransactionDetailView;
