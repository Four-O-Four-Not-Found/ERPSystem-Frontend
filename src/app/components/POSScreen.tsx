import { useState } from "react";
import { Search, ShoppingCart, Trash2, Plus, Minus, X, Truck, Store, Printer, MapPin, Calendar } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import DeliveryMapSelector from "./DeliveryMapSelector";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  sku: string;
}

interface DeliveryDetails {
  driverName: string;
  location: string;
  landmark: string;
  recipient: string;
  phone: string;
  preferredTime: string;
  distance: number;
  deliveryFee: number;
  coordinates?: { lat: number; lng: number };
}

interface CompletedOrder {
  orderId: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  orderType: "delivery" | "in-store";
  deliveryDetails?: DeliveryDetails;
  timestamp: string;
  cashierName: string;
}

const POSScreen = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const cashierName = "Cashier";
  const [showOrderTypeModal, setShowOrderTypeModal] = useState(false);
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails>({
    driverName: "",
    location: "",
    landmark: "",
    recipient: "",
    phone: "",
    preferredTime: "",
    distance: 0,
    deliveryFee: 0,
  });
  const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(null);
  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);
  const [showMoreHint, setShowMoreHint] = useState(true);
  const categories = ["All", "Power Tools", "Hand Tools", "Fasteners", "Safety", "Plumbing", "Electrical"];

  const products = [
    { id: "1", name: "Cordless Drill", price: 89.99, sku: "HW-1001", category: "Power Tools", image: "🔨" },
    { id: "2", name: "Hammer Set", price: 24.99, sku: "HW-1002", category: "Hand Tools", image: "🔧" },
    { id: "3", name: "Screwdriver Kit", price: 34.50, sku: "HW-1003", category: "Hand Tools", image: "🪛" },
    { id: "4", name: "Safety Goggles", price: 12.99, sku: "HW-1004", category: "Safety", image: "🥽" },
    { id: "5", name: "Bolts M12 (100pk)", price: 45.00, sku: "HW-1005", category: "Fasteners", image: "🔩" },
    { id: "6", name: "Wire Stripper", price: 18.75, sku: "HW-1006", category: "Electrical", image: "⚡" },
    { id: "7", name: "Pipe Wrench", price: 32.99, sku: "HW-1007", category: "Plumbing", image: "🔧" },
    { id: "8", name: "Circular Saw", price: 124.99, sku: "HW-1008", category: "Power Tools", image: "⚙️" },
    { id: "9", name: "Measuring Tape", price: 15.50, sku: "HW-1009", category: "Hand Tools", image: "📏" },
    { id: "10", name: "Work Gloves", price: 8.99, sku: "HW-1010", category: "Safety", image: "🧤" },
    { id: "11", name: "Nails 3\" (500pk)", price: 28.00, sku: "HW-1011", category: "Fasteners", image: "📌" },
    { id: "12", name: "PVC Pipe 2\"", price: 19.99, sku: "HW-1012", category: "Plumbing", image: "🚰" },
  ];

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (product: typeof products[0]) => {
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      setCart(cart.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(
      cart
        .map((item) => (item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const deliveryFee = showDeliveryForm ? deliveryDetails.deliveryFee : 0;
  const total = subtotal + tax + deliveryFee;

  const DELIVERY_FEE_PER_KM = 15; // $15 per km

  const handleLocationSelect = (address: string, distance: number, coordinates: { lat: number; lng: number }) => {
    const calculatedFee = distance * DELIVERY_FEE_PER_KM;
    setDeliveryDetails({
      ...deliveryDetails,
      location: address,
      landmark: address,
      distance: distance,
      deliveryFee: calculatedFee,
      coordinates: coordinates,
    });
  };

  const handleCompletePayment = () => {
    if (cart.length === 0) return;
    setShowOrderTypeModal(true);
  };

  const handleOrderTypeSelection = (type: "delivery" | "in-store") => {
    if (type === "delivery") {
      setShowOrderTypeModal(false);
      setShowDeliveryForm(true);
    } else {
      completeOrder("in-store");
    }
  };

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedDateTime) {
      alert("Please select a preferred delivery time");
      return;
    }

    completeOrder("delivery", deliveryDetails);
  };

  const completeOrder = (orderType: "delivery" | "in-store", delivery?: DeliveryDetails) => {
    const order: CompletedOrder = {
      orderId: `ORD-${Date.now().toString().slice(-6)}`,
      items: [...cart],
      subtotal,
      tax,
      total,
      orderType,
      deliveryDetails: delivery,
      timestamp: new Date().toLocaleString(),
      cashierName: cashierName,
    };

    setCompletedOrder(order);
    setShowOrderTypeModal(false);
    setShowDeliveryForm(false);
    setShowReceipt(true);
    setCart([]);
    setSelectedDateTime(null);
    setDeliveryDetails({
      driverName: "",
      location: "",
      landmark: "",
      recipient: "",
      phone: "",
      preferredTime: "",
      distance: 0,
      deliveryFee: 0,
    });
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const closeReceipt = () => {
    setShowReceipt(false);
    setCompletedOrder(null);
  };

  const handleProductsScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    setShowMoreHint(scrollTop + clientHeight < scrollHeight - 8);
  };

  return (
    <div className="grid h-full bg-gray-50 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
      {/* Products section */}
      <div className="min-w-0 flex flex-col overflow-hidden">
        {/* Search bar */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search products or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Category filters */}
        <div className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex gap-2 overflow-x-auto">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category.toLowerCase())}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category.toLowerCase()
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div className="relative min-h-0 flex-1">
          <div
            className="h-full overflow-y-auto p-4 pb-20 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onScroll={handleProductsScroll}
          >
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="bg-white rounded-lg p-4 border border-gray-200 hover:border-blue-500 hover:shadow-md transition-all text-left"
              >
                <div className="text-4xl mb-3">{product.image}</div>
                <div className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{product.name}</div>
                <div className="text-xs text-gray-500 mb-2">{product.sku}</div>
                <div className="text-lg font-semibold text-gray-900">${product.price.toFixed(2)}</div>
              </button>
            ))}
          </div>
          </div>
          {showMoreHint && (
            <>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-[linear-gradient(180deg,rgba(249,250,251,0)_0%,rgba(249,250,251,0.9)_55%,rgba(249,250,251,1)_100%)]" />
              <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <span className="rounded-full border border-slate-200 bg-white/80 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-slate-500 backdrop-blur">
              See more products
            </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Cart panel */}
      <div className="relative hidden h-full overflow-hidden border-l border-gray-200 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.08)] lg:flex lg:flex-col">
        {/* Cart header */}
        <div className="sticky top-0 p-4 border-b border-gray-200 bg-white z-10">
          <div className="flex items-center gap-2">
            <ShoppingCart size={20} className="text-gray-700" />
            <h2 className="font-semibold text-gray-900">Current Order</h2>
            <span className="ml-auto text-sm text-gray-500">({cart.length} items)</span>
          </div>
        </div>

        {/* Cart items */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-5 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center text-gray-500 mt-12">
              <ShoppingCart size={48} className="mx-auto mb-3 text-gray-300" />
              <p>Cart is empty</p>
              <p className="text-sm mt-1">Add products to begin</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    <div className="text-xs text-gray-500">{item.sku}</div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-gray-400 hover:text-red-600 p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-7 h-7 rounded bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-7 h-7 rounded bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="text-sm font-semibold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout section */}
        <div className="border-t border-gray-200 p-4 space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tax (8%)</span>
              <span className="text-gray-900">${tax.toFixed(2)}</span>
            </div>
            {deliveryFee > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery Fee</span>
                <span className="text-gray-900">${deliveryFee.toFixed(2)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-gray-200 flex justify-between">
              <span className="font-semibold text-gray-900">Total</span>
              <span className="text-xl font-semibold text-gray-900">${total.toFixed(2)}</span>
            </div>
          </div>
          <button
            disabled={cart.length === 0}
            onClick={handleCompletePayment}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Complete Payment
          </button>
          <button
            disabled={cart.length === 0}
            onClick={() => setCart([])}
            className="w-full bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            Clear Cart
          </button>
        </div>
      </div>

      {/* Order Type Modal */}
      {showOrderTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-[3px]">
          <div className="w-full max-w-md mx-4 rounded-[1.75rem] border border-white/70 bg-white/92 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.12)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Select Order Type</h3>
              <button
                onClick={() => setShowOrderTypeModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-6">How would the customer like to receive this order?</p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleOrderTypeSelection("in-store")}
                className="flex flex-col items-center gap-3 rounded-[1.25rem] border-2 border-gray-200 p-6 transition-all hover:border-blue-500 hover:bg-blue-50"
              >
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Store size={24} className="text-blue-600" />
                </div>
                <span className="font-medium text-gray-900">In-Store Pickup</span>
              </button>
              <button
                onClick={() => handleOrderTypeSelection("delivery")}
                className="flex flex-col items-center gap-3 rounded-[1.25rem] border-2 border-gray-200 p-6 transition-all hover:border-blue-500 hover:bg-blue-50"
              >
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Truck size={24} className="text-blue-600" />
                </div>
                <span className="font-medium text-gray-900">Delivery</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delivery Details Form */}
      {showDeliveryForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-[3px] p-4 overflow-y-auto">
          <div className="w-full max-w-4xl my-8 rounded-[1.75rem] border border-white/70 bg-white/92 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.12)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Delivery Information</h3>
              <button
                onClick={() => setShowDeliveryForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleDeliverySubmit} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column - Text Inputs */}
                <div className="space-y-4 flex flex-col">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Recipient Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryDetails.recipient}
                      onChange={(e) => setDeliveryDetails({ ...deliveryDetails, recipient: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter recipient name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={deliveryDetails.phone}
                      onChange={(e) => setDeliveryDetails({ ...deliveryDetails, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Driver Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryDetails.driverName}
                      onChange={(e) => setDeliveryDetails({ ...deliveryDetails, driverName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter driver name"
                    />
                  </div>
                  {deliveryDetails.location && (
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="text-sm text-gray-700">
                        <div className="font-medium text-gray-900 mb-1">Selected Location:</div>
                        <div className="text-xs mb-2">{deliveryDetails.location}</div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-600">Distance: {deliveryDetails.distance.toFixed(2)} km</span>
                          <span className="text-xs font-semibold text-blue-600">
                            Fee: ${deliveryDetails.deliveryFee.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column - Interactive Elements */}
                <div className="space-y-4 flex flex-col">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <MapPin size={16} />
                        Delivery Location *
                      </div>
                    </label>
                    <DeliveryMapSelector onLocationSelect={handleLocationSelect} />
                  </div>
                  <div className="relative z-10">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Preferred Delivery Time *
                    </label>
                    <div className="relative">
                      <DatePicker
                        selected={selectedDateTime}
                        onChange={(date) => {
                          setSelectedDateTime(date);
                          setDeliveryDetails({
                            ...deliveryDetails,
                            preferredTime: date ? date.toISOString() : ""
                          });
                        }}
                        showTimeSelect
                        timeFormat="HH:mm"
                        timeIntervals={15}
                        dateFormat="MMMM d, yyyy h:mm aa"
                        minDate={new Date()}
                        placeholderText="Click to select date and time"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                        autoComplete="off"
                        portalId="root-portal"
                        popperClassName="z-[100]"
                      />
                      <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Click to open calendar</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 mt-6">
                <button
                  type="button"
                  onClick={() => setShowDeliveryForm(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Complete Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && completedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Order Receipt</h3>
              <button
                onClick={closeReceipt}
                className="text-gray-400 hover:text-gray-600 print:hidden"
              >
                <X size={20} />
              </button>
            </div>

            {/* Receipt Content */}
            <div className="space-y-6">
              {/* Header */}
              <div className="text-center border-b border-gray-200 pb-4">
                <h2 className="text-xl font-bold text-gray-900">Hardware ERP</h2>
                <p className="text-sm text-gray-600 mt-1">123 Hardware Street, City, ST 12345</p>
                <p className="text-sm text-gray-600">Phone: (555) 123-4567</p>
              </div>

              {/* Order Info */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Order ID:</span>
                  <span className="font-mono font-medium text-gray-900">{completedOrder.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date & Time:</span>
                  <span className="font-medium text-gray-900">{completedOrder.timestamp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cashier:</span>
                  <span className="font-medium text-gray-900">{completedOrder.cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Order Type:</span>
                  <span className="font-medium text-gray-900 capitalize flex items-center gap-1">
                    {completedOrder.orderType === "delivery" ? (
                      <>
                        <Truck size={14} /> Delivery
                      </>
                    ) : (
                      <>
                        <Store size={14} /> In-Store Pickup
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Delivery Details */}
              {completedOrder.orderType === "delivery" && completedOrder.deliveryDetails && (
                <div className="bg-blue-50 rounded-lg p-4 space-y-2 text-sm">
                  <div className="font-medium text-gray-900 mb-2">Delivery Information</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="text-gray-600">Recipient:</div>
                    <div className="font-medium text-gray-900">{completedOrder.deliveryDetails.recipient}</div>
                    <div className="text-gray-600">Phone:</div>
                    <div className="font-medium text-gray-900">{completedOrder.deliveryDetails.phone}</div>
                    <div className="text-gray-600">Location:</div>
                    <div className="font-medium text-gray-900">{completedOrder.deliveryDetails.location}</div>
                    <div className="text-gray-600">Distance:</div>
                    <div className="font-medium text-gray-900">{completedOrder.deliveryDetails.distance.toFixed(2)} km</div>
                    <div className="text-gray-600">Delivery Fee:</div>
                    <div className="font-medium text-gray-900">${completedOrder.deliveryDetails.deliveryFee.toFixed(2)}</div>
                    <div className="text-gray-600">Driver:</div>
                    <div className="font-medium text-gray-900">{completedOrder.deliveryDetails.driverName}</div>
                    {completedOrder.deliveryDetails.preferredTime && (
                      <>
                        <div className="text-gray-600">Preferred Time:</div>
                        <div className="font-medium text-gray-900">
                          {new Date(completedOrder.deliveryDetails.preferredTime).toLocaleString()}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Items */}
              <div className="border-t border-b border-gray-200 py-4">
                <h4 className="font-medium text-gray-900 mb-3">Items</h4>
                <div className="space-y-3">
                  {completedOrder.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{item.name}</div>
                        <div className="text-xs text-gray-500">
                          {item.sku} × {item.quantity} @ ${item.price.toFixed(2)}
                        </div>
                      </div>
                      <div className="font-medium text-gray-900">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium text-gray-900">${completedOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (8%):</span>
                  <span className="font-medium text-gray-900">${completedOrder.tax.toFixed(2)}</span>
                </div>
                {completedOrder.orderType === "delivery" && completedOrder.deliveryDetails && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Fee:</span>
                    <span className="font-medium text-gray-900">${completedOrder.deliveryDetails.deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="font-semibold text-gray-900">Total:</span>
                  <span className="text-xl font-bold text-gray-900">${completedOrder.total.toFixed(2)}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center text-sm text-gray-600 border-t border-gray-200 pt-4">
                <p>Thank you for your business!</p>
                <p className="mt-1">Visit us again soon</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6 print:hidden">
              <button
                onClick={handlePrintReceipt}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Printer size={16} />
                Print Receipt
              </button>
              <button
                onClick={closeReceipt}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POSScreen;
