import { useState, useEffect } from "react";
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

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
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
            setActiveTab('cart'); // Switct to cart on mobile after adding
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
                 activeTab === 'catalog' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" : "text-slate-500 bg-slate-800/50"
               )}
             >
               <List size={14} />
               Catalog
             </button>
             <button 
               onClick={() => setActiveTab('cart')}
               className={cn(
                 "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2",
                 activeTab === 'cart' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" : "text-slate-500 bg-slate-800/50"
               )}
             >
               <ShoppingCart size={14} />
               Checkout
               {cartItemCount > 0 && <span className="bg-red-500 text-white px-2 py-0.5 rounded-lg text-[9px] min-w-[1.25rem]">{cartItemCount}</span>}
             </button>
          </div>
        )}

        <div className="flex-1 flex overflow-hidden">
            {/* Catalog Area */}
            <S.MainArea className={cn(
              "flex flex-col min-h-0 transition-opacity duration-300",
              isMobile && activeTab !== 'catalog' && "hidden pointer-events-none opacity-0"
            )}>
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
                              <span className="hidden sm:inline">Void / History</span>
                          </S.VoidButton>
                      </div>
                  </div>
                  <S.HeaderContent>
                      <S.SearchBox className="relative w-full">
                          <Search size={24} />
                          <input 
                              type="text" 
                              placeholder="SEARCH PRODUCT..." 
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="w-full h-12 lg:h-auto text-sm lg:text-base"
                          />
                          
                          {searchQuery && (
                              <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border-2 border-slate-700 rounded-3xl shadow-2xl z-[100] max-h-96 overflow-auto p-2 flex flex-col gap-1">
                                  {products.filter(p => p.product_name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 10).map(p => (
                                      <button 
                                        key={p.product_id}
                                        onClick={() => handleProductSelect(p)}
                                        className="p-3 hover:bg-slate-700 rounded-xl flex items-center justify-between text-left transition-colors"
                                      >
                                          <div className="min-w-0 flex-1">
                                              <div className="text-sm font-black uppercase text-white truncate">{p.product_name}</div>
                                              <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{p.sku}</div>
                                          </div>
                                          <div className="text-right ml-4">
                                              <div className="text-sm font-black text-blue-400">₱{(p.price / 100).toFixed(2)}</div>
                                              <div className="text-[9px] font-bold text-slate-500">STK: {getAvailableStocks(p.product_id)}</div>
                                          </div>
                                      </button>
                                  ))}
                              </div>
                          )}
                      </S.SearchBox>
                  </S.HeaderContent>
              </S.POSHeader>

              <S.CategoryNav className="shrink-0 overflow-x-auto">
                  <S.CategoryList className="whitespace-nowrap pb-2">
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
                  {(!searchQuery && !selectedCategory && !isMobile) ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-40 grayscale">
                       <div className="h-32 w-32 bg-slate-800 rounded-full flex items-center justify-center mb-6 border-4 border-slate-700">
                          <Search size={48} className="text-slate-600" />
                       </div>
                       <h3 className="text-xl font-black uppercase tracking-widest text-slate-500">Awaiting Entry</h3>
                    </div>
                  ) : (
                    <ProductGrid 
                      products={products}
                      onAddToCart={handleProductSelect}
                      getAvailableStocks={getAvailableStocks}
                    />
                  )}
              </S.ProductArea>
            </S.MainArea>

            {/* Cart Area */}
            <S.CartArea className={cn(
               "transition-opacity duration-300",
               isMobile ? (activeTab === 'cart' ? "w-full opacity-100 flex flex-col" : "hidden pointer-events-none opacity-0") : "w-[30%] flex flex-col"
            )}>
                {!isMobile && (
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
                  </S.CartHeader>
                )}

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

                <S.CartFooter className="shrink-0 p-4 lg:p-6 bg-slate-900 border-t border-slate-800">
                    <div className="flex items-center justify-between px-2 mb-4">
                        <div className="flex items-center gap-2">
                            <Truck size={14} className="text-slate-500" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Method:</span>
                        </div>
                        <button 
                          onClick={() => setShowOrderTypeModal(true)}
                          className="text-[9px] font-black uppercase tracking-widest text-blue-400 hover:text-blue-300"
                        >
                          {pendingOrderType || "In-Store"}
                        </button>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex justify-between items-end bg-slate-800/80 p-5 rounded-3xl border border-slate-700/50">
                            <div className="flex flex-col">
                               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">Total</span>
                               <span className="text-3xl font-black tracking-tighter text-white">₱{((subtotal + tax) / 100).toFixed(2)}</span>
                            </div>
                        </div>
                        
                        <button 
                            onClick={handleCheckout}
                            className="w-full py-5 rounded-2xl bg-blue-600 text-white font-black text-base uppercase tracking-[0.2em] shadow-xl transition-all hover:bg-blue-500 active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            Process Order
                            {!isMobile && <span className="text-[9px] opacity-40 font-black tracking-widest border border-white/20 px-2 py-0.5 rounded">F9</span>}
                        </button>
                    </div>
                </S.CartFooter>
            </S.CartArea>
        </div>

        {/* Confirmation Modal */}
        <Dialog open={!!confirmProduct} onOpenChange={() => setConfirmProduct(null)}>
            <DialogContent className="sm:max-w-md bg-slate-900 border-slate-800 text-white p-6 rounded-[2.5rem]">
                <DialogHeader>
                    <DialogTitle className="text-lg font-black uppercase tracking-tight">Add to Order</DialogTitle>
                    <DialogDescription className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                        {confirmProduct?.product_name}
                    </DialogDescription>
                </DialogHeader>
                <div className="py-6">
                    <div className="w-full p-6 bg-slate-800 rounded-3xl border border-slate-700 flex flex-col items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Quantity</span>
                        <div className="flex items-center gap-8">
                            <button onClick={() => setConfirmQuantity(Math.max(1, confirmQuantity - 1))} className="h-12 w-12 rounded-2xl bg-slate-700 text-white text-xl font-black hover:bg-slate-600">-</button>
                            <span className="text-4xl font-black tabular-nums">{confirmQuantity}</span>
                            <button onClick={() => setConfirmQuantity(confirmQuantity + 1)} className="h-12 w-12 rounded-2xl bg-slate-700 text-white text-xl font-black hover:bg-slate-600">+</button>
                        </div>
                    </div>
                </div>
                <DialogFooter className="flex gap-2">
                    <button 
                        onClick={() => setConfirmProduct(null)}
                        className="flex-1 py-4 bg-slate-800 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-700"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={finalizeAdd}
                        className="flex-1 py-4 bg-blue-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-blue-500 flex items-center justify-center gap-2"
                    >
                        Confirm
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

        {/* Modals */}
        {showOrderTypeModal && (
          <OrderTypeModal onSelect={handleSelectOrderType} onClose={() => setShowOrderTypeModal(false)} />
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
            recentReceipts={recentHistory}
            onClose={() => setShowVoidModal(false)}
            taxPercentage={taxPercentage}
          />
        )}
      </S.POSLayout>
    </DeviceGuard>
  );
}
