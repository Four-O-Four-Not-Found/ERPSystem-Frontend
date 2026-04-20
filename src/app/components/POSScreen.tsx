import { useMemo, useState, type FormEvent, type UIEvent } from "react";
import { AlertCircle, Calendar, MapPin, Minus, Package, Plus, Printer, Search, ShoppingCart, Store, Trash2, Truck, X } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import DeliveryMapSelector from "./DeliveryMapSelector";
import { LoadingIndicator } from "./LoadingScreen";
import { getProductStatus, type OrdersDelivery, type OrdersDeliveryInformation, type OrdersDeliveryItem, type OrdersInstore, type OrdersInstoreItem, type Product, useOrdersDeliveryData, useOrdersDeliveryInformationsData, useOrdersDeliveryItemsData, useOrdersInstoreData, useOrdersInstoreItemsData, useProductsData, useTaxConfigurationData } from "../data/erpStore";
import { useAuth } from "../auth";
import { toast } from "sonner";
import { companyLogoUrl } from "../../lib/companyBranding";

type CartRow = { product_id: number; sku: string; product_name: string; price: number; quantity: number };

const DELIVERY_FEE_PER_KM = 1500;

const POSScreen = () => {
  const { user } = useAuth();
  const [products, setProducts] = useProductsData();
  const [ordersInstore, setOrdersInstore] = useOrdersInstoreData();
  const [ordersInstoreItems, setOrdersInstoreItems] = useOrdersInstoreItemsData();
  const [ordersDelivery, setOrdersDelivery] = useOrdersDeliveryData();
  const [ordersDeliveryInformations, setOrdersDeliveryInformations] = useOrdersDeliveryInformationsData();
  const [ordersDeliveryItems, setOrdersDeliveryItems] = useOrdersDeliveryItemsData();
  const [taxConfiguration] = useTaxConfigurationData();
  const [cart, setCart] = useState<CartRow[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showOrderTypeModal, setShowOrderTypeModal] = useState(false);
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showVoidConfirm, setShowVoidConfirm] = useState(false);
  const [showVoidReceiptModal, setShowVoidReceiptModal] = useState(false);
  const [voidReceiptSearchId, setVoidReceiptSearchId] = useState("");
  const [printVoidReceipt, setPrintVoidReceipt] = useState(false);
  const [voidReceiptEdit, setVoidReceiptEdit] = useState<{
    id: string;
    type: "instore" | "delivery";
    cashier_id: string;
    recipient: string;
    is_void: boolean;
    items: Array<{ product_id: number; sku: string; product_name: string; price: number; quantity: number }>;
    delivery_fee: number;
    original_total: number;
  } | null>(null);
  const [voidReceiptError, setVoidReceiptError] = useState("");
  const [showInsertItemSearch, setShowInsertItemSearch] = useState(false);
  const [insertItemQuery, setInsertItemQuery] = useState("");
  const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(null);
  const [pendingPaymentType, setPendingPaymentType] = useState<"instore" | "delivery" | null>(null);
  const [amountReceived, setAmountReceived] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [latestOrderType, setLatestOrderType] = useState<"instore" | "delivery" | null>(null);
  const [latestOrderId, setLatestOrderId] = useState("");
  const [showMoreHint, setShowMoreHint] = useState(true);
  const [deliveryForm, setDeliveryForm] = useState({ recipient: "", phone: "", location: "", distance: "", delivery_fee: 0, driver: "", preferred_time: "" });

  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((item) => item.category))).sort((a, b) => a.localeCompare(b))], [products]);
  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category.toLowerCase() === selectedCategory;
    const matchesSearch = product.product_name.toLowerCase().includes(searchQuery.toLowerCase()) || product.sku.toLowerCase().includes(searchQuery.toLowerCase()) || String(product.product_id).includes(searchQuery);
    return matchesCategory && matchesSearch;
  }), [products, searchQuery, selectedCategory]);
  const filteredInsertItems = useMemo(() => {
    const query = insertItemQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }

    return products
      .filter((product) =>
        product.product_name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        String(product.product_id).includes(query),
      )
      .slice(0, 8);
  }, [insertItemQuery, products]);

  const taxRate = taxConfiguration.percentage / 100;
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * taxRate);
  const total = subtotal + tax + (showDeliveryForm ? deliveryForm.delivery_fee : 0);
  const paymentTotal = pendingPaymentType === "delivery" ? subtotal + tax + deliveryForm.delivery_fee : subtotal + tax;
  const receivedAmountValue = Math.round(Number(amountReceived || "0") * 100);
  const changeAmount = Math.max(0, receivedAmountValue - paymentTotal);
  const voidReceiptSubtotal = voidReceiptEdit?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0;
  const voidReceiptTax = Math.round(voidReceiptSubtotal * taxRate);
  const voidReceiptNewTotal = voidReceiptSubtotal + voidReceiptTax + (voidReceiptEdit?.delivery_fee ?? 0);
  const voidReceiptHasChanges = voidReceiptEdit ? voidReceiptEdit.original_total !== voidReceiptNewTotal : false;

  const getAvailableStocks = (productId: number) => {
    const product = products.find((item) => item.product_id === productId);
    const inCart = cart.find((item) => item.product_id === productId)?.quantity ?? 0;
    return (product?.stocks ?? 0) - inCart;
  };

  const addToCart = (product: Product) => {
    if (getAvailableStocks(product.product_id) <= 0) return;
    setCart((current) => {
      const existing = current.find((item) => item.product_id === product.product_id);
      return existing ? current.map((item) => item.product_id === product.product_id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { product_id: product.product_id, sku: product.sku, product_name: product.product_name, price: product.price, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart((current) => current.map((item) => item.product_id !== productId ? item : { ...item, quantity: Math.min(products.find((entry) => entry.product_id === productId)?.stocks ?? 0, Math.max(0, item.quantity + delta)) }).filter((item) => item.quantity > 0));
  };

  const saveProductStockDeductions = () => {
    setProducts((current) => current.map((product) => {
      const sold = cart.find((item) => item.product_id === product.product_id);
      if (!sold) return product;
      const nextStocks = Math.max(0, product.stocks - sold.quantity);
      return { ...product, stocks: nextStocks, status: getProductStatus(nextStocks, product.stock_maximum) };
    }));
  };

  const resetPaymentModal = () => {
    setShowPaymentModal(false);
    setPendingPaymentType(null);
    setAmountReceived("");
    setPaymentError("");
  };

  const showReceiptWithLoading = () => {
    setIsProcessingPayment(true);
    window.setTimeout(() => {
      setIsProcessingPayment(false);
      setShowReceipt(true);
    }, 1600);
  };

  const finalizeInstoreOrder = () => {
    const orderId = `INS-${Date.now().toString().slice(-6)}`;
    const order: OrdersInstore = { order_instore_id: orderId, date_time: new Date().toISOString(), cashier_id: user?.staff_id ?? "", total, is_void: false };
    const nextItemId = Math.max(0, ...ordersInstoreItems.map((item) => item.item_id)) + 1;
    const items: OrdersInstoreItem[] = cart.flatMap((item, index) => Array.from({ length: item.quantity }, (_, innerIndex) => ({ item_id: nextItemId + index * 100 + innerIndex, order_id: orderId, product_id: item.product_id })));
    setOrdersInstore((current) => [order, ...current]);
    setOrdersInstoreItems((current) => [...items, ...current]);
    saveProductStockDeductions();
    setLatestOrderType("instore");
    setLatestOrderId(orderId);
    setShowOrderTypeModal(false);
    setCart([]);
    resetPaymentModal();
    toast.success(`In-store order created: ${orderId}`);
    showReceiptWithLoading();
  };

  const finalizeDeliveryOrder = () => {
    const orderId = `DEL-${Date.now().toString().slice(-6)}`;
    const order: OrdersDelivery = { order_delivery_id: orderId, date_time: new Date().toISOString(), cashier_id: user?.staff_id ?? "", total: subtotal + tax + deliveryForm.delivery_fee, is_void: false };
    const information: OrdersDeliveryInformation = { orders_delivery_information_id: Math.max(0, ...ordersDeliveryInformations.map((item) => item.orders_delivery_information_id)) + 1, order_delivery_id: orderId, recipient: deliveryForm.recipient, phone: Number(deliveryForm.phone), location: deliveryForm.location, distance: deliveryForm.distance, delivery_fee: deliveryForm.delivery_fee, driver: deliveryForm.driver, preferred_time: selectedDateTime?.toISOString() ?? "" };
    const nextItemId = Math.max(0, ...ordersDeliveryItems.map((item) => item.item_id)) + 1;
    const items: OrdersDeliveryItem[] = cart.flatMap((item, index) => Array.from({ length: item.quantity }, (_, innerIndex) => ({ item_id: nextItemId + index * 100 + innerIndex, order_id: orderId, product_id: item.product_id })));
    setOrdersDelivery((current) => [order, ...current]);
    setOrdersDeliveryInformations((current) => [information, ...current]);
    setOrdersDeliveryItems((current) => [...items, ...current]);
    saveProductStockDeductions();
    setLatestOrderType("delivery");
    setLatestOrderId(orderId);
    setCart([]);
    setDeliveryForm({ recipient: "", phone: "", location: "", distance: "", delivery_fee: 0, driver: "", preferred_time: "" });
    setSelectedDateTime(null);
    resetPaymentModal();
    toast.success(`Delivery order created: ${orderId}`);
    showReceiptWithLoading();
  };

  const handleDeliverySubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedDateTime) {
      window.alert("Please select preferred_time.");
      return;
    }
    setShowDeliveryForm(false);
    setPendingPaymentType("delivery");
    setAmountReceived("");
    setPaymentError("");
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = () => {
    const received = Math.round(Number(amountReceived) * 100);
    if (!Number.isFinite(received) || received <= 0) {
      setPaymentError("Enter a valid amount received.");
      return;
    }
    if (received < paymentTotal) {
      setPaymentError("Amount received is not enough to cover the total order.");
      return;
    }

    if (pendingPaymentType === "instore") {
      finalizeInstoreOrder();
      return;
    }

    if (pendingPaymentType === "delivery") {
      finalizeDeliveryOrder();
    }
  };

  const latestInstore = ordersInstore.find((order) => order.order_instore_id === latestOrderId);
  const latestDelivery = ordersDelivery.find((order) => order.order_delivery_id === latestOrderId);
  const latestDeliveryInfo = ordersDeliveryInformations.find((item) => item.order_delivery_id === latestOrderId);

  const latestReceiptItems = useMemo(() => {
    if (!latestOrderId) return [];

    const itemsSource = latestOrderType === "delivery" ? ordersDeliveryItems : ordersInstoreItems;
    return Object.values(
      itemsSource
        .filter((item) => item.order_id === latestOrderId)
        .reduce<Record<number, { product_id: number; sku: string; product_name: string; unitPrice: number; quantity: number }>>((acc, item) => {
          const product = products.find((productRow) => productRow.product_id === item.product_id);
          const unitPrice = product?.price ?? 0;
          if (!acc[item.product_id]) {
            acc[item.product_id] = {
              product_id: item.product_id,
              sku: product?.sku ?? "",
              product_name: product?.product_name ?? "Unknown product",
              unitPrice,
              quantity: 0,
            };
          }
          acc[item.product_id].quantity += 1;
          return acc;
        }, {})
    );
  }, [latestOrderId, latestOrderType, ordersDeliveryItems, ordersInstoreItems, products]);

  const receiptSubtotal = latestReceiptItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const receiptDeliveryFee = latestDeliveryInfo?.delivery_fee ?? 0;
  const receiptTax = Math.round(receiptSubtotal * taxRate);
  const receiptGrandTotal = receiptSubtotal + receiptTax + receiptDeliveryFee;

  const recentReceipts = useMemo(() => {
    return [
      ...ordersInstore.map((order) => ({ id: order.order_instore_id, type: "instore" as const, date: order.date_time, cashier_id: order.cashier_id, is_void: order.is_void })),
      ...ordersDelivery.map((order) => ({ id: order.order_delivery_id, type: "delivery" as const, date: order.date_time, cashier_id: order.cashier_id, is_void: order.is_void })),
    ]
      .filter((receipt) => !receipt.is_void)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8);
  }, [ordersDelivery, ordersInstore]);

  const filteredVoidReceipts = useMemo(() => {
    const searchValue = voidReceiptSearchId.trim().toLowerCase();
    if (!searchValue) return recentReceipts;
    return recentReceipts.filter((receipt) => receipt.id.toLowerCase().includes(searchValue));
  }, [recentReceipts, voidReceiptSearchId]);

  const handleVoidReceipt = () => {
    if (latestOrderType === "instore" && latestInstore) {
      // Mark original as void
      setOrdersInstore((current) => current.map((item) => item.order_instore_id === latestInstore.order_instore_id ? { ...item, is_void: true } : item));
      
      // Create new void receipt entry
      const voidReceiptId = `VOID-${latestInstore.order_instore_id}`;
      const voidOrder: OrdersInstore = {
        order_instore_id: voidReceiptId,
        date_time: new Date().toISOString(),
        cashier_id: user?.staff_id ?? "",
        total: 0,
        is_void: true,
      };
      setOrdersInstore((current) => [voidOrder, ...current]);
      setLatestOrderId(voidReceiptId);
    }
    if (latestOrderType === "delivery" && latestDelivery) {
      // Mark original as void
      setOrdersDelivery((current) => current.map((item) => item.order_delivery_id === latestDelivery.order_delivery_id ? { ...item, is_void: true } : item));
      
      // Create new void receipt entry
      const voidReceiptId = `VOID-${latestDelivery.order_delivery_id}`;
      const voidOrder: OrdersDelivery = {
        order_delivery_id: voidReceiptId,
        date_time: new Date().toISOString(),
        cashier_id: user?.staff_id ?? "",
        total: 0,
        is_void: true,
      };
      setOrdersDelivery((current) => [voidOrder, ...current]);
      setLatestOrderId(voidReceiptId);
    }
    setShowVoidConfirm(false);
    setPrintVoidReceipt(true);
    setTimeout(() => window.print(), 300);
  };

  const searchReceipt = (searchId: string) => {
    const trimmedId = searchId.trim();
    if (!trimmedId) {
      setVoidReceiptError("Enter a receipt number first.");
      return;
    }

    const instore = ordersInstore.find((order) => order.order_instore_id === trimmedId);
    if (instore) {
      if (instore.is_void) {
        setVoidReceiptEdit(null);
        setVoidReceiptError("This receipt was already voided and is no longer valid. Only active receipts can be voided.");
        return;
      }
      const items = ordersInstoreItems.filter((item) => item.order_id === trimmedId).reduce<Record<number, { product_id: number; sku: string; product_name: string; price: number; quantity: number }>>((acc, item) => {
        const product = products.find((productRow) => productRow.product_id === item.product_id);
        const price = product?.price ?? 0;
        if (!acc[item.product_id]) {
          acc[item.product_id] = { product_id: item.product_id, sku: product?.sku ?? "", product_name: product?.product_name ?? "Unknown product", price, quantity: 0 };
        }
        acc[item.product_id].quantity += 1;
        return acc;
      }, {});
      setVoidReceiptEdit({ id: trimmedId, type: "instore", cashier_id: instore.cashier_id, recipient: "", is_void: instore.is_void, items: Object.values(items), delivery_fee: 0, original_total: instore.total });
      setVoidReceiptError("");
      return;
    }

    const delivery = ordersDelivery.find((order) => order.order_delivery_id === trimmedId);
    if (delivery) {
      if (delivery.is_void) {
        setVoidReceiptEdit(null);
        setVoidReceiptError("This receipt was already voided and is no longer valid. Only active receipts can be voided.");
        return;
      }
      const deliveryInfo = ordersDeliveryInformations.find((info) => info.order_delivery_id === trimmedId);
      const items = ordersDeliveryItems.filter((item) => item.order_id === trimmedId).reduce<Record<number, { product_id: number; sku: string; product_name: string; price: number; quantity: number }>>((acc, item) => {
        const product = products.find((productRow) => productRow.product_id === item.product_id);
        const price = product?.price ?? 0;
        if (!acc[item.product_id]) {
          acc[item.product_id] = { product_id: item.product_id, sku: product?.sku ?? "", product_name: product?.product_name ?? "Unknown product", price, quantity: 0 };
        }
        acc[item.product_id].quantity += 1;
        return acc;
      }, {});
      setVoidReceiptEdit({ id: trimmedId, type: "delivery", cashier_id: delivery.cashier_id, recipient: deliveryInfo?.recipient ?? "", is_void: delivery.is_void, items: Object.values(items), delivery_fee: deliveryInfo?.delivery_fee ?? 0, original_total: delivery.total });
      setVoidReceiptError("");
      return;
    }

    setVoidReceiptError("Receipt not found.");
  };

  const handleProductsScroll = (event: UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    setShowMoreHint(scrollTop + clientHeight < scrollHeight - 8);
  };

  const handleInsertItemToReceipt = (product: Product) => {
    setVoidReceiptEdit((current) => {
      if (!current) {
        return current;
      }

      const existingItem = current.items.find((item) => item.product_id === product.product_id);
      return {
        ...current,
        items: existingItem
          ? current.items.map((item) =>
              item.product_id === product.product_id
                ? { ...item, quantity: item.quantity + 1 }
                : item,
            )
          : [
              ...current.items,
              {
                product_id: product.product_id,
                sku: product.sku,
                product_name: product.product_name,
                price: product.price,
                quantity: 1,
              },
            ],
      };
    });
  };

  return (
    <div className="grid h-full bg-gray-50 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
      <div className="min-w-0 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-gray-200 p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} /><input type="text" placeholder="Search products..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" /></div><button onClick={() => { setShowVoidReceiptModal(true); setVoidReceiptSearchId(""); setVoidReceiptEdit(null); setVoidReceiptError(""); setShowInsertItemSearch(false); setInsertItemQuery(""); }} className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50">Void Receipt</button></div></div>
        <div className="bg-white border-b border-gray-200 px-4 py-3"><div className="flex gap-2 overflow-x-auto">{categories.map((category) => <button key={category} onClick={() => setSelectedCategory(category.toLowerCase())} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === category.toLowerCase() ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>{category}</button>)}</div></div>
        <div className="relative min-h-0 flex-1"><div className="h-full overflow-y-auto p-4 pb-20 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" onScroll={handleProductsScroll}>{filteredProducts.length === 0 ? <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-gray-500">No matching products found.</div> : <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{filteredProducts.map((product) => <button key={product.product_id} onClick={() => addToCart(product)} disabled={product.stocks <= 0} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all text-left disabled:cursor-not-allowed disabled:opacity-60"><div className="mb-3 flex items-start justify-between gap-2"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Package size={22} /></div><span className="rounded-full px-2 py-1 text-[11px] font-medium bg-slate-50 text-slate-700">{product.stocks} stocks</span></div><div className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{product.product_name}</div><div className="text-xs text-gray-500 mb-2">{product.category}</div><div className="flex items-center justify-between"><div className="text-lg font-semibold text-gray-900">{(product.price / 100).toFixed(2)}</div></div></button>)}</div>}</div>{showMoreHint && filteredProducts.length > 0 && <><div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-[linear-gradient(180deg,rgba(249,250,251,0)_0%,rgba(249,250,251,0.9)_55%,rgba(249,250,251,1)_100%)]" /><div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center"><span className="rounded-full border border-slate-200 bg-white/80 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-slate-500 backdrop-blur">See more products</span></div></>}</div>
      </div>

      <div className="relative hidden h-full overflow-hidden border-l border-gray-200 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.08)] lg:flex lg:flex-col">
        <div className="sticky top-0 p-4 border-b border-gray-200 bg-white z-10"><div className="flex items-center gap-2"><ShoppingCart size={20} className="text-gray-700" /><h2 className="font-semibold text-gray-900">Current Order</h2><span className="ml-auto text-sm text-gray-500">({cart.reduce((sum, item) => sum + item.quantity, 0)} items)</span></div></div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-5 space-y-3">{cart.length === 0 ? <div className="text-center text-gray-500 mt-12"><ShoppingCart size={48} className="mx-auto mb-3 text-gray-300" /><p>Cart is empty</p><p className="text-sm mt-1">Add products to begin</p></div> : cart.map((item) => <div key={item.product_id} className="bg-gray-50 rounded-lg p-3"><div className="flex items-start justify-between mb-2"><div className="flex-1"><div className="text-sm font-medium text-gray-900">{item.product_name}</div><div className="text-xs text-gray-500">product_id {item.product_id} • {item.sku}</div></div><button onClick={() => setCart((current) => current.filter((entry) => entry.product_id !== item.product_id))} className="text-gray-400 hover:text-red-600 p-1"><Trash2 size={16} /></button></div><div className="flex items-center justify-between"><div className="flex items-center gap-2"><button onClick={() => updateQuantity(item.product_id, -1)} className="w-7 h-7 rounded bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50"><Minus size={14} /></button><span className="w-8 text-center text-sm font-medium">{item.quantity}</span><button onClick={() => updateQuantity(item.product_id, 1)} className="w-7 h-7 rounded bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50"><Plus size={14} /></button></div><div className="text-sm font-semibold text-gray-900">{((item.price * item.quantity) / 100).toFixed(2)}</div></div></div>)}</div>
        <div className="border-t border-gray-200 p-4 space-y-3"><div className="space-y-2"><div className="flex justify-between text-sm"><span className="text-gray-600">Subtotal</span><span className="text-gray-900">{(subtotal / 100).toFixed(2)}</span></div><div className="flex justify-between text-sm"><span className="text-gray-600">Tax ({taxConfiguration.percentage}%)</span><span className="text-gray-900">{(tax / 100).toFixed(2)}</span></div>{showDeliveryForm && <div className="flex justify-between text-sm"><span className="text-gray-600">delivery_fee</span><span className="text-gray-900">{(deliveryForm.delivery_fee / 100).toFixed(2)}</span></div>}<div className="pt-2 border-t border-gray-200 flex justify-between"><span className="font-semibold text-gray-900">Total</span><span className="text-xl font-semibold text-gray-900">{(total / 100).toFixed(2)}</span></div></div><button disabled={cart.length === 0} onClick={() => setShowOrderTypeModal(true)} className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">Complete Payment</button><button disabled={cart.length === 0} onClick={() => setCart([])} className="w-full bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors">Clear Cart</button></div>
      </div>

      {showOrderTypeModal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-[3px]"><div className="w-full max-w-md mx-4 rounded-[1.75rem] border border-white/70 bg-white/92 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.12)]"><div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-900">orders_instore or orders_delivery</h3><button onClick={() => setShowOrderTypeModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button></div><div className="grid grid-cols-2 gap-4"><button onClick={() => { setShowOrderTypeModal(false); setPendingPaymentType("instore"); setAmountReceived(""); setPaymentError(""); setShowPaymentModal(true); }} className="flex flex-col items-center gap-3 rounded-[1.25rem] border-2 border-gray-200 p-6 transition-all hover:border-blue-500 hover:bg-blue-50"><div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center"><Store size={24} className="text-blue-600" /></div><span className="font-medium text-gray-900">orders_instore</span></button><button onClick={() => { setShowOrderTypeModal(false); setShowDeliveryForm(true); }} className="flex flex-col items-center gap-3 rounded-[1.25rem] border-2 border-gray-200 p-6 transition-all hover:border-blue-500 hover:bg-blue-50"><div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center"><Truck size={24} className="text-blue-600" /></div><span className="font-medium text-gray-900">orders_delivery</span></button></div></div></div>}

      {showPaymentModal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><div className="w-full max-w-md rounded-[1.75rem] border border-white/70 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.16)]"><div className="flex items-center justify-between"><div><h3 className="text-lg font-semibold text-gray-900">Payment Received</h3><p className="mt-1 text-sm text-gray-500">Enter the cash received and review the change.</p></div><button onClick={() => { const shouldReopenDelivery = pendingPaymentType === "delivery"; resetPaymentModal(); if (shouldReopenDelivery) setShowDeliveryForm(true); }} className="text-gray-400 hover:text-gray-600"><X size={20} /></button></div><div className="mt-6 space-y-4"><div className="rounded-3xl border border-gray-200 bg-slate-50 p-4"><div className="flex justify-between text-sm text-gray-600"><span>Order Type</span><span className="font-medium text-gray-900">{pendingPaymentType === "delivery" ? "Delivery" : "In-store"}</span></div><div className="mt-3 flex justify-between text-base font-semibold text-gray-900"><span>Total Order</span><span>{(paymentTotal / 100).toFixed(2)}</span></div></div><div><label className="block text-sm font-medium text-gray-700">Amount Received</label><input type="number" min="0" step="0.01" value={amountReceived} onChange={(event) => { setAmountReceived(event.target.value); setPaymentError(""); }} placeholder="Enter cash received" className="mt-2 w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div><div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4"><div className="flex justify-between text-sm text-emerald-800"><span>Change</span><span className="font-semibold">{(changeAmount / 100).toFixed(2)}</span></div></div>{paymentError && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{paymentError}</div>}</div><div className="mt-6 flex gap-3"><button onClick={() => { const shouldReopenDelivery = pendingPaymentType === "delivery"; resetPaymentModal(); if (shouldReopenDelivery) setShowDeliveryForm(true); }} className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button><button onClick={handleConfirmPayment} className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">Confirm Payment</button></div></div></div>}

      {showDeliveryForm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-[3px] p-4 overflow-y-auto"><div className="w-full max-w-4xl my-8 rounded-[1.75rem] border border-white/70 bg-white/92 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.12)]"><div className="flex items-center justify-between mb-4"><h3 className="text-lg font-semibold text-gray-900">orders_delivery_informations</h3><button onClick={() => setShowDeliveryForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button></div><form onSubmit={handleDeliverySubmit} className="space-y-6"><div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><div className="space-y-4 flex flex-col"><input required value={deliveryForm.recipient} onChange={(event) => setDeliveryForm((current) => ({ ...current, recipient: event.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="recipient" /><input required value={deliveryForm.phone} onChange={(event) => setDeliveryForm((current) => ({ ...current, phone: event.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="phone" /><input required value={deliveryForm.driver} onChange={(event) => setDeliveryForm((current) => ({ ...current, driver: event.target.value }))} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="driver" />{deliveryForm.location && <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm text-gray-700"><div className="font-medium text-gray-900 mb-1">location</div><div className="text-xs mb-2">{deliveryForm.location}</div><div className="flex justify-between"><span className="text-xs text-gray-600">distance: {deliveryForm.distance}</span><span className="text-xs font-semibold text-blue-600">delivery_fee: {(deliveryForm.delivery_fee / 100).toFixed(2)}</span></div></div>}</div><div className="space-y-4 flex flex-col"><div><label className="block text-sm font-medium text-gray-700 mb-2"><span className="flex items-center gap-2"><MapPin size={16} />location</span></label><DeliveryMapSelector onLocationSelect={(address, distance) => setDeliveryForm((current) => ({ ...current, location: address, distance: distance.toFixed(2), delivery_fee: Math.round(distance * DELIVERY_FEE_PER_KM) }))} /></div><div className="relative z-10"><div className="relative"><DatePicker selected={selectedDateTime} onChange={(date) => { setSelectedDateTime(date); setDeliveryForm((current) => ({ ...current, preferred_time: date ? date.toISOString() : "" })); }} showTimeSelect timeFormat="HH:mm" timeIntervals={15} dateFormat="MMMM d, yyyy h:mm aa" minDate={new Date()} placeholderText="preferred_time" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer" autoComplete="off" portalId="root-portal" popperClassName="z-[100]" /><Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} /></div></div></div></div><div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 mt-6"><button type="button" onClick={() => setShowDeliveryForm(false)} className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">Cancel</button><button type="submit" className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">Complete Order</button></div></form></div></div>}
      {showVoidReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative flex h-full w-full max-w-5xl max-h-[calc(100vh-4rem)] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Search and void receipt</h2>
                <p className="text-sm text-gray-500">Enter the receipt number, then edit or void the selected order.</p>
              </div>
              <button
                onClick={() => {
                  setShowVoidReceiptModal(false);
                  setVoidReceiptEdit(null);
                  setVoidReceiptError("");
                  setVoidReceiptSearchId("");
                  setShowInsertItemSearch(false);
                  setInsertItemQuery("");
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-hidden p-6">
              <div className="grid h-full gap-6 lg:grid-cols-[1fr_1.4fr]">
                <div className="flex h-full flex-col gap-4 overflow-hidden rounded-3xl border border-gray-200 bg-slate-50 p-4">
                  <div className="rounded-3xl border border-gray-200 bg-white p-4">
                    <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                      <input
                        value={voidReceiptSearchId}
                        onChange={(event) => {
                          setVoidReceiptSearchId(event.target.value);
                          setVoidReceiptError("");
                        }}
                        placeholder="Receipt number"
                        className="w-full rounded-2xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => searchReceipt(voidReceiptSearchId)}
                        className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                      >
                        Search
                      </button>
                    </div>
                    {voidReceiptError && <div className="mt-3 text-sm text-red-600">{voidReceiptError}</div>}
                  </div>

                  <div className="flex-1 overflow-hidden">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">Recent receipts</h3>
                        <p className="text-xs text-gray-500">Select a receipt to load it for editing or voiding.</p>
                      </div>
                      <span className="text-xs font-medium text-gray-500">Latest</span>
                    </div>
                    <div className="space-y-2 max-h-[26rem] overflow-y-auto pr-1">
                      {filteredVoidReceipts.length > 0 ? filteredVoidReceipts.map((receipt) => (
                        <button
                          key={`${receipt.type}-${receipt.id}`}
                          onClick={() => {
                            setVoidReceiptSearchId(receipt.id);
                            searchReceipt(receipt.id);
                          }}
                          className="w-full rounded-2xl border border-gray-200 bg-white px-3 py-3 text-left transition hover:border-blue-500 hover:bg-blue-50"
                        >
                          <div className="flex items-center justify-between gap-3 text-sm font-medium text-gray-900">
                            <span>{receipt.id}</span>
                            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${receipt.is_void ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                              {receipt.is_void ? "Voided" : receipt.type === "instore" ? "In-store" : "Delivery"}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
                            <span>Cashier {receipt.cashier_id}</span>
                            <span>{new Date(receipt.date).toLocaleString()}</span>
                          </div>
                        </button>
                      )) : <div className="rounded-3xl border border-dashed border-gray-200 bg-white/90 px-4 py-6 text-center text-sm text-gray-500">No receipts match this number yet.</div>}
                    </div>
                  </div>
                </div>

                <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white p-4">
                  <div className="mb-4 border-b border-gray-200 pb-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{voidReceiptEdit ? (voidReceiptEdit.type === "instore" ? "In-store order" : "Delivery order") : "Receipt details"}</div>
                        <div className="text-xs text-gray-500">{voidReceiptEdit ? `Receipt ${voidReceiptEdit.id}` : "Select a receipt to preview"}</div>
                      </div>
                      {voidReceiptEdit && (
                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${voidReceiptEdit.is_void ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
                          {voidReceiptEdit.is_void ? "Voided" : "Active"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-1">
                    {voidReceiptEdit ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="block text-sm font-medium text-gray-700">Cashier ID</label>
                            <input
                              value={voidReceiptEdit.cashier_id}
                              onChange={(event) =>
                                setVoidReceiptEdit((current) =>
                                  current ? { ...current, cashier_id: event.target.value } : current
                                )
                              }
                              className="mt-1 w-full rounded-2xl border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          {voidReceiptEdit.type === "delivery" && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Customer Name</label>
                              <div className="mt-1 rounded-2xl border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900">
                                {voidReceiptEdit.recipient || "No customer name"}
                              </div>
                            </div>
                          )}
                          {voidReceiptEdit.type === "delivery" && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700">Delivery fee</label>
                              <div className="mt-1 rounded-2xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900">
                                {(voidReceiptEdit.delivery_fee / 100).toFixed(2)}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="rounded-3xl border border-gray-200 bg-gray-50 p-4">
                          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="text-sm font-semibold text-gray-900">Receipt Items</div>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                              <button
                                onClick={() => {
                                  setShowInsertItemSearch((current) => !current);
                                  setInsertItemQuery("");
                                }}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                              >
                                <Plus size={16} />
                                Insert Item
                              </button>
                              {showInsertItemSearch && (
                                <div className="relative w-full sm:w-72">
                                  <Search
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    size={16}
                                  />
                                  <input
                                    type="text"
                                    value={insertItemQuery}
                                    onChange={(event) => setInsertItemQuery(event.target.value)}
                                    placeholder="Search item to insert..."
                                    className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  />
                                </div>
                              )}
                            </div>
                          </div>

                          {showInsertItemSearch && (
                            <div className="mb-4 space-y-3">
                              {insertItemQuery.trim() ? (
                                filteredInsertItems.length > 0 ? (
                                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    {filteredInsertItems.map((product) => (
                                      <button
                                        key={product.product_id}
                                        onClick={() => handleInsertItemToReceipt(product)}
                                        className="rounded-2xl border border-gray-200 bg-white p-4 text-left transition hover:border-blue-500 hover:shadow-sm"
                                      >
                                        <div className="mb-3 flex items-start justify-between gap-2">
                                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                            <Package size={20} />
                                          </div>
                                          <span className="rounded-full bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700">
                                            {product.stocks} stocks
                                          </span>
                                        </div>
                                        <div className="mb-1 text-sm font-medium text-gray-900">
                                          {product.product_name}
                                        </div>
                                        <div className="mb-2 text-xs text-gray-500">{product.category}</div>
                                        <div className="flex items-center justify-between">
                                          <div className="text-base font-semibold text-gray-900">
                                            {(product.price / 100).toFixed(2)}
                                          </div>
                                          <span className="text-xs font-medium uppercase tracking-[0.16em] text-blue-600">
                                            Add
                                          </span>
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-5 text-sm text-gray-500">
                                    No products matched your search.
                                  </div>
                                )
                              ) : (
                                <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-5 text-sm text-gray-500">
                                  Search for a product name, SKU, or product ID to insert it into the receipt.
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-between text-sm font-medium text-gray-900 pb-3 border-b">
                            <span>Product</span>
                            <span>Qty</span>
                            <span>Total</span>
                          </div>
                          <div className="space-y-3 mt-3">
                            {voidReceiptEdit.items.map((item) => (
                              <div
                                key={item.product_id}
                                className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 text-sm"
                              >
                                <div>
                                  <div className="font-medium text-gray-900">{item.product_name}</div>
                                  <div className="text-xs text-gray-500">{item.sku}</div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() =>
                                      setVoidReceiptEdit((current) =>
                                        current
                                          ? {
                                              ...current,
                                              items: current.items.map((entry) =>
                                                entry.product_id === item.product_id
                                                  ? { ...entry, quantity: Math.max(1, entry.quantity - 1) }
                                                  : entry
                                              ),
                                            }
                                          : current
                                      )
                                    }
                                    className="rounded border border-gray-300 px-2 py-1 text-gray-600 hover:bg-gray-100"
                                  >
                                    -
                                  </button>
                                  <span className="w-8 text-center">{item.quantity}</span>
                                  <button
                                    onClick={() =>
                                      setVoidReceiptEdit((current) =>
                                        current
                                          ? {
                                              ...current,
                                              items: current.items.map((entry) =>
                                                entry.product_id === item.product_id
                                                  ? { ...entry, quantity: entry.quantity + 1 }
                                                  : entry
                                              ),
                                            }
                                          : current
                                      )
                                    }
                                    className="rounded border border-gray-300 px-2 py-1 text-gray-600 hover:bg-gray-100"
                                  >
                                    +
                                  </button>
                                </div>
                                <div className="text-right text-sm font-medium text-gray-900">
                                  {((item.price * item.quantity) / 100).toFixed(2)}
                                </div>
                                <button
                                  onClick={() =>
                                    setVoidReceiptEdit((current) =>
                                      current
                                        ? {
                                            ...current,
                                            items: current.items.filter((entry) => entry.product_id !== item.product_id),
                                          }
                                        : current
                                    )
                                  }
                                  className="rounded-lg border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-3xl border border-gray-200 bg-white p-4">
                          <div className="mb-3 text-sm font-semibold text-gray-900">Receipt Total Preview</div>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-gray-600">
                              <span>Old Total</span>
                              <span className="font-medium text-gray-900">{(voidReceiptEdit.original_total / 100).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                              <span>New Subtotal</span>
                              <span className="font-medium text-gray-900">{(voidReceiptSubtotal / 100).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                              <span>New Tax ({taxConfiguration.percentage}%)</span>
                              <span className="font-medium text-gray-900">{(voidReceiptTax / 100).toFixed(2)}</span>
                            </div>
                            {voidReceiptEdit.type === "delivery" && (
                              <div className="flex justify-between text-gray-600">
                                <span>Delivery Fee</span>
                                <span className="font-medium text-gray-900">{(voidReceiptEdit.delivery_fee / 100).toFixed(2)}</span>
                              </div>
                            )}
                            <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-semibold text-gray-900">
                              <span>New Total</span>
                              <span>{(voidReceiptNewTotal / 100).toFixed(2)}</span>
                            </div>
                            <div className={`rounded-2xl px-3 py-2 text-xs font-medium ${voidReceiptHasChanges ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"}`}>
                              {voidReceiptHasChanges
                                ? `This receipt changed by ${((voidReceiptNewTotal - voidReceiptEdit.original_total) / 100).toFixed(2)} before voiding.`
                                : "No item changes detected. The total matches the original receipt."}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
                        Search or select a receipt to view and edit its details.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-gray-200 p-6">
              <button
                onClick={() => {
                  setShowVoidReceiptModal(false);
                  setVoidReceiptEdit(null);
                  setVoidReceiptError("");
                  setVoidReceiptSearchId("");
                }}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!voidReceiptEdit) return;
                  
                  const originalReceiptId = voidReceiptEdit.id;
                  const receiptType = voidReceiptEdit.type;
                  
                  if (receiptType === "instore") {
                    // Mark original as void
                    setOrdersInstore((current) =>
                      current.map((order) =>
                        order.order_instore_id === originalReceiptId ? { ...order, is_void: true } : order
                      )
                    );
                    
                    // Create new void receipt entry
                    const voidReceiptId = `VOID-${originalReceiptId}`;
                    const voidOrder: OrdersInstore = {
                      order_instore_id: voidReceiptId,
                      date_time: new Date().toISOString(),
                      cashier_id: user?.staff_id ?? "",
                      total: 0,
                      is_void: true,
                    };
                    setOrdersInstore((current) => [voidOrder, ...current]);
                    setLatestOrderId(voidReceiptId);
                  } else {
                    // Mark original as void
                    setOrdersDelivery((current) =>
                      current.map((order) =>
                        order.order_delivery_id === originalReceiptId ? { ...order, is_void: true } : order
                      )
                    );
                    
                    // Create new void receipt entry
                    const voidReceiptId = `VOID-${originalReceiptId}`;
                    const voidOrder: OrdersDelivery = {
                      order_delivery_id: voidReceiptId,
                      date_time: new Date().toISOString(),
                      cashier_id: user?.staff_id ?? "",
                      total: 0,
                      is_void: true,
                    };
                    setOrdersDelivery((current) => [voidOrder, ...current]);
                    setLatestOrderId(voidReceiptId);
                  }
                  
                  setLatestOrderType(receiptType);
                  setPrintVoidReceipt(true);
                  setShowVoidReceiptModal(false);
                  setVoidReceiptEdit(null);
                  setVoidReceiptSearchId("");
                  setVoidReceiptError("");
                  setShowInsertItemSearch(false);
                  setInsertItemQuery("");
                  setShowReceipt(true);
                  toast.success(`Receipt voided: ${originalReceiptId}`);
                  setTimeout(() => window.print(), 300);
                }}
                disabled={!voidReceiptEdit}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                Void Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {showReceipt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 my-8 print:mx-auto print:my-0 print:w-[80mm] print:max-w-[80mm] print:rounded-none print:p-0 print:shadow-none">
            <div className="flex items-center justify-between mb-6 print:hidden">
              <h3 className="text-lg font-semibold text-gray-900">Receipt</h3>
              <button
                onClick={() => {
                  setShowReceipt(false);
                  setShowVoidConfirm(false);
                  setLatestOrderId("");
                  setLatestOrderType(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rounded-[2rem] border border-gray-200 bg-slate-50 p-6 print:border-none print:bg-white print:p-0">
              <div className="space-y-4 text-sm text-slate-700 print:text-[11px] print:leading-tight print:text-black">
                <div className="text-center">
                  {(latestInstore?.is_void || latestDelivery?.is_void) && printVoidReceipt ? (
                    <>
                      <div className="text-3xl font-bold text-red-600 mb-2">VOID</div>
                      <div className="text-2xl font-bold text-gray-900">VOID - {latestOrderType === "instore" ? latestInstore?.order_instore_id : latestDelivery?.order_delivery_id}</div>
                      <div className="text-xs uppercase tracking-[0.24em] text-red-600 mt-2 font-semibold">Original Receipt Cancelled</div>
                    </>
                  ) : (
                    <div className="rounded-3xl border border-emerald-100 bg-[linear-gradient(135deg,#f0fdf4_0%,#fff7ed_100%)] px-5 py-5 print:rounded-none print:border-b print:border-x-0 print:border-t-0 print:px-0 print:py-3">
                      <div className="flex items-center justify-center gap-3">
                        <img
                          src={companyLogoUrl}
                          alt="Hardware ERP logo"
                          className="h-12 w-12 rounded-2xl border border-emerald-100 object-cover print:h-9 print:w-9 print:rounded-lg"
                        />
                        <div className="text-left">
                          <div className="text-lg font-semibold tracking-[0.2em] text-slate-900 print:text-sm">FLOREMI</div>
                          <div className="text-[11px] uppercase tracking-[0.24em] text-slate-500 print:text-[9px]">Sales Receipt</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {((latestOrderType === "instore" && latestInstore?.is_void) || (latestOrderType === "delivery" && latestDelivery?.is_void)) && !printVoidReceipt && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <div className="font-semibold">Voided Receipt</div>
                  </div>
                )}

                <div className="grid gap-3 rounded-3xl border border-gray-200 bg-white p-4 print:border print:border-slate-200 print:p-4">
                  <div className="grid gap-2 text-sm text-slate-600">
                    <div className="flex justify-between"><span className="font-medium text-slate-800">Receipt#</span><span>{latestOrderType === "instore" ? latestInstore?.order_instore_id : latestDelivery?.order_delivery_id}</span></div>
                    <div className="flex justify-between"><span className="font-medium text-slate-800">Date</span><span>{new Date((latestInstore?.date_time ?? latestDelivery?.date_time) ?? Date.now()).toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="font-medium text-slate-800">Cashier</span><span>{latestOrderType === "instore" ? latestInstore?.cashier_id : latestDelivery?.cashier_id}</span></div>
                    {latestOrderType === "delivery" && latestDeliveryInfo && (
                      <>
                        <div className="flex justify-between"><span className="font-medium text-slate-800">Recipient</span><span>{latestDeliveryInfo.recipient}</span></div>
                        <div className="flex justify-between"><span className="font-medium text-slate-800">Driver</span><span>{latestDeliveryInfo.driver}</span></div>
                      </>
                    )}
                  </div>
                </div>

                {!printVoidReceipt && (
                  <>
                    <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white print:border-slate-200 print:p-4">
                      <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-gray-200 px-4 py-3 text-xs uppercase tracking-[0.16em] text-slate-500 print:px-0 print:py-3">
                        <span>Item</span>
                        <span className="text-right">Qty</span>
                        <span className="text-right">Total</span>
                      </div>
                      <div className="space-y-3 px-4 py-4 print:px-0 print:py-3">
                        {latestReceiptItems.length > 0 ? latestReceiptItems.map((item) => (
                          <div key={item.product_id} className="grid grid-cols-[1fr_auto_auto] gap-4 text-sm text-slate-700">
                            <div>
                              <div className="font-medium text-slate-900">{item.product_name}</div>
                              <div className="text-xs text-slate-500">{item.sku}</div>
                            </div>
                            <div className="text-right">{item.quantity}</div>
                            <div className="text-right">{((item.unitPrice * item.quantity) / 100).toFixed(2)}</div>
                          </div>
                        )) : (
                          <div className="text-sm text-slate-500">No items available for this receipt.</div>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-3 rounded-3xl border border-gray-200 bg-white p-4 text-sm text-slate-700 print:border-slate-200 print:p-4">
                      <div className="flex justify-between"><span className="text-slate-600">Subtotal</span><span>{(receiptSubtotal / 100).toFixed(2)}</span></div>
                      <div className="flex justify-between"><span className="text-slate-600">Tax ({taxConfiguration.percentage}%)</span><span>{(receiptTax / 100).toFixed(2)}</span></div>
                      {latestOrderType === "delivery" && (
                        <div className="flex justify-between"><span className="text-slate-600">Delivery fee</span><span>{(receiptDeliveryFee / 100).toFixed(2)}</span></div>
                      )}
                      <div className="flex justify-between pt-3 text-base font-semibold text-slate-900 border-t border-gray-200"><span>Total</span><span>{(receiptGrandTotal / 100).toFixed(2)}</span></div>
                    </div>
                  </>
                )}

                <div className="rounded-3xl border border-gray-200 bg-slate-50 p-4 text-center text-xs uppercase tracking-[0.18em] text-slate-500 print:border-slate-200 print:bg-white print:p-4">
                  {printVoidReceipt ? "This receipt has been voided and is no longer valid." : "Thank you for your purchase."}
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 print:hidden">
              {printVoidReceipt ? (
                <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                  <div className="font-semibold">Void receipt printed successfully.</div>
                  <div className="text-xs mt-1">The original receipt is now marked as void and no longer valid.</div>
                </div>
              ) : null}
              {showVoidConfirm && !printVoidReceipt && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  <div className="font-medium">Void this receipt?</div>
                  <div className="mt-3 flex gap-2">
                    <button onClick={handleVoidReceipt} className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700">Confirm Void</button>
                    <button onClick={() => setShowVoidConfirm(false)} className="flex-1 rounded-lg border border-red-200 px-4 py-2 text-red-700 hover:bg-white">Cancel</button>
                  </div>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={() => window.print()} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                  <Printer size={16} />Print Receipt
                </button>
                {!printVoidReceipt && (
                  <button onClick={() => setShowVoidConfirm(true)} className="flex-1 px-4 py-2 border border-red-300 rounded-lg text-red-700 hover:bg-red-50 transition-colors">Void Receipt</button>
                )}
                <button
                  onClick={() => {
                    setShowReceipt(false);
                    setShowVoidConfirm(false);
                    setPrintVoidReceipt(false);
                    setLatestOrderId("");
                    setLatestOrderType(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {printVoidReceipt ? "Done" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isProcessingPayment && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(239,68,68,0.16),_transparent_26%),rgba(255,255,255,0.92)]">
          <LoadingIndicator />
        </div>
      )}
    </div>
  );
};

export default POSScreen;
