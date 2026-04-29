"use client";

import React, { useMemo, useState } from "react";
import { faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as S from "./POSTerminalV3.styles";
import { SystemStatusHeaderV3 } from "../components/SystemStatusHeaderV3";
import { OrderTicketV3 } from "../components/OrderTicketV3";
import { ProductCatalogV3 } from "../components/ProductCatalogV3";
import { ActionPanelV3 } from "../components/ActionPanelV3";
import { QuantityModalV3 } from "../components/QuantityModalV3";
import { PaymentModalV3 } from "../components/PaymentModalV3";
import { useNavigate } from "react-router";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import { Product } from "../../../core/types/inventory";
import { toast } from "sonner";
import { useAuth } from "@/app/auth";
import { POSPaymentDetails, usePOSPageV3 } from "../hooks/usePOSPageV3";
import OrderTypeModal from "../components/OrderTypeModal";
import DeliveryFormModal from "../components/DeliveryFormModal";
import { useGetDeliveryHotspotsQuery } from "../api/posApi";
import { useGetStaffQuery } from "../../users/api/staffApi";
import { useCreateUserLogMutation } from "../../users/api/userLogApi";

export default function POSTerminalV3() {
	const navigate = useNavigate();
	const { user, logout } = useAuth();
	const {
		products,
		categories,
		cart,
		subtotal,
		tax,
		total,
		taxPercentage,
		onUpdateQuantity,
		onRemoveItem,
		onClearCart,
		clearCart,
		onSuspendOrder,
		handleAddToCart,
		handleFinalizeOrder,
		handleVoidReceipt,
		transactions,
		loading,
		productStocks,
		warehouses,
		selectedWarehouseId,
		setSelectedWarehouseId,
		filters,
		setFilters,
		showHistoryModal,
		setShowHistoryModal,
		amountGiven,
		setAmountGiven,
		setPaymentMethod,
	} = usePOSPageV3();

	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [showPaymentModal, setShowPaymentModal] = useState(false);
	const [showOrderTypeModal, setShowOrderTypeModal] = useState(false);
	const [showDeliveryForm, setShowDeliveryForm] = useState(false);
	const [pendingOrderType, setPendingOrderType] = useState<
		"instore" | "delivery"
	>("instore");
	const [deliveryDateTime, setDeliveryDateTime] = useState<Date | null>(
		new Date(),
	);
	const [deliveryForm, setDeliveryForm] = useState({
		order_id: "", // uuid
		status: 1, // Default to Requested
		address: "",
		barangay: "",
		purok: "",
		driver_id: "",
		delivery_fee: 0,
		warehouse_id: selectedWarehouseId || "1",
		recipient: "",
		phone: "",
	});
	const [receiptSearchId, setReceiptSearchId] = useState("");
	const [receiptError, setReceiptError] = useState("");
	const [editReceiptData, setEditReceiptData] = useState<any | null>(null);
	const [showInsertSearch, setShowInsertSearch] = useState(false);
	const [insertQuery, setInsertQuery] = useState("");
	const { data: staffData } = useGetStaffQuery({
		pageNumber: 1,
		pageSize: 100,
	});
	const [createUserLog] = useCreateUserLogMutation();

	const cashierDisplayName = useMemo(() => {
		if (!user) return "Unknown Cashier";
		const fName = user.firstname || "";
		const lName = user.lastname || "";
		const fullName = `${fName} ${lName}`.trim();
		return fullName || user.username;
	}, [user]);

	const drivers = useMemo(
		() =>
			(staffData?.data || [])
				.filter(
					(s: any) => s.staff_type === "driver" || s.staff_type === "logistics",
				)
				.map((s: any) => ({
					staff_id: s.staff_id,
					name: (() => {
						const fName = s.firstname || s.information?.firstname || "";
						const lName = s.lastname || s.information?.lastname || "";
						const fullName = `${fName} ${lName}`.trim();
						return fullName || s.username || s.login_identifier || s.staff_id;
					})(),
				})),
		[staffData],
	);

	const handleProductSelect = (product: Product) => {
		setSelectedProduct(product);
	};

	const handleQuantityConfirm = (
		product: Product,
		quantity: number,
		warehouseId: string,
		warehouseName: string,
	) => {
		handleAddToCart(product, quantity, warehouseId, warehouseName);
		setSelectedProduct(null);
	};

	const handleCheckout = () => {
		if (cart.length > 0) {
			setShowOrderTypeModal(true);
		}
	};

	const handlePaymentFinalize = async (payment: POSPaymentDetails) => {
		try {
			const result = await handleFinalizeOrder(
				user?.staff_id || "SYSTEM",
				pendingOrderType === "delivery"
					? {
							...deliveryForm,
							order_type: "delivery",
							preferred_time: deliveryDateTime?.toISOString(),
							recipient: deliveryForm.recipient,
							phone: deliveryForm.phone,
							location: deliveryForm.address,
							driver: deliveryForm.driver_id,
						}
					: { order_type: "instore", warehouse_id: selectedWarehouseId },
				payment,
			);

			if (result) {
				// Close modal immediately to prevent print dialog from blocking UI
				setShowPaymentModal(false);

				// Normalize items for printing - Fallback to current cart if result items are empty
				const itemsToPrint =
					result.order_items && result.order_items.length > 0
						? result.order_items.map((item: any) => ({
								product_name: item.product_name || "Unknown Product",
								quantity: item.quantity,
								price: item.unit_price,
							}))
						: cart.map((item: any) => ({
								product_name: item.product_name,
								quantity: item.quantity,
								price: item.price,
							}));

				const printData = {
					...result,
					items: itemsToPrint,
					subtotal: result.subtotal || subtotal,
					tax_amount: result.tax_amount || tax,
					total_amount:
						result.total_amount ||
						total +
							(pendingOrderType === "delivery" ? deliveryForm.delivery_fee : 0),
					delivery_fee:
						result.delivery_fee ||
						(pendingOrderType === "delivery" ? deliveryForm.delivery_fee : 0),
					isAutoPrint: true,
				};
				executePrint(printData);

				// Ensure cart is cleared and form is reset for next transaction
				clearCart();
				setDeliveryForm({
					order_id: "",
					status: 1,
					address: "",
					barangay: "",
					purok: "",
					driver_id: "",
					delivery_fee: 0,
					warehouse_id: selectedWarehouseId || "1",
					recipient: "",
					phone: "",
				});
				setDeliveryDateTime(new Date());
			}
		} catch (err) {
			console.error("Order finalization failed:", err);
			setShowPaymentModal(false);
		}
	};

	const handleOrderTypeSelect = (type: "instore" | "delivery") => {
		setPendingOrderType(type);
		setShowOrderTypeModal(false);
		if (type === "delivery") {
			setShowDeliveryForm(true);
			return;
		}
		setPaymentMethod("cash");
		setShowPaymentModal(true);
	};

	const handleReceiptSearch = (explicitId?: string) => {
		const receiptId = explicitId ?? receiptSearchId;
		const receipt = transactions.find((r: any) => r.id === receiptId);
		if (!receipt) {
			setReceiptError("Receipt not found");
			setEditReceiptData(null);
			return;
		}

		const normalizedItems = (receipt.order_items || []).map((item: any) => ({
			product_id: item.product_id,
			quantity: item.quantity,
			price: item.unit_price,
			product_name:
				item.product?.product_name ||
				item.product_name ||
				products.find((p: any) => p.product_id === item.product_id)
					?.product_name ||
				"Unknown Product",
		}));

		setReceiptSearchId(receipt.id);
		setEditReceiptData({
			...receipt,
			items: normalizedItems,
			original_total: receipt.total_amount,
			delivery_fee: receipt.delivery_fee || 0,
		});
		setReceiptError("");
	};

	const filteredInsertItems = useMemo(() => {
		if (!insertQuery) return products.slice(0, 10);
		return products
			.filter((p: any) =>
				p.product_name.toLowerCase().includes(insertQuery.toLowerCase()),
			)
			.slice(0, 10);
	}, [insertQuery, products]);

	const handleInsertItem = (product: Product) => {
		if (!editReceiptData) return;
		const existing = editReceiptData.items.find(
			(i: any) => i.product_id === product.product_id,
		);
		const nextItems = existing
			? editReceiptData.items.map((i: any) =>
					i.product_id === product.product_id
						? { ...i, quantity: i.quantity + 1 }
						: i,
				)
			: [
					...editReceiptData.items,
					{
						product_id: product.product_id,
						product_name: product.product_name,
						price: product.price,
						quantity: 1,
					},
				];

		setEditReceiptData({ ...editReceiptData, items: nextItems });
		setShowInsertSearch(false);
		setInsertQuery("");
	};

	const executePrint = (data: any) => {
		const subtotalAmount =
			data.subtotal ??
			data.items.reduce(
				(sum: number, item: any) => sum + item.price * item.quantity,
				0,
			);
		const taxAmount =
			data.tax_amount ?? Math.round(subtotalAmount * (taxPercentage / 100));
		const totalAmount =
			data.total_amount ??
			subtotalAmount + taxAmount + (data.delivery_fee || 0);

		const printWindow = window.open("", "_blank", "width=400,height=600");
		if (!printWindow) {
			toast.error("Unable to open print window");
			return;
		}

		const rows = data.items
			.map(
				(item: any) => `
					<tr>
						<td style="padding: 4px 0;">${item.product_name}</td>
						<td style="text-align:center; padding: 4px 0;">${item.quantity}</td>
						<td style="text-align:right; padding: 4px 0;">${(item.price * item.quantity).toFixed(2)}</td>
					</tr>`,
			)
			.join("");

		printWindow.document.write(`
			<html>
				<head>
					<title>Receipt ${data.id || data.order_id}</title>
					<style>
						@page { size: 80mm auto; margin: 0; }
						body { 
							width: 76mm; 
							margin: 0 auto; 
							font-family: 'Courier New', Courier, monospace; 
							padding: 4mm 1mm;
							color: #000;
							font-size: 11px;
							line-height: 1.2;
						}
						.center { text-align: center; }
						.header { margin-bottom: 15px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
						.header h1 { font-size: 18px; margin: 0 0 5px 0; text-transform: uppercase; }
						.header p { margin: 2px 0; font-size: 10px; }
						table { width: 100%; border-collapse: collapse; margin: 10px 0; }
						th { border-bottom: 1px solid #000; padding: 5px 0; font-size: 10px; text-align: left; }
						.footer { margin-top: 15px; border-top: 1px dashed #000; padding-top: 10px; font-size: 10px; }
						.summary { margin-top: 10px; }
						.summary div { display: flex; justify-content: space-between; margin-bottom: 3px; }
						.total { font-size: 14px; font-weight: bold; margin-top: 5px; border-top: 1px double #000; padding-top: 5px; }
						.badge { display: block; margin: 10px auto; padding: 4px; border: 1px solid #000; font-weight: bold; font-size: 10px; }
					</style>
				</head>
				<body>
					<div class="header center">
						<h1>WareSense</h1>
						<p>INVENTORY & POS SYSTEM</p>
						<p>${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</p>
						<p>Receipt No: ${data.id || data.order_id}</p>
						<p>Cashier: ${data.cashier_name || cashierDisplayName}</p>
						${data.isAutoPrint ? "" : '<div class="badge">REPRINT COPY</div>'}
					</div>
					<table>
						<thead>
							<tr>
								<th style="width: 50%;">ITEM</th>
								<th style="width: 15%; text-align: center;">QTY</th>
								<th style="width: 35%; text-align: right;">AMT</th>
							</tr>
						</thead>
						<tbody>${rows}</tbody>
					</table>
						<div style="margin-top: 10px; border-top: 1px solid #eee; padding-top: 10px;">
							<div><span>Subtotal</span><span>₱ ${subtotalAmount.toFixed(2)}</span></div>
							<div><span>Tax (${taxPercentage}%)</span><span>₱ ${taxAmount.toFixed(2)}</span></div>
							${data.delivery_fee ? `<div><span>Delivery Fee</span><span>₱ ${data.delivery_fee.toFixed(2)}</span></div>` : ""}
							<div class="total"><span>TOTAL</span><span>₱ ${totalAmount.toFixed(2)}</span></div>
						</div>
					<div class="footer center">
						<p>Thank you for shopping with us!</p>
						<p>Please keep this receipt for your records.</p>
					</div>
					<script>
						window.onload = function() {
							window.print();
							// Optional: window.close(); // Automatically close after printing dialog starts
						};
					</script>
				</body>
			</html>
		`);
		printWindow.document.close();
		printWindow.focus();
	};

	const handlePrintReceipt = () => {
		if (!editReceiptData) {
			toast.error("Select a receipt first");
			return;
		}
		executePrint(editReceiptData);
	};

	const handleVoidAndClose = async () => {
		if (!receiptSearchId) {
			toast.error("Select a receipt first");
			return;
		}
		try {
			await handleVoidReceipt(receiptSearchId);
			setShowHistoryModal(false);
		} catch {}
	};

	const handleTimeOut = async () => {
		try {
			await createUserLog({ type: "time_out" }).unwrap();
			toast.success("Shift ended. Logging out...");
			setTimeout(() => logout(), 1000);
		} catch (err) {
			console.error("Time out failed:", err);
			// Still logout as a fallback
			logout();
		}
	};

	return (
		<DeviceGuard allowed="any">
			<S.POSLayout>
				<SystemStatusHeaderV3
					cashierName={cashierDisplayName}
					terminalId="WS-TERM-01"
					onLogout={() => logout()}
					onTimeOut={handleTimeOut}
				/>

				<div className="border-b border-slate-200 bg-white px-8 py-3">
					<div className="flex items-end gap-4 max-w-2xl">
						<div className="flex-1">
							<label className="mb-2 block text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
								Fulfillment Warehouse
							</label>
							<select
								value={selectedWarehouseId || ""}
								onChange={(e) => setSelectedWarehouseId(e.target.value)}
								className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-900 outline-none focus:border-[#1a4677]"
							>
								<option value="">Select warehouse</option>
								{warehouses.map((warehouse: any) => (
									<option
										key={warehouse.warehouse_id}
										value={warehouse.warehouse_id}
									>
										{warehouse.warehouse_name}
									</option>
								))}
							</select>
						</div>
						<button
							onClick={() => navigate("/pos-history")}
							className="h-[46px] px-6 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all border border-blue-100 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest mb-0.5"
						>
							<FontAwesomeIcon
								icon={faRotateLeft}
								style={{ fontSize: "16px" }}
							/>
							<span>History</span>
						</button>
					</div>
				</div>

				<S.MainContent>
					<ProductCatalogV3
						products={products}
						categories={categories}
						onSelectProduct={handleProductSelect}
						productStocks={productStocks}
					/>

					<OrderTicketV3
						items={cart}
						subtotal={subtotal}
						tax={tax}
						total={total}
						onUpdateQuantity={onUpdateQuantity}
						onRemoveItem={onRemoveItem}
					/>
				</S.MainContent>

				<ActionPanelV3
					onCheckout={handleCheckout}
					onSuspend={onSuspendOrder}
					onClear={onClearCart}
					cartEmpty={cart.length === 0}
				/>

				{/* Modals */}
				<QuantityModalV3
					product={selectedProduct}
					defaultWarehouseId={
						selectedWarehouseId ||
						(warehouses[0]?.warehouse_id
							? String(warehouses[0].warehouse_id)
							: undefined)
					}
					onConfirm={handleQuantityConfirm}
					onClose={() => setSelectedProduct(null)}
				/>

				<PaymentModalV3
					isOpen={showPaymentModal}
					onClose={() => setShowPaymentModal(false)}
					total={
						total +
						(pendingOrderType === "delivery"
							? deliveryForm.delivery_fee || 0
							: 0)
					}
					amountGiven={amountGiven}
					onAmountGivenChange={setAmountGiven}
					onFinalize={(payment) => handlePaymentFinalize(payment)}
					isLoading={loading}
				/>

				{showOrderTypeModal && (
					<OrderTypeModal
						onSelect={handleOrderTypeSelect}
						onClose={() => setShowOrderTypeModal(false)}
					/>
				)}

				{showDeliveryForm && (
					<DeliveryFormModal
						form={deliveryForm}
						selectedDateTime={deliveryDateTime}
						drivers={drivers}
						warehouses={warehouses.map((warehouse: any) => ({
							warehouse_id: warehouse.warehouse_id,
							warehouse_name: warehouse.warehouse_name,
						}))}
						onFormChange={setDeliveryForm}
						onDateTimeChange={setDeliveryDateTime}
						onSubmit={(e) => {
							e.preventDefault();
							setShowDeliveryForm(false);
							setShowPaymentModal(true);
						}}
						onClose={() => setShowDeliveryForm(false)}
					/>
				)}
			</S.POSLayout>
		</DeviceGuard>
	);
}
