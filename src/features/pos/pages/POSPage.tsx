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
        <S.MainArea className="flex flex-col min-h-0">
          <S.POSHeader className="shrink-0 flex flex-col justify-center">
              <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
                          <Keyboard size={20} />
                       </div>
                       <div className="flex flex-col">
                         <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">Terminal Node-01</span>
                         <span className="text-xs font-bold text-slate-500">{user?.staff_type?.toUpperCase()} ACTIVE</span>
                       </div>
                  </div>
                  <div className="flex items-center gap-2">
                      <S.VoidButton onClick={() => setShowVoidModal(true)}>
                          <RotateCcw size={14} />
                          Void / History
                      </S.VoidButton>
                  </div>
              </div>
              <S.HeaderContent>
                  <S.SearchBox className="relative">
                      <Search size={28} />
                      <input 
                          ref={searchInputRef}
                          type="text" 
                          placeholder="SCAN BARCODE OR SEARCH ITEM (F2)..." 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && searchQuery) {
                              // Simulate successful scan if exactly one product matches
                              // For now just keep it focused
                              setTimeout(() => {
                                setSearchQuery("");
                                searchInputRef.current?.focus();
                              }, 100);
                            }
                          }}
                          className="w-full"
                      />
                  </S.SearchBox>
              </S.HeaderContent>
          </S.POSHeader>

          <S.CategoryNav>
              <S.CategoryList>
                  {["All Items", ...categories].map((cat) => (
                      <S.CategoryButton 
                          key={cat} 
                          active={selectedCategory === cat.toLowerCase() || (cat === "All Items" && !selectedCategory)}
                          onClick={() => setSelectedCategory(cat === "All Items" ? "" : cat.toLowerCase())}
                      >
                          {cat}
                      </S.CategoryButton>
                  ))}
              </S.CategoryList>
          </S.CategoryNav>

          <S.ProductArea className="flex-1 overflow-auto custom-scrollbar">
              {searchQuery || selectedCategory ? (
                <ProductGrid 
                  products={products}
                  onAddToCart={handleAddToCart}
                  getAvailableStocks={getAvailableStocks}
                />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-40 grayscale">
                   <div className="h-40 w-40 bg-slate-800 rounded-full flex items-center justify-center mb-8 border-4 border-slate-700">
                      <Search size={64} className="text-slate-600" />
                   </div>
                   <h3 className="text-2xl font-black uppercase tracking-widest text-slate-500">Awaiting Entry</h3>
                   <p className="text-xs font-bold text-slate-600 mt-2">SCAN BARCODE OR USE HOTKEYS TO BEGIN BILLING</p>
                </div>
              )}
          </S.ProductArea>
        </S.MainArea>

        {/* Right Pane: Active Cart (40%) */}
        <S.CartArea>
            <S.CartHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-slate-800 rounded-xl flex items-center justify-center text-blue-400">
                    <Store size={20} />
                  </div>
                  <div>
                    <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">Register Active</h2>
                    <p className="text-[10px] font-bold text-blue-500/80">CORE-STATION-01</p>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-slate-800 text-slate-500">
                    <Keyboard size={18} />
                </div>
            </S.CartHeader>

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

            <S.CartFooter>
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                        <Truck size={16} className="text-slate-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Order Method:</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setShowOrderTypeModal(true)}
                          className="text-[10px] font-black uppercase tracking-widest text-blue-400 hover:text-blue-300"
                        >
                          {pendingOrderType || "In-Store"}
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    <div className="flex justify-between items-end bg-slate-800/50 p-6 rounded-3xl border border-slate-700/50">
                        <div className="flex flex-col">
                           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">Grand Total</span>
                           <span className="text-4xl font-black tracking-tighter text-white">₱{((subtotal + tax) / 100).toFixed(2)}</span>
                        </div>
                        <div className="text-right">
                           <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Items: {cart.length}</span>
                        </div>
                    </div>
                    
                    <button 
                        onClick={handleCheckout}
                        className="w-full py-6 rounded-[2rem] bg-blue-600 text-white font-black text-lg uppercase tracking-[0.2em] shadow-2xl shadow-blue-900/40 transition-all hover:bg-blue-500 active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                        Process Payment
                        <span className="text-[10px] opacity-40 font-black tracking-widest border border-white/20 px-2 py-0.5 rounded">F9</span>
                    </button>
                </div>
            </S.CartFooter>
        </S.CartArea>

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
