import { Search, RotateCcw } from "lucide-react";
import ProductGrid from "../components/ProductGrid";
import CartSidebar from "../components/CartSidebar";
import OrderTypeModal from "../components/OrderTypeModal";
import PaymentModal from "../components/PaymentModal";
import DeliveryFormModal from "../components/DeliveryFormModal";
import VoidReceiptModal from "../components/VoidReceiptModal";
import { usePOSPage } from "../hooks/usePOSPage";
import { useAuth } from "../../../app/auth";
import * as S from "./POSPage.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

export default function POSPage() {
  const { user } = useAuth();
  const {
    products,
    categories,
    cart,
    subtotal,
    tax,
    taxPercentage,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    showOrderTypeModal,
    setShowOrderTypeModal,
    showPaymentModal,
    setShowPaymentModal,
    pendingOrderType,
    showDeliveryForm,
    setShowDeliveryForm,
    amountReceived,
    setAmountReceived,
    paymentError,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    setPaymentError,
    showVoidModal,
    setShowVoidModal,
    handleAddToCart,
    getAvailableStocks,
    handleCheckout,
    handleSelectOrderType,
    handleFinalizeOrder,
    onUpdateQuantity,
    onRemoveItem,
    onClearCart,
    recentHistory,
  } = usePOSPage();

  return (
    <S.POSLayout>
      <S.MainArea>
        <S.POSHeader>
            <S.HeaderContent>
                <S.SearchBox>
                    <Search size={18} />
                    <B.Input 
                        type="text" 
                        placeholder="Search products by name, SKU, or ID..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ borderRadius: '1.25rem', paddingLeft: '3rem' }}
                    />
                </S.SearchBox>
                <S.VoidButton onClick={() => setShowVoidModal(true)}>
                    <RotateCcw size={18} />
                    Void Receipt
                </S.VoidButton>
            </S.HeaderContent>
        </S.POSHeader>

        <S.CategoryNav>
            <S.CategoryList>
                {categories.map((cat) => (
                    <S.CategoryButton 
                        key={cat} 
                        active={selectedCategory === cat.toLowerCase()}
                        onClick={() => setSelectedCategory(cat.toLowerCase())}
                    >
                        {cat}
                    </S.CategoryButton>
                ))}
            </S.CategoryList>
        </S.CategoryNav>

        <S.ProductArea>
            <ProductGrid 
              products={products}
              onAddToCart={handleAddToCart}
              getAvailableStocks={getAvailableStocks}
            />
        </S.ProductArea>
      </S.MainArea>

      <CartSidebar 
        cart={cart}
        subtotal={subtotal}
        tax={tax}
        taxPercentage={taxPercentage}
        onUpdateQuantity={onUpdateQuantity}
        onRemoveItem={onRemoveItem}
        onClearCart={onClearCart}
        onCheckout={handleCheckout}
      />

      {showOrderTypeModal && (
        <OrderTypeModal 
          onSelect={handleSelectOrderType}
          onClose={() => setShowOrderTypeModal(false)}
        />
      )}

      {showPaymentModal && (
        <PaymentModal 
          orderType={pendingOrderType || "instore"}
          total={subtotal + tax}
          amountReceived={amountReceived}
          change={Math.max(0, Math.round(Number(amountReceived || "0") * 100) - (subtotal + tax))}
          error={paymentError}
          onAmountChange={setAmountReceived}
          onConfirm={() => handleFinalizeOrder(user?.staff_id || "")}
          onClose={() => setShowPaymentModal(false)}
        />
      )}

      {showDeliveryForm && (
        <DeliveryFormModal 
          form={{
            recipient: "",
            phone: "",
            location: "",
            distance: "",
            delivery_fee: 0,
            driver: ""
          }}
          selectedDateTime={null}
          onFormChange={() => {}}
          onDateTimeChange={() => {}}
          onSubmit={(e) => {
            e.preventDefault();
            setShowDeliveryForm(false);
            setShowPaymentModal(true);
          }}
          onClose={() => setShowDeliveryForm(false)}
        />
      )}

      {showVoidModal && (
        <VoidReceiptModal 
          searchId=""
          onSearchChange={() => {}}
          onSearch={() => {}}
          error=""
          recentReceipts={recentHistory}
          editData={null}
          onSetEditData={() => {}}
          showInsertSearch={false}
          onToggleInsertSearch={() => {}}
          insertQuery=""
          onInsertQueryChange={() => {}}
          filteredInsertItems={[]}
          onInsertItem={() => {}}
          onVoid={() => {}}
          onClose={() => setShowVoidModal(false)}
          taxPercentage={taxPercentage}
        />
      )}
    </S.POSLayout>
  );
}
