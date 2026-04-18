// VERSION: 2.0.1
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

export default function POSTerminalV2() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'catalog' | 'cart'>('catalog');
  const [isMobile, setIsMobile] = useState(false);

  // States required for modal prop binding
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

  // Handlers for VoidReceiptModal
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
        {/* Responsive Logic */}
        {isMobile && (
          <div className="flex p-3 bg-slate-900 border-b border-slate-800 shrink-0 gap-2">
             <button 
               onClick={() => setActiveTab('catalog')}
               className={cn(
                 "flex-1 py-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all",
                 activeTab === 'catalog' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" : "text-slate-500 bg-slate-800/50"
               )}
             >
               <List size={14} /> Catalog
             </button>
             <button 
               onClick={() => setActiveTab('cart')}
               className={cn(
                 "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2",
                 activeTab === 'cart' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" : "text-slate-500 bg-slate-800/50"
               )}
             >
               <ShoppingCart size={14} /> Checkout
               {cartItemCount > 0 && <span className="bg-red-500 text-white px-2 py-0.5 rounded-lg text-[9px]">{cartItemCount}</span>}
             </button>
          </div>
        )}

        <div className="flex-1 flex overflow-hidden">
            <S.MainArea className={cn("flex flex-col min-h-0", isMobile && activeTab !== 'catalog' && "hidden")}>
                <S.POSHeader className="shrink-0 p-6 lg:p-10 bg-slate-900/50 border-b border-slate-800/50">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/20 shadow-inner">
                                <Keyboard size={24} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400/60">Registered Node-01</span>
                                <span className="text-sm font-black text-white uppercase tracking-tighter">{user?.staff_type} Terminal Active</span>
                            </div>
                        </div>
                        <button onClick={() => setShowVoidModal(true)} className="p-3 bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all hover:bg-slate-700">
                            <RotateCcw size={20} />
                        </button>
                    </div>
                    <S.SearchBox className="relative">
                        <Search size={22} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input 
                            type="text" 
                            placeholder="INPUT OR SCAN SKU..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-16 pl-16 pr-8 bg-slate-950 border-2 border-slate-800/80 rounded-[2rem] text-sm font-black text-white uppercase tracking-widest focus:border-blue-500 transition-all outline-none"
                        />
                    </S.SearchBox>
                </S.POSHeader>
                <S.CategoryNav className="px-6 lg:px-10 py-4 overflow-x-auto whitespace-nowrap hide-scrollbar">
                    <div className="flex gap-2">
                        {["All Items", ...categories].map((category) => (
                            <button 
                                key={category} 
                                onClick={() => setSelectedCategory(category === "All Items" ? "all" : category.toLowerCase())}
                                className={cn(
                                    "px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                                    (selectedCategory === category.toLowerCase() || (category === "All Items" && selectedCategory === "all")) 
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" 
                                    : "text-slate-500 bg-slate-900/30 hover:bg-slate-800/50"
                                )}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </S.CategoryNav>
                <S.ProductArea className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar pt-0">
                    <ProductGrid products={products} onAddToCart={handleProductSelect} getAvailableStocks={getAvailableStocks} />
                </S.ProductArea>
            </S.MainArea>

            <S.CartArea className={cn(
               "transition-all duration-300 bg-slate-900/20",
               isMobile ? (activeTab === 'cart' ? "w-full" : "hidden") : "w-[30%] border-l border-slate-800"
            )}>
                <div className="flex-1 overflow-hidden h-full">
                    <CartSidebar 
                      cart={cart} subtotal={subtotal} tax={tax} taxPercentage={taxPercentage}
                      onUpdateQuantity={onUpdateQuantity} onRemoveItem={onRemoveItem}
                      onClearCart={onClearCart} onCheckout={handleCheckout}
                    />
                </div>
                <S.CartFooter className="p-6 bg-slate-950/80 backdrop-blur-2xl border-t border-slate-800">
                    <div className="flex items-center justify-between mb-5 px-1">
                        <div className="flex items-center gap-2">
                            <Truck size={14} className="text-slate-500" />
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500/80">Logistics Workflow</span>
                        </div>
                        <button onClick={() => setShowOrderTypeModal(true)} className="text-[10px] font-black text-blue-500 uppercase tracking-widest hover:text-blue-400 transition-colors">
                            {pendingOrderType || "In-Store Fulfillment"}
                        </button>
                    </div>
                    <button 
                        onClick={handleCheckout} 
                        className="w-full py-5 rounded-2xl bg-blue-600 text-white font-black text-sm uppercase tracking-[0.2em] shadow-xl hover:bg-blue-500 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                        Execute Order
                        {!isMobile && <span className="text-[10px] opacity-40 px-2 py-0.5 border border-white/20 rounded-lg">F9</span>}
                    </button>
                </S.CartFooter>
            </S.CartArea>
        </div>

        {/* Specialized Modals */}
        <Dialog open={!!confirmProduct} onOpenChange={() => setConfirmProduct(null)}>
            <DialogContent className="sm:max-w-md bg-slate-950 border-slate-800 text-white rounded-[3rem] p-0 overflow-hidden">
                <div className="p-8">
                    <DialogHeader className="mb-8">
                        <DialogTitle className="text-2xl font-black uppercase tracking-tight">Add to Order</DialogTitle>
                        <DialogDescription className="text-xs font-bold text-slate-500 uppercase tracking-widest">{confirmProduct?.product_name}</DialogDescription>
                    </DialogHeader>
                    <div className="w-full p-10 bg-slate-900 rounded-[2.5rem] border border-slate-800 flex flex-col items-center">
                        <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-8">Quantity Control</span>
                        <div className="flex items-center gap-10">
                            <button onClick={() => setConfirmQuantity(Math.max(1, confirmQuantity - 1))} className="h-16 w-16 rounded-2xl bg-slate-800 text-white text-3xl font-black hover:bg-slate-700 transition-colors">-</button>
                            <span className="text-6xl font-black tabular-nums">{confirmQuantity}</span>
                            <button onClick={() => setConfirmQuantity(confirmQuantity + 1)} className="h-16 w-16 rounded-2xl bg-slate-800 text-white text-3xl font-black hover:bg-slate-700 transition-colors">+</button>
                        </div>
                    </div>
                </div>
                <div className="p-8 pt-0 flex gap-4">
                    <button onClick={() => setConfirmProduct(null)} className="flex-1 py-5 bg-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors">Abort</button>
                    <button onClick={finalizeAdd} className="flex-1 py-5 bg-blue-600 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20">Confirm</button>
                </div>
            </DialogContent>
        </Dialog>

        {showOrderTypeModal && (
          <OrderTypeModal onSelect={handleSelectOrderType} onClose={() => setShowOrderTypeModal(false)} />
        )}
        {showPaymentModal && (
          <PaymentModal 
            orderType={pendingOrderType || "instore"} total={subtotal + tax} amountReceived={amountReceived}
            change={Math.max(0, Math.round(Number(amountReceived || "0") * 100) - (subtotal + tax))} error={paymentError}
            onAmountChange={setAmountReceived} onConfirm={() => handleFinalizeOrder(user?.staff_id || "")} onClose={() => setShowPaymentModal(false)}
          />
        )}
        {showDeliveryForm && (
          <DeliveryFormModal 
            form={deliveryForm} selectedDateTime={deliveryDateTime} onFormChange={setDeliveryForm} onDateTimeChange={setDeliveryDateTime}
            onSubmit={(e) => { e.preventDefault(); setShowDeliveryForm(false); setShowPaymentModal(true); }} onClose={() => setShowDeliveryForm(false)}
          />
        )}
        {showVoidModal && (
          <VoidReceiptModal 
            searchId={receiptSearchId} onSearchChange={setReceiptSearchId} onSearch={handleReceiptSearch}
            error={receiptError} recentReceipts={recentHistory} editData={editReceiptData} onSetEditData={setEditReceiptData}
            showInsertSearch={showInsertSearch} onToggleInsertSearch={() => setShowInsertSearch(!showInsertSearch)}
            insertQuery={insertQuery} onInsertQueryChange={setInsertQuery} filteredInsertItems={filteredInsertItems}
            onInsertItem={handleInsertItem} onVoid={() => setShowVoidModal(false)} onClose={() => setShowVoidModal(false)}
            taxPercentage={taxPercentage}
          />
        )}
      </S.POSLayout>
    </DeviceGuard>
  );
}
