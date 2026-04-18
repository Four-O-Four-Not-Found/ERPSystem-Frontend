// SYNC_FORCE_V1: 2026-04-18
import { useState, useEffect, useMemo } from "react";
import { Search, RotateCcw, Keyboard, Truck, Store, CheckCircle2, ShoppingCart, List } from "lucide-react";
import ProductGrid from "../components/ProductGrid";
import CartSidebar from "../components/CartSidebar";
import OrderTypeModal from "../components/OrderTypeModal";
import PaymentModal from "../components/PaymentModal";
import DeliveryFormModal from "../components/DeliveryFormModal";
import VoidReceiptModal from "../components/VoidReceiptModal";
import { usePOSPage } from "../hooks/usePOSPage";
import { useAuth } from "../../../app/auth";
import * as S from "./POSPage.styles";
import { cn } from "../../../app/components/ui/utils";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "../../../app/components/ui/dialog";

export default function POSTerminal() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'catalog' | 'cart'>('catalog');
  const [isMobile, setIsMobile] = useState(false);

  // Structural Sync: Ensure modal states are present
  const [deliveryDateTime, setDeliveryDateTime] = useState<Date | null>(new Date());
  const [deliveryForm, setDeliveryForm] = useState({
      recipient: "",
      phone: "",
      location: "",
      distance: "",
      delivery_fee: 0,
      driver: ""
  });

  const [receiptSearchId, setReceiptSearchId] = useState("");
  const [receiptError, setReceiptError] = useState("");
  const [editReceiptData, setEditReceiptData] = useState<any | null>(null);
  const [showInsertSearch, setShowInsertSearch] = useState(false);
  const [insertQuery, setInsertQuery] = useState("");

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

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const [confirmProduct, setConfirmProduct] = useState<any | null>(null);
  const [confirmQuantity, setConfirmQuantity] = useState(1);

  const handleProductSelect = (product: any) => {
      setConfirmProduct(product);
      setConfirmQuantity(1);
  };

  const finalizeAdd = () => {
      if (confirmProduct) {
          for (let i = 0; i < confirmQuantity; i++) {
              handleAddToCart(confirmProduct);
          }
          setConfirmProduct(null);
          setSearchQuery("");
          if (isMobile) {
            setActiveTab('cart');
          }
      }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F9") {
        e.preventDefault();
        handleCheckout();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleCheckout]);

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Void Modal Handlers
  const handleReceiptSearch = () => {
      const receipt = recentHistory.find((r: any) => r.id === receiptSearchId);
      if (receipt) {
          setEditReceiptData({ ...receipt, original_total: receipt.total_amount });
          setReceiptError("");
      } else {
          setReceiptError("Receipt not found");
      }
  };

  const filteredInsertItems = useMemo(() => {
      if (!insertQuery) return [];
      return products.filter(p => p.product_name.toLowerCase().includes(insertQuery.toLowerCase())).slice(0, 10);
  }, [products, insertQuery]);

  const handleInsertItem = (product: any) => {
      if (!editReceiptData) return;
      const existing = editReceiptData.items.find((i: any) => i.product_id === product.product_id);
      let newItems;
      if (existing) {
          newItems = editReceiptData.items.map((i: any) => i.product_id === product.product_id ? { ...i, quantity: i.quantity + 1 } : i);
      } else {
          newItems = [...editReceiptData.items, { ...product, quantity: 1 }];
      }
      setEditReceiptData({ ...editReceiptData, items: newItems });
      setShowInsertSearch(false);
      setInsertQuery("");
  };

  return (
    <DeviceGuard allowed="any">
      <S.POSLayout className="h-full overflow-hidden flex flex-col bg-slate-950">
        {/* Mobile Tab Switcher */}
        {isMobile && (
          <div className="flex p-3 bg-slate-900 border-b border-slate-800 shrink-0 gap-2">
             <button 
               onClick={() => setActiveTab('catalog')}
               className={cn(
                 "flex-1 py-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all",
                 activeTab === 'catalog' ? "bg-blue-600 text-white shadow-lg" : "text-slate-500 bg-slate-800/50"
               )}
             >
               <List size={14} /> Catalog
             </button>
             <button 
               onClick={() => setActiveTab('cart')}
               className={cn(
                 "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2",
                 activeTab === 'cart' ? "bg-blue-600 text-white shadow-lg" : "text-slate-500 bg-slate-800/50"
               )}
             >
               <ShoppingCart size={14} /> Checkout
               {cartItemCount \u003e 0 \u0026\u0026 \u003cspan className=\"bg-red-500 text-white px-2 py-0.5 rounded-lg text-[9px]\"\u003e{cartItemCount}\u003c/span\u003e}
             </button>
          </div>
        )}

        <div className=\"flex-1 flex overflow-hidden\">
            \u003cS.MainArea className={cn(\"flex flex-col min-h-0\", isMobile \u0026\u0026 activeTab !== \u0027catalog\u0027 \u0026\u0026 \"hidden\")}\u003e
              \u003cS.POSHeader className=\"shrink-0 p-6 lg:p-10\"\u003e
                  \u003cdiv className=\"flex items-center justify-between mb-8\"\u003e
                      \u003cdiv className=\"flex items-center gap-4\"\u003e
                           \u003cdiv className=\"h-12 w-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center shadow-inner\"\u003e
                              \u003cKeyboard size={24} /\u003e
                           \u003c/div\u003e
                           \u003cdiv className=\"flex flex-col\"\u003e
                             \u003cspan className=\"text-[11px] font-black uppercase tracking-[0.2em] text-blue-400/80\"\u003eTerminal Station 01\u003c/span\u003e
                             \u003cspan className=\"text-sm font-black text-slate-100 uppercase tracking-tighter\"\u003e{user?.staff_type} Session\u003c/span\u003e
                           \u003c/div\u003e
                      \u003c/div\u003e
                      \u003cbutton 
                        onClick={() =\u003e setShowVoidModal(true)}
                        className=\"p-3 bg-slate-800 h-12 rounded-xl text-slate-400 hover:text-white transition-colors\"
                      \u003e
                        \u003cRotateCcw size={20} /\u003e
                      \u003c/button\u003e
                  \u003c/div\u003e
                  \u003cS.SearchBox className=\"relative\"\u003e
                      \u003cSearch size={22} className=\"absolute left-6 top-1/2 -translate-y-1/2 text-slate-500\" /\u003e
                      \u003cinput 
                          type=\"text\" 
                          placeholder=\"SCAN OR SEARCH...\" 
                          value={searchQuery}
                          onChange={(e) =\u003e setSearchQuery(e.target.value)}
                          className=\"w-full h-16 pl-16 pr-8 bg-slate-900 border-2 border-slate-800 rounded-[2rem] text-sm font-black text-white uppercase tracking-widest focus:border-blue-500 transition-all outline-none\"
                      /\u003e
                  \u003c/S.SearchBox\u003e
              \u003c/S.POSHeader\u003e

              \u003cS.CategoryNav className=\"px-6 lg:px-10 pb-4 overflow-x-auto whitespace-nowrap scrollbar-hide\"\u003e
                  \u003cdiv className=\"flex gap-2\"\u003e
                      {[\"All Items\", ...categories].map((cat) =\u003e (
                          \u003cbutton 
                              key={cat} 
                              onClick={() =\u003e setSelectedCategory(cat === \"All Items\" ? \"all\" : cat.toLowerCase())}
                              className={cn(
                                \"px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all\",
                                (selectedCategory === cat.toLowerCase() || (cat === \"All Items\" \u0026\u0026 selectedCategory === \"all\")) 
                                ? \"bg-blue-600 text-white shadow-lg shadow-blue-900/40\" 
                                : \"text-slate-500 bg-slate-900/50 hover:bg-slate-800\"
                              )}
                          \u003e
                              {cat}
                          \u003c/button\u003e
                      ))}
                  </div>
              </S.CategoryNav>

              <S.ProductArea className=\"flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar pt-0\">
                  <ProductGrid 
                    products={products}
                    onAddToCart={handleProductSelect}
                    getAvailableStocks={getAvailableStocks}
                  />
              </S.ProductArea>
            </S.MainArea>

            <S.CartArea className={cn(
               \"transition-all duration-300\",
               isMobile ? (activeTab === \u0027cart\u0027 ? \"w-full\" : \"hidden\") : \"w-[30%] border-l border-slate-800\"
            )}\u003e
                \u003cdiv className=\"flex-1 overflow-hidden h-full\"\u003e
                    \u003cCartSidebar 
                      cart={cart}
                      subtotal={subtotal}
                      tax={tax}
                      taxPercentage={taxPercentage}
                      onUpdateQuantity={onUpdateQuantity}
                      onRemoveItem={onRemoveItem}
                      onClearCart={onClearCart}
                      onCheckout={handleCheckout}
                    /\u003e
                \u003c/div\u003e
                \u003cS.CartFooter className=\"p-6 bg-slate-900/80 backdrop-blur-xl border-t border-slate-800\"\u003e
                    \u003cdiv className=\"flex items-center justify-between mb-4 px-2\"\u003e
                        \u003cdiv className=\"flex items-center gap-2\"\u003e
                            \u003cTruck size={14} className=\"text-slate-500\" /\u003e
                            \u003cspan className=\"text-[9px] font-black uppercase tracking-[0.2em] text-slate-500\"\u003eLogistics Context\u003c/span\u003e
                        \u003c/div\u003e
                        \u003cbutton onClick={() =\u003e setShowOrderTypeModal(true)} className=\"text-[10px] font-black text-blue-500 uppercase tracking-widest\"\u003e
                            {pendingOrderType || \"Standard Pick-up\"}
                        \u003c/button\u003e
                    \u003c/div\u003e
                    \u003cbutton 
                        onClick={handleCheckout}
                        className=\"w-full py-5 rounded-2xl bg-blue-600 text-white font-black text-sm uppercase tracking-[0.2em] shadow-2xl hover:bg-blue-500 transition-all active:scale-[0.98] flex items-center justify-center gap-3\"
                    \u003e
                        Commit Transaction
                        {!isMobile \u0026\u0026 \u003cspan className=\"text-[10px] opacity-40 px-2 py-0.5 border border-white/20 rounded\"\u003eF9\u003c/span\u003e}
                    \u003c/button\u003e
                \u003c/S.CartFooter\u003e
            \u003c/S.CartArea\u003e
        \u003c/div\u003e

        {/* Confirmation Modal */}
        \u003cDialog open={!!confirmProduct} onOpenChange={() =\u003e setConfirmProduct(null)}\u003e
            \u003cDialogContent className=\"sm:max-w-md bg-slate-900 border-slate-800 text-white rounded-[2.5rem]\"\u003e
                \u003cDialogHeader className=\"p-6 pb-0\"\u003e
                    \u003cDialogTitle className=\"text-xl font-black uppercase tracking-tighter\"\u003eAdd to Order\u003c/DialogTitle\u003e
                    \u003cDialogDescription className=\"text-xs font-bold text-slate-500 uppercase\"\u003e{confirmProduct?.product_name}\u003c/DialogDescription\u003e
                \u003c/DialogHeader\u003e
                \u003cdiv className=\"p-8\"\u003e
                    \u003cdiv className=\"w-full p-8 bg-slate-800 rounded-3xl flex flex-col items-center border border-slate-700\"\u003e
                        \u003cspan className=\"text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6\"\u003eAdjustment Units\u003c/span\u003e
                        \u003cdiv className=\"flex items-center gap-10\"\u003e
                            \u003cbutton onClick={() =\u003e setConfirmQuantity(Math.max(1, confirmQuantity - 1))} className=\"h-14 w-14 rounded-2xl bg-slate-700 text-white text-2xl font-black\"\u003e-\u003c/button\u003e
                            \u003cspan className=\"text-5xl font-black tabular-nums\"\u003e{confirmQuantity}\u003c/span\u003e
                            \u003cbutton onClick={() =\u003e setConfirmQuantity(confirmQuantity + 1)} className=\"h-14 w-14 rounded-2xl bg-slate-700 text-white text-2xl font-black\"\u003e+\u003c/button\u003e
                        \u003c/div\u003e
                    \u003c/div\u003e
                \u003c/div\u003e
                \u003cDialogFooter className=\"p-6 pt-0 flex gap-3\"\u003e
                    \u003cbutton onClick={() =\u003e setConfirmProduct(null)} className=\"flex-1 py-4 bg-slate-800 rounded-2xl text-[10px] font-black uppercase\"\u003eRoll Back\u003c/button\u003e
                    \u003cbutton onClick={finalizeAdd} className=\"flex-1 py-4 bg-blue-600 rounded-2xl text-[10px] font-black uppercase\"\u003eCommit Add\u003c/button\u003e
                \u003c/DialogFooter\u003e
            \u003c/DialogContent\u003e
        \u003c/Dialog\u003e

        {/* Dynamic Modals */}
        {showOrderTypeModal \u0026\u0026 (
          \u003cOrderTypeModal onSelect={handleSelectOrderType} onClose={() =\u003e setShowOrderTypeModal(false)} /\u003e
        )}
        {showPaymentModal \u0026\u0026 (
          \u003cPaymentModal 
            orderType={pendingOrderType || \"instore\"}
            total={subtotal + tax}
            amountReceived={amountReceived}
            change={Math.max(0, Math.round(Number(amountReceived || \"0\") * 100) - (subtotal + tax))}
            error={paymentError}
            onAmountChange={setAmountReceived}
            onConfirm={() =\u003e handleFinalizeOrder(user?.staff_id || \"\")}
            onClose={() =\u003e setShowPaymentModal(false)}
          /\u003e
        )}
        {showDeliveryForm \u0026\u0026 (
          \u003cDeliveryFormModal 
            form={deliveryForm}
            selectedDateTime={deliveryDateTime}
            onFormChange={setDeliveryForm}
            onDateTimeChange={setDeliveryDateTime}
            onSubmit={(e) =\u003e {
              e.preventDefault();
              setShowDeliveryForm(false);
              setShowPaymentModal(true);
            }}
            onClose={() =\u003e setShowDeliveryForm(false)}
          /\u003e
        )}
        {showVoidModal \u0026\u0026 (
          \u003cVoidReceiptModal 
            searchId={receiptSearchId}
            onSearchChange={setReceiptSearchId}
            onSearch={handleReceiptSearch}
            error={receiptError}
            recentReceipts={recentHistory}
            editData={editReceiptData}
            onSetEditData={setEditReceiptData}
            showInsertSearch={showInsertSearch}
            onToggleInsertSearch={() =\u003e setShowInsertSearch(!showInsertSearch)}
            insertQuery={insertQuery}
            onInsertQueryChange={setInsertQuery}
            filteredInsertItems={filteredInsertItems}
            onInsertItem={handleInsertItem}
            onVoid={() =\u003e {
                // Handle actual void API call here
                setShowVoidModal(false);
            }}
            onClose={() =\u003e setShowVoidModal(false)}
            taxPercentage={taxPercentage}
          /\u003e
        )}
      \u003c/S.POSLayout\u003e
    \u003c/DeviceGuard\u003e
  );
}
