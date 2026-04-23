import { useState, useEffect, useMemo } from "react";
import {
	Search,
	RotateCcw,
	Keyboard,
	Truck,
	Store,
	CheckCircle2,
	ShoppingCart,
	List,
	LogOut,
} from "lucide-react";
import ProductGrid from "../components/ProductGrid";
import CartSidebar from "../components/CartSidebar";
import OrderTypeModal from "../components/OrderTypeModal";
import PaymentModal from "../components/PaymentModal";
import DeliveryFormModal from "../components/DeliveryFormModal";
import VoidReceiptModal from "../components/VoidReceiptModal";
import { usePOSPage } from "../hooks/usePOSPage";
import { useAuth } from "../../../app/auth";
import { useGetDeliveryHotspotsQuery } from "../api/posApi";
import { useGetStaffQuery } from "../../users/api/staffApi";
import { useGetSystemSettingsQuery } from "../../settings/api/settingsApi";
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
import { toast } from "sonner";

export default function POSTerminalV2() {
	const { user, logout } = useAuth();
	const [activeTab, setActiveTab] = useState<"catalog" | "cart">("catalog");
	const [isMobile, setIsMobile] = useState(false);

	const { data: hotspotsData } = useGetDeliveryHotspotsQuery(undefined, {
		skip: user?.staff_type !== "admin",
	});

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
		paymentMethod,
		setPaymentMethod,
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
		handleVoidReceipt,
		recentHistory,
		warehouses,
		selectedWarehouseId,
		setSelectedWarehouseId,
	} = usePOSPage();
	const { data: staffData } = useGetStaffQuery({
		pageNumber: 1,
		pageSize: 100,
	});

	// States required for modal prop binding
	const [deliveryDateTime, setDeliveryDateTime] = useState<Date | null>(
		new Date(),
	);
	const [deliveryForm, setDeliveryForm] = useState({
		order_id: "",
		status: 1,
		address: "",
		barangay: "",
		purok: "",
		driver_id: "",
		delivery_fee: 0,
		warehouse_id: selectedWarehouseId || "1",
	});

	const [receiptSearchId, setReceiptSearchId] = useState("");
	const [receiptError, setReceiptError] = useState("");
	const [editReceiptData, setEditReceiptData] = useState<any | null>(null);
	const [showInsertSearch, setShowInsertSearch] = useState(false);
	const [insertQuery, setInsertQuery] = useState("");
	const [showSuggestions, setShowSuggestions] = useState(false);

	const drivers = useMemo(
		() =>
			(staffData?.data || [])
				.filter(
					(s: any) => s.staff_type === "driver" || s.staff_type === "logistics",
				)
				.map((s: any) => ({
					staff_id: s.staff_id,
					name:
						`${s.firstname || s.information?.firstname || ""} ${s.lastname || s.information?.lastname || ""}`.trim() ||
						s.staff_id,
				})),
		[staffData],
	);

	useEffect(() => {
		const checkMobile = () => setIsMobile(window.innerWidth < 1024);
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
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
				setActiveTab("cart");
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
	const handleReceiptSearch = (searchId?: string) => {
		const targetId = searchId || receiptSearchId;
		const receipt = recentHistory.find((r: any) => r.id === targetId);
		if (receipt) {
			setEditReceiptData({ ...receipt, original_total: receipt.total_amount });
			setReceiptError("");
		} else {
			setReceiptError("Receipt not found");
		}
	};

	const filteredInsertItems = useMemo(() => {
		if (!insertQuery) return [];
		return products
			.filter((p) =>
				p.product_name.toLowerCase().includes(insertQuery.toLowerCase()),
			)
			.slice(0, 10);
	}, [products, insertQuery]);

	const suggestions = useMemo(() => {
		if (!searchQuery || searchQuery.length < 1) return [];
		return products
			.filter(
				(p) =>
					p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
					p.product_id?.toString().includes(searchQuery.toLowerCase()),
			)
			.slice(0, 6);
	}, [products, searchQuery]);

	const handleInsertItem = (product: any) => {
		if (!editReceiptData) return;
		const existing = editReceiptData.items.find(
			(i: any) => i.product_id === product.product_id,
		);
		let newItems;
		if (existing) {
			newItems = editReceiptData.items.map((i: any) =>
				i.product_id === product.product_id
					? { ...i, quantity: i.quantity + 1 }
					: i,
			);
		} else {
			newItems = [...editReceiptData.items, { ...product, quantity: 1 }];
		}
		setEditReceiptData({ ...editReceiptData, items: newItems });
		setShowInsertSearch(false);
		setInsertQuery("");
	};

	const { data: systemSettings = [] } = useGetSystemSettingsQuery();

	const executePrint = (data: any) => {
		const printWindow = window.open("", "_blank", "width=600,height=600");
		if (!printWindow) {
			toast.error("Unable to open print window");
			return;
		}

		// Find relevant settings
		const busName =
			systemSettings.find((s) => s.setting_key === "BUSINESS_NAME")
				?.string_value || "WARESENSE ENTERPRISE";
		const busAddress =
			systemSettings.find((s) => s.setting_key === "BUSINESS_ADDRESS")
				?.string_value || "Brgy. San Jose, Camarines Sur";
		const busTin =
			systemSettings.find((s) => s.setting_key === "BUSINESS_TIN")
				?.string_value || "000-000-000-0000";

		const cashierName = user
			? `${user.firstname || ""} ${user.lastname || ""}`.trim() || user.staff_id
			: "SYSTEM";

		const itemsToPrint = data.items || data.order_items || [];
		const subtotal = itemsToPrint.reduce(
			(acc: number, item: any) =>
				acc + item.quantity * (item.price || item.unit_price || 0),
			0,
		);
		const vatAmount = subtotal * (taxPercentage / 100);
		const total = subtotal; // VAT Inclusive as per PH standard

		const paymentMethods = ["CASH", "CARD", "ONLINE"];
		const methodLabel = paymentMethods[data.payment_method] || "CASH";

		printWindow.document.write(`
			<html>
				<head>
					<title>Sales Invoice - ${data.id || data.order_id}</title>
					<style>
						@page { size: auto; margin: 0mm; }
						body { 
							font-family: 'Courier New', Courier, monospace; 
							font-size: 12px; 
							line-height: 1.2;
							margin: 0;
							padding: 10px;
							width: 72mm; /* Standard thermal printable area */
							background: white;
						}
						.centered { text-align: center; }
						.header h2 { margin: 0; font-size: 16px; text-transform: uppercase; }
						.header p { margin: 2px 0; font-size: 10px; }
						.dashed { border-top: 1px dashed #000; margin: 10px 0; }
						.metadata { font-size: 11px; margin-bottom: 10px; }
						.metadata p { margin: 2px 0; }
						table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
						th { text-align: left; border-bottom: 1px solid #000; font-size: 10px; }
						td { padding: 4px 0; vertical-align: top; font-size: 11px; }
						.right { text-align: right; }
						.totals { margin-top: 5px; }
						.total-row { display: flex; justify-content: space-between; font-size: 11px; margin: 2px 0; }
						.grand-total { font-weight: bold; font-size: 13px; border-top: 1px solid #000; padding-top: 5px; margin-top: 5px; }
						footer { margin-top: 20px; font-size: 10px; }
						.bir-note { font-size: 9px; margin-top: 10px; color: #333; }
						.reprint { display: block; margin: 10px auto; padding: 4px; border: 1px solid #000; font-weight: bold; font-size: 10px; text-align: center; }
					</style>
				</head>
				<body onload="window.print(); setTimeout(() => window.close(), 500);">
					<div class="header centered">
						<h2>${busName}</h2>
						<p>${busAddress}</p>
						<p>VAT Reg TIN: ${busTin}</p>
					</div>

					<div class="dashed"></div>

					<div class="metadata">
						<p>Invoice #: ${data.id || data.order_id}</p>
						<p>Date: ${new Date(data.date_time || Date.now()).toLocaleString()}</p>
						<p>Cashier: ${cashierName}</p>
						<p>Order Type: ${(data.order_type || "INSTORE").toUpperCase()}</p>
						${data.isAutoPrint ? "" : '<div class="reprint">REPRINT COPY</div>'}
					</div>

					<div class="dashed"></div>

					<table>
						<thead>
							<tr>
								<th style="width: 15%">QTY</th>
								<th style="width: 50%">ITEM</th>
								<th style="width: 35%" class="right">AMT</th>
							</tr>
						</thead>
						<tbody>
							${itemsToPrint
								.map(
									(item: any) => `
								<tr>
									<td>${item.quantity}</td>
									<td>${item.product_name || `Product #${item.product_id}`}</td>
									<td class="right">${((item.quantity * (item.price || item.unit_price || 0)) / 100).toFixed(2)}</td>
								</tr>
							`,
								)
								.join("")}
						</tbody>
					</table>

					<div class="dashed"></div>

					<div class="totals">
						<div class="total-row">
							<span>Subtotal (Net of VAT):</span>
							<span>₱ ${((subtotal - vatAmount) / 100).toFixed(2)}</span>
						</div>
						<div class="total-row">
							<span>${taxPercentage}% VAT:</span>
							<span>₱ ${(vatAmount / 100).toFixed(2)}</span>
						</div>
						<div class="total-row grand-total">
							<span>TOTAL AMOUNT:</span>
							<span>₱ ${(total / 100).toFixed(2)}</span>
						</div>
						
						<div style="margin-top: 10px;">
							<div class="total-row">
								<span>Amount Received:</span>
								<span>₱ ${(Number(data.amount_given || 0)).toFixed(2)}</span>
							</div>
							<div class="total-row">
								<span>Change:</span>
								<span>₱ ${(Number(data.change_amount || 0)).toFixed(2)}</span>
							</div>
						</div>
					</div>

					<div class="dashed"></div>

					<footer class="centered">
						<p>Payment: ${methodLabel}</p>
						<p style="font-weight: bold; margin: 10px 0;">THANK YOU! PLEASE COME AGAIN</p>
						<p class="bir-note">THIS DOCUMENT IS NOT VALID FOR CLAIM OF INPUT TAX. THIS SERVES AS YOUR SALES INVOICE.</p>
					</footer>
				</body>
			</html>
		`);
		printWindow.document.close();
	};

	const handlePrintReceipt = () => {
		if (!editReceiptData) {
			setReceiptError("Receipt not found");
			return;
		}
		executePrint(editReceiptData);
	};

	return (
		<DeviceGuard allowed="any">
			<S.POSLayout className="h-full overflow-hidden flex flex-col bg-slate-50">
				{isMobile && (
					<div className="flex p-3 bg-white border-b border-slate-200 shrink-0 gap-2">
						<button
							onClick={() => setActiveTab("catalog")}
							className={cn(
								"flex-1 py-3 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
								activeTab === "catalog"
									? "bg-blue-600 text-white shadow-lg"
									: "text-slate-500 bg-slate-100",
							)}
						>
							<List size={14} /> Catalog
						</button>
						<button
							onClick={() => setActiveTab("cart")}
							className={cn(
								"flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2",
								activeTab === "cart"
									? "bg-blue-600 text-white shadow-lg"
									: "text-slate-500 bg-slate-100",
							)}
						>
							<ShoppingCart size={14} /> Checkout
							{cartItemCount > 0 && (
								<span className="bg-red-500 text-white px-2 py-0.5 rounded-lg text-[9px]">
									{cartItemCount}
								</span>
							)}
						</button>
					</div>
				)}

				<div className="flex-1 flex overflow-hidden">
					<S.MainArea
						className={cn(
							"flex flex-col min-h-0",
							isMobile && activeTab !== "catalog" && "hidden",
						)}
					>
						<S.POSHeader className="shrink-0 p-6 lg:p-10 bg-white border-b border-slate-100">
							<div className="flex items-center justify-between mb-8">
								<div className="flex items-center gap-4">
									<div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm border border-blue-100">
										<Keyboard size={24} />
									</div>
									<div className="flex flex-col">
										<span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
											Terminal Station 01
										</span>
										<span className="text-sm font-black text-slate-900 uppercase tracking-tighter">
											{user
												? `${user.firstname} ${user.lastname}`
												: "Anonymous"}
										</span>
									</div>
								</div>
								<div className="flex items-center gap-3">
									<button
										onClick={() => setShowVoidModal(true)}
										title="Void Receipt"
										className="p-3 bg-slate-50 h-10 w-10 border border-slate-100 rounded-lg text-slate-400 hover:text-slate-900 transition-colors flex items-center justify-center"
									>
										<RotateCcw size={18} />
									</button>
									<button
										onClick={() => logout()}
										title="Sign Out / Terminate Session"
										className="p-3 bg-rose-50 h-10 w-10 border border-rose-100 rounded-lg text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center"
									>
										<LogOut size={18} />
									</button>
								</div>
							</div>
							<S.SearchBox className="relative">
								<Search
									size={20}
									className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400"
								/>
								<input
									type="text"
									placeholder="SCAN OR SEARCH MASTER CATALOG..."
									value={searchQuery}
									onChange={(e) => {
										setSearchQuery(e.target.value);
										setShowSuggestions(true);
									}}
									onFocus={() => setShowSuggestions(true)}
									className="w-full h-14 pl-16 pr-8 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black text-slate-900 uppercase tracking-widest focus:border-blue-500 transition-all outline-none"
								/>
								{showSuggestions && suggestions.length > 0 && (
									<div
										className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
										onBlur={() =>
											setTimeout(() => setShowSuggestions(false), 200)
										}
									>
										<div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
											<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
												Master Catalog Suggestions
											</span>
											<button
												onClick={() => setShowSuggestions(false)}
												className="text-slate-400 hover:text-slate-900 transition-colors"
											>
												<RotateCcw size={10} />
											</button>
										</div>
										{suggestions.map((p) => (
											<button
												key={p.product_id}
												onClick={() => {
													handleProductSelect(p);
													setShowSuggestions(false);
												}}
												className="w-full p-4 hover:bg-blue-50 flex items-center justify-between transition-colors border-b border-slate-50 last:border-0 group"
											>
												<div className="flex items-center gap-4">
													<div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
														<Search size={16} />
													</div>
													<div className="flex flex-col items-start">
														<span className="text-xs font-black text-slate-900 uppercase tracking-tight">
															{p.product_name}
														</span>
														<span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
															ID: #{p.product_id}
														</span>
													</div>
												</div>
												<div className="text-right">
													<div className="text-xs font-black text-blue-600">
														₱{p.price.toLocaleString()}
													</div>
													<div
														className={cn(
															"text-[9px] font-bold uppercase",
															getAvailableStocks(p.product_id) > 10
																? "text-green-500"
																: "text-amber-500",
														)}
													>
														{getAvailableStocks(p.product_id)} in stock
													</div>
												</div>
											</button>
										))}
									</div>
								)}
							</S.SearchBox>
						</S.POSHeader>
						<S.CategoryNav className="px-6 lg:px-10 py-4 bg-white border-b border-slate-50">
							{isMobile ? (
								<div className="relative px-2">
									<select
										value={selectedCategory}
										onChange={(e) => setSelectedCategory(e.target.value)}
										className="w-full h-10 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-black uppercase text-slate-900 px-4 outline-none focus:border-blue-500 appearance-none"
									>
										<option value="all">All Product Groups</option>
										{categories.map((cat) => (
											<option key={cat} value={cat.toLowerCase()}>
												{cat}
											</option>
										))}
									</select>
									<div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
										<List size={14} />
									</div>
								</div>
							) : (
								<div className="flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide pb-2">
									{["All Groups", ...categories].map((cat) => (
										<button
											key={cat}
											onClick={() =>
												setSelectedCategory(
													cat === "All Groups" ? "all" : cat.toLowerCase(),
												)
											}
											className={cn(
												"px-6 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all",
												selectedCategory === cat.toLowerCase() ||
													(cat === "All Groups" && selectedCategory === "all")
													? "bg-slate-900 text-white shadow-sm"
													: "text-slate-400 bg-slate-50 hover:bg-slate-100 border border-slate-100",
											)}
										>
											{cat}
										</button>
									))}
								</div>
							)}
						</S.CategoryNav>
						<S.ProductArea className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar pt-6 bg-slate-50/30">
							<ProductGrid
								products={products}
								onAddToCart={handleProductSelect}
								getAvailableStocks={getAvailableStocks}
							/>
						</S.ProductArea>
					</S.MainArea>

					<S.CartArea
						className={cn(
							"transition-all duration-300 bg-white",
							isMobile
								? activeTab === "cart"
									? "w-full"
									: "hidden"
								: "w-[30%] border-l border-slate-100",
						)}
					>
						<div className="flex-1 overflow-hidden h-full">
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
						<S.CartFooter className="p-8 bg-slate-50 border-t border-slate-100 shadow-[0_-4px_20px_0_rgba(0,0,0,0.02)]">
							<div className="flex items-center justify-between mb-6 px-1">
								<div className="flex items-center gap-2">
									<Truck size={12} className="text-slate-400" />
									<span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
										Order Protocol
									</span>
								</div>
								<button
									onClick={() => setShowOrderTypeModal(true)}
									className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-blue-200"
								>
									{pendingOrderType || "Standard Pick-up"}
								</button>
							</div>
							<select
								value={selectedWarehouseId || ""}
								onChange={(e) => setSelectedWarehouseId(e.target.value)}
								className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-900 outline-none"
							>
								<option value="">Select Warehouse</option>
								{warehouses.map((warehouse: any) => (
									<option key={warehouse.warehouse_id} value={warehouse.warehouse_id}>
										{warehouse.warehouse_name}
									</option>
								))}
							</select>
							<button
								onClick={handleCheckout}
								className="w-full py-5 rounded-xl bg-slate-900 text-white font-black text-[11px] uppercase tracking-[0.2em] shadow-xl hover:bg-black transition-all active:scale-[0.98] flex items-center justify-center gap-3"
							>
								Execute Checkout Cycle
								{!isMobile && (
									<span className="text-[9px] opacity-40 px-2 py-0.5 border border-white/20 rounded">
										F9
									</span>
								)}
							</button>
						</S.CartFooter>
					</S.CartArea>
				</div>

				<Dialog
					open={!!confirmProduct}
					onOpenChange={() => setConfirmProduct(null)}
				>
					<DialogContent className="sm:max-w-md bg-white border-slate-100 text-slate-900 rounded-xl">
						<DialogHeader className="p-8 pb-0">
							<DialogTitle className="text-xl font-black uppercase tracking-tighter">
								Add to Basket
							</DialogTitle>
							<DialogDescription className="text-xs font-bold text-slate-400 uppercase tracking-widest">
								{confirmProduct?.product_name}
							</DialogDescription>
						</DialogHeader>
						<div className="p-8">
							<div className="w-full p-8 bg-slate-50 rounded-xl flex flex-col items-center border border-slate-100">
								<span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6 font-primary">
									Adjustment Units
								</span>
								<div className="flex items-center gap-10">
									<button
										onClick={() =>
											setConfirmQuantity(Math.max(1, confirmQuantity - 1))
										}
										className="h-12 w-12 rounded-lg bg-white border border-slate-200 text-slate-900 text-xl font-black shadow-sm transition-all active:scale-90"
									>
										-
									</button>
									<span className="text-5xl font-black tabular-nums text-slate-900">
										{confirmQuantity}
									</span>
									<button
										onClick={() => setConfirmQuantity(confirmQuantity + 1)}
										className="h-12 w-12 rounded-lg bg-white border border-slate-200 text-slate-900 text-xl font-black shadow-sm transition-all active:scale-90"
									>
										+
									</button>
								</div>
							</div>
						</div>
						<DialogFooter className="p-8 pt-0 flex gap-3">
							<button
								onClick={() => setConfirmProduct(null)}
								className="flex-1 py-4 bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-black uppercase text-slate-500"
							>
								Cancel
							</button>
							<button
								onClick={finalizeAdd}
								className="flex-1 py-4 bg-blue-600 rounded-lg text-[10px] font-black uppercase text-white shadow-lg shadow-blue-900/10"
							>
								Confirm Add
							</button>
						</DialogFooter>
					</DialogContent>
				</Dialog>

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
						paymentMethod={paymentMethod}
						onMethodChange={(method: number) => {
							setPaymentMethod(method);
							if (method !== 0) {
								setAmountReceived(((subtotal + tax) / 100).toString());
							} else {
								setAmountReceived("");
							}
						}}
						change={Math.max(
							0,
							Math.round(Number(amountReceived || "0") * 100) -
								(subtotal + tax),
						)}
						error={paymentError}
						onAmountChange={setAmountReceived}
						onConfirm={async () => {
							try {
								const result = await handleFinalizeOrder(
									user?.staff_id || "",
									pendingOrderType === "delivery" ? deliveryForm : undefined,
								);
								if (result) {
									executePrint({ ...result, isAutoPrint: true });
								}
							} catch (err) {
								console.error("Order finalization failed:", err);
							}
						}}
						onClose={() => setShowPaymentModal(false)}
					/>
				)}
				{showDeliveryForm && (
					<DeliveryFormModal
						form={deliveryForm}
						selectedDateTime={deliveryDateTime}
						hotspots={hotspotsData}
						drivers={drivers}
						warehouses={warehouses.map((warehouse: any) => ({
							warehouse_id: warehouse.warehouse_id,
							warehouse_name: warehouse.warehouse_name,
						}))}
						onFormChange={setDeliveryForm}
						onDateTimeChange={setDeliveryDateTime}
						onSubmit={(e) => {
							e.preventDefault();
							setDeliveryForm((prev) => ({
								...prev,
								preferred_time: deliveryDateTime?.toISOString(),
								warehouse_id: prev.warehouse_id || selectedWarehouseId || "1",
							}));
							setShowDeliveryForm(false);
							setShowPaymentModal(true);
						}}
						onClose={() => setShowDeliveryForm(false)}
					/>
				)}
				{showVoidModal && (
					<VoidReceiptModal
						searchId={receiptSearchId}
						onSearchChange={setReceiptSearchId}
						onSearch={handleReceiptSearch}
						error={receiptError}
						recentReceipts={recentHistory}
						editData={editReceiptData}
						onSetEditData={setEditReceiptData}
						showInsertSearch={showInsertSearch}
						onToggleInsertSearch={() => setShowInsertSearch(!showInsertSearch)}
						insertQuery={insertQuery}
						onInsertQueryChange={setInsertQuery}
						filteredInsertItems={filteredInsertItems}
						onInsertItem={handleInsertItem}
						onVoid={() => handleVoidReceipt(receiptSearchId)}
						onClose={() => setShowVoidModal(false)}
						taxPercentage={taxPercentage}
						onSelectReceipt={(receipt: any) => {
							setReceiptSearchId(receipt.id);
							setEditReceiptData({
								...receipt,
								original_total: receipt.total_amount,
							});
							setReceiptError("");
						}}
						onPrint={handlePrintReceipt}
					/>
				)}
			</S.POSLayout>
		</DeviceGuard>
	);
}
