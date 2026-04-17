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
        <h3>Transaction Details</h3>
      </S.DetailHeader>
      <div className="space-y-4">
        <S.DetailRow>
          <div className="label">{transaction.type === "delivery" ? "order_delivery_id" : "order_instore_id"}:</div>
          <div className="value mono">{transaction.id}</div>
          <div className="label">date_time:</div>
          <div className="value">{new Date(transaction.date_time).toLocaleString()}</div>
          <div className="label">cashier_id:</div>
          <div className="value">{transaction.cashier_id}</div>
          <div className="label">is_void:</div>
          <div className={transaction.is_void ? "value text-red-700" : "value text-emerald-700"}>{String(transaction.is_void)}</div>
        </S.DetailRow>

        {transaction.delivery_information && (
          <S.DeliveryInfo>
            <div className="title">orders_delivery_informations</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="text-gray-600">recipient:</div>
              <div className="font-medium text-gray-900">{transaction.delivery_information.recipient}</div>
              <div className="text-gray-600">phone:</div>
              <div className="font-medium text-gray-900">{transaction.delivery_information.phone}</div>
              <div className="text-gray-600">location:</div>
              <div className="font-medium text-gray-900">{transaction.delivery_information.location}</div>
              <div className="text-gray-600">distance:</div>
              <div className="font-medium text-gray-900">{transaction.delivery_information.distance_km} km</div>
              <div className="text-gray-600">delivery_fee:</div>
              <div className="font-medium text-gray-900">₱ {(transaction.total / 100).toFixed(2)}</div>
              <div className="text-gray-600">driver:</div>
              <div className="font-medium text-gray-900">{transaction.delivery_information.driver}</div>
            </div>
          </S.DeliveryInfo>
        )}

        <div>
          <h4 className="font-medium text-gray-900 mb-3">Items</h4>
          <div className="space-y-1">
            {transaction.items.map((item: any) => {
              const product = products.find((p) => p.product_id === item.product_id);
              return (
                <S.ItemRow key={`${item.item_id}-${item.product_id}`}>
                  <div className="item-info">
                    <div className="item-name">{product?.product_name ?? "Unknown product"}</div>
                    <div className="item-meta">item_id {item.item_id} • product_id {item.product_id}</div>
                  </div>
                  <div className="item-price">₱ {product ? (product.price / 100).toFixed(2) : "-"}</div>
                </S.ItemRow>
              );
            })}
          </div>
        </div>

        <S.TotalSection>
          <span className="label">total</span>
          <span className="value">₱ {(transaction.total / 100).toFixed(2)}</span>
        </S.TotalSection>
      </div>
    </S.DetailView>
  );
};

export default TransactionDetailView;
