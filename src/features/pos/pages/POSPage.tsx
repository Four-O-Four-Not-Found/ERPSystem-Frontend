import { useState, useEffect, useRef } from "react";
import { Search, RotateCcw, Keyboard, Truck, Store, MapPin } from "lucide-react";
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
import DeviceGuard from "../../../app/components/layout/DeviceGuard";

export default function POSTerminal() {
  const { user } = useAuth();
  const searchInputRef = useRef<HTMLInputElement>(null);
  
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

  // Keyboard Hotkeys & Auto-focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "F9") {
        e.preventDefault();
        handleCheckout();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    searchInputRef.current?.focus(); // Initial focus

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleCheckout]);

  return (
    <DeviceGuard allowed="desktop">
      <S.POSLayout className="h-full overflow-hidden">
        {/* Left Pane: Catalog & Entry */}
        <S.MainArea className="border-r border-slate-200 flex flex-col min-h-0">
          <S.POSHeader className="shrink-0 h-40 flex flex-col justify-center">
              <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                       <Keyboard size={20} className="text-slate-400" />
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Terminal Active: Storefront Node-01</span>
                  </div>
                  <div className="flex items-center gap-2">
                      <S.VoidButton onClick={() => setShowVoidModal(true)} className="h-9 py-0">
                          <RotateCcw size={14} />
                          Void
                      </S.VoidButton>
                  </div>
              </div>
              <S.HeaderContent>
                  <S.SearchBox className="relative">
                      <Search size={24} className="absolute left-6 text-slate-400" />
                      <B.Input 
                          ref={searchInputRef}
                          type="text" 
                          placeholder="Scan Barcode or Search (F2)" 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="h-16 pl-16 text-xl font-black border-2 border-slate-200 rounded-3xl focus:border-blue-500 shadow-sm lowercase tracking-tight"
                      />
                  </S.SearchBox>
              </S.HeaderContent>
          </S.POSHeader>

          <S.CategoryNav className="bg-slate-50 border-b border-slate-200 shrink-0">
              <S.CategoryList>
                  {categories.map((cat) => (
                      <S.CategoryButton 
                          key={cat} 
                          active={selectedCategory === cat.toLowerCase()}
                          onClick={() => setSelectedCategory(cat.toLowerCase())}
                          className="px-6 py-2 rounded-2xl border border-slate-200 shadow-sm"
                      >
                          {cat}
                      </S.CategoryButton>
                  ))}
              </S.CategoryList>
          </S.CategoryNav>

          <S.ProductArea className="flex-1 overflow-auto custom-scrollbar bg-slate-50/30">
              <ProductGrid 
                products={products}
                onAddToCart={handleAddToCart}
                getAvailableStocks={getAvailableStocks}
              />
          </S.ProductArea>
        </S.MainArea>

        {/* Right Pane: Active Cart */}
        <div className="flex flex-col h-full bg-white shadow-[-4px_0_24px_rgba(0,0,0,0.02)] min-w-[450px]">
            <div className="flex-1 overflow-hidden flex flex-col">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Current Register</h2>
                    <div className="flex gap-2">
                        <button className="p-2 rounded-xl bg-slate-100 text-slate-400 hover:bg-slate-200 transition-colors">
                            <Store size={18} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden">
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
                </div>
            </div>

            {/* Massive Footer / Checkout */}
            <div className="p-8 bg-white border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between mb-4 px-2">
                    <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-slate-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Fulfillment:</span>
                    </div>
                    <select className="bg-slate-50 border-none text-[10px] font-black uppercase tracking-widest text-slate-900 focus:ring-0 cursor-pointer">
                        <option>Main Storefront</option>
                        <option>Bypass Depot</option>
                    </select>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-end">
                        <span className="text-xs font-black uppercase tracking-widest text-slate-400">Total Payable</span>
                        <span className="text-4xl font-black tracking-tighter text-slate-900">₱{((subtotal + tax) / 100).toFixed(2)}</span>
                    </div>
                    <button 
                        onClick={handleCheckout}
                        className="w-full py-6 mt-4 rounded-[2rem] bg-slate-900 text-white font-black text-lg uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 transition-all hover:bg-black active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                        Process Payment
                        <span className="text-[10px] opacity-40 font-black tracking-widest">(F9)</span>
                    </button>
                </div>
            </div>
        </div>

        {/* Modals remain same, ensuring logic flows */}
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
            form={{ recipient: "", phone: "", location: "", distance: "", delivery_fee: 0, driver: "" }}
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
    </DeviceGuard>
  );
}
