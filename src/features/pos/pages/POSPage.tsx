import { Search, RotateCcw } from "lucide-react";
import ProductGrid from "../components/ProductGrid";
import CartSidebar from "../components/CartSidebar";
import OrderTypeModal from "../components/OrderTypeModal";
import PaymentModal from "../components/PaymentModal";
import DeliveryFormModal from "../components/DeliveryFormModal";
import VoidReceiptModal from "../components/VoidReceiptModal";
import { usePOSPage } from "../hooks/usePOSPage";
import { useAuth } from "../../../app/auth";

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
  } = usePOSPage();

  return (
    <div className="grid h-full lg:grid-cols-[minmax(0,1fr)_26rem] xl:grid-cols-[minmax(0,1fr)_28rem]">
      <div className="flex flex-col bg-slate-50 overflow-hidden">
        <div className="border-b border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search products by name, SKU, or ID..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-[1.25rem] border border-slate-200 py-3.5 pl-12 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:ring-4 focus:ring-blue-400/5 placeholder:text-slate-300" 
                    />
                </div>
                <button 
                  onClick={() => setShowVoidModal(true)}
                  className="flex items-center justify-center gap-2 rounded-[1.25rem] border border-red-100 bg-red-50/50 px-6 py-3.5 text-sm font-bold text-red-600 transition-all hover:bg-red-50 hover:text-red-700 active:scale-95"
                >
                    <RotateCcw size={18} />
                    Void Receipt
                </button>
            </div>
        </div>

        <div className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="flex gap-3 overflow-x-auto pb-1 custom-scrollbar">
                {categories.map((cat) => (
                    <button 
                        key={cat} 
                        onClick={() => setSelectedCategory(cat.toLowerCase())}
                        className={`rounded-2xl px-6 py-2.5 text-sm font-bold transition-all whitespace-nowrap active:scale-95 ${
                            selectedCategory === cat.toLowerCase() 
                            ? "bg-slate-900 text-white shadow-lg shadow-slate-200" 
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar">
            <ProductGrid 
              products={products}
              onAddToCart={handleAddToCart}
              getAvailableStocks={getAvailableStocks}
            />
        </div>
      </div>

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
          recentReceipts={[]}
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
    </div>
  );
}
