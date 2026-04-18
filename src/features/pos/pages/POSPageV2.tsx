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
               {cartItemCount > 0 && <span className="bg-red-500 text-white px-2 py-0.5 rounded-lg text-[9px]">{cartItemCount}</span>}
             </button>
          </div>
        )}

        <div className="flex-1 flex overflow-hidden">
            <S.MainArea className={cn("flex flex-col min-h-0", isMobile && activeTab !== 'catalog' && "hidden")}>
                <S.POSHeader className="shrink-0 p-6 lg:p-10">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center shadow-inner">
                                <Keyboard size={24} />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-400/80">Terminal Station 01</span>
                                <span className="text-sm font-black text-slate-100 uppercase tracking-tighter">{user?.staff_type} Session</span>
                            </div>
                        </div>
                        <button onClick={() => setShowVoidModal(true)} className="p-3 bg-slate-800 h-12 rounded-xl text-slate-400 hover:text-white transition-colors">
                            <RotateCcw size={20} />
                        </button>
                    </div>
                    <S.SearchBox className="relative">
                        <Search size={22} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input 
                            type="text" 
                            placeholder="SCAN OR SEARCH..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-16 pl-16 pr-8 bg-slate-900 border-2 border-slate-800 rounded-[2rem] text-sm font-black text-white uppercase tracking-widest focus:border-blue-500 transition-all outline-none"
                        />
                    </S.SearchBox>
                </S.POSHeader>
                <S.CategoryNav className="px-6 lg:px-10 pb-4">
                    {isMobile ? (
                        <div className="relative px-2">
                            <select 
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full h-12 bg-slate-900 border-2 border-slate-800 rounded-xl text-[10px] font-black uppercase text-slate-100 px-4 outline-none focus:border-blue-500 appearance-none"
                            >
                                <option value="all">All Items</option>
                                {categories.map(cat => (
                                    <option key={cat} value={cat.toLowerCase()}>{cat}</option>
                                ))}
                            </select>
                            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                <List size={14} />
                            </div>
                        </div>
                    ) : (
                        <div className="flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide pb-2">
                            {["All Items", ...categories].map((cat) => (
                                <button 
                                    key={cat} 
                                    onClick={() => setSelectedCategory(cat === "All Items" ? "all" : cat.toLowerCase())}
                                    className={cn(
                                        "px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                                        (selectedCategory === cat.toLowerCase() || (cat === "All Items" && selectedCategory === "all")) 
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" 
                                        : "text-slate-500 bg-slate-900/50 hover:bg-slate-800"
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    )}
                </S.CategoryNav>
                <S.ProductArea className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar pt-0">
                    <ProductGrid products={products} onAddToCart={handleProductSelect} getAvailableStocks={getAvailableStocks} />
                </S.ProductArea>
            </S.MainArea>

            <S.CartArea className={cn(
               "transition-all duration-300",
               isMobile ? (activeTab === 'cart' ? "w-full" : "hidden") : "w-[30%] border-l border-slate-800"
            )}>
                <div className="flex-1 overflow-hidden h-full">
                    <CartSidebar 
                      cart={cart} subtotal={subtotal} tax={tax} taxPercentage={taxPercentage}
                      onUpdateQuantity={onUpdateQuantity} onRemoveItem={onRemoveItem}
                      onClearCart={onClearCart} onCheckout={handleCheckout}
                    />
                </div>
                <S.CartFooter className="p-6 bg-slate-900/80 backdrop-blur-xl border-t border-slate-800">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <div className="flex items-center gap-2">
                            <Truck size={14} className="text-slate-500" />
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Logistics Context</span>
                        </div>
                        <button onClick={() => setShowOrderTypeModal(true)} className="text-[10px] font-black text-blue-500 uppercase tracking-widest">
                            {pendingOrderType || "Standard Pick-up"}
                        </button>
                    </div>
                    <button 
                        onClick={handleCheckout} 
                        className="w-full py-5 rounded-2xl bg-blue-600 text-white font-black text-sm uppercase tracking-[0.2em] shadow-2xl hover:bg-blue-500 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                        Commit Transaction
                        {!isMobile && <span className="text-[10px] opacity-40 px-2 py-0.5 border border-white/20 rounded">F9</span>}
                    </button>
                </S.CartFooter>
            </S.CartArea>
        </div>

        <Dialog open={!!confirmProduct} onOpenChange={() => setConfirmProduct(null)}>
            <DialogContent className="sm:max-w-md bg-slate-900 border-slate-800 text-white rounded-[2.5rem]">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="text-xl font-black uppercase tracking-tighter">Add to Order</DialogTitle>
                    <DialogDescription className="text-xs font-bold text-slate-500 uppercase">{confirmProduct?.product_name}</DialogDescription>
                </DialogHeader>
                <div className="p-8">
                    <div className="w-full p-8 bg-slate-800 rounded-3xl flex flex-col items-center border border-slate-700">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6">Adjustment Units</span>
                        <div className="flex items-center gap-10">
                            <button onClick={() => setConfirmQuantity(Math.max(1, confirmQuantity - 1))} className="h-14 w-14 rounded-2xl bg-slate-700 text-white text-2xl font-black">-</button>
                            <span className="text-5xl font-black tabular-nums">{confirmQuantity}</span>
                            <button onClick={() => setConfirmQuantity(confirmQuantity + 1)} className="h-14 w-14 rounded-2xl bg-slate-700 text-white text-2xl font-black">+</button>
                        </div>
                    </div>
                </div>
                <DialogFooter className="p-6 pt-0 flex gap-3">
                    <button onClick={() => setConfirmProduct(null)} className="flex-1 py-4 bg-slate-800 rounded-2xl text-[10px] font-black uppercase">Roll Back</button>
                    <button onClick={finalizeAdd} className="flex-1 py-4 bg-blue-600 rounded-2xl text-[10px] font-black uppercase">Commit Add</button>
                </DialogFooter>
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
