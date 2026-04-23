"use client";

import React, { useMemo, useState } from "react";
import * as S from "./POSTerminalV3.styles";
import { SystemStatusHeaderV3 } from "../components/SystemStatusHeaderV3";
import { OrderTicketV3 } from "../components/OrderTicketV3";
import { ProductCatalogV3 } from "../components/ProductCatalogV3";
import { ActionPanelV3 } from "../components/ActionPanelV3";
import { QuantityModalV3 } from "../components/QuantityModalV3";
import { PaymentModalV3 } from "../components/PaymentModalV3";
import VoidReceiptModal from "../components/VoidReceiptModal";
import { usePOSPageV3 } from "../hooks/usePOSPageV3";
import { useAuth } from "../../../app/auth";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import { Product } from "../../../core/types/inventory";
import { toast } from "sonner";
import OrderTypeModal from "../components/OrderTypeModal";
import DeliveryFormModal from "../components/DeliveryFormModal";
import { useGetDeliveryHotspotsQuery } from "../api/posApi";
import { useGetStaffQuery } from "../../users/api/staffApi";

export default function POSTerminalV3() {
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
		onSuspendOrder,
		handleAddToCart,
		handleFinalizeOrder,
		handleVoidReceipt,
		recentHistory,
		loading,
		productStocks,
		warehouses,
		selectedWarehouseId,
		setSelectedWarehouseId,
	} = usePOSPageV3();

	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [showPaymentModal, setShowPaymentModal] = useState(false);
	const [showOrderTypeModal, setShowOrderTypeModal] = useState(false);
	const [showDeliveryForm, setShowDeliveryForm] = useState(false);
	const [showHistoryModal, setShowHistoryModal] = useState(false);
	const [pendingOrderType, setPendingOrderType] = useState<"instore" | "delivery">("instore");
	const [deliveryDateTime, setDeliveryDateTime] = useState<Date | null>(new Date());
	const [deliveryForm, setDeliveryForm] = useState({
		order_id: "", // uuid
		status: 1, // Default to Requested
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
	const { data: hotspotsData } = useGetDeliveryHotspotsQuery();
	const { data: staffData } = useGetStaffQuery({ pageNumber: 1, pageSize: 100 });

	const drivers = useMemo(
		() =>
			(staffData?.data || [])
				.filter((s: any) => s.staff_type === "driver" || s.staff_type === "logistics")
				.map((s: any) => ({
					staff_id: s.staff_id,
					name: `${s.firstname || s.information?.firstname || ""} ${s.lastname || s.information?.lastname || ""}`.trim() || s.staff_id,
				})),
		[staffData],
	);

	const handleProductSelect = (product: Product) => {
		setSelectedProduct(product);
	};

	const handleQuantityConfirm = (product: Product, quantity: number, warehouseId: string, warehouseName: string) => {
		handleAddToCart(product, quantity, warehouseId, warehouseName);
		setSelectedProduct(null);
	};

	const handleCheckout = () => {
		if (cart.length > 0) {
			setShowOrderTypeModal(true);
		}
	};

	const handlePaymentFinalize = () => {
		handleFinalizeOrder(
			user?.staff_id || "SYSTEM",
			pendingOrderType === "delivery"
				? {
						...deliveryForm,
						order_type: "delivery",
						preferred_time: deliveryDateTime?.toISOString(),
						// Backward compatibility for old labels if needed, or update hook
						recipient: "Delivery Service", 
						phone: "N/A",
						location: deliveryForm.address,
						driver: deliveryForm.driver_id,
				  }
				: { order_type: "instore", warehouse_id: selectedWarehouseId },
		);
		setShowPaymentModal(false);
	};

	const handleOrderTypeSelect = (type: "instore" | "delivery") => {
		setPendingOrderType(type);
		setShowOrderTypeModal(false);
		if (type === "delivery") {
			setShowDeliveryForm(true);
			return;
		}
		setShowPaymentModal(true);
	};

	const handleReceiptSearch = (explicitId?: string) => {
		const receiptId = explicitId ?? receiptSearchId;
		const receipt = recentHistory.find((r: any) => r.id === receiptId);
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
				products.find((p) => p.product_id === item.product_id)?.product_name ||
				`Product #${item.product_id}`,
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
		if (!insertQuery) return [];
		return products
			.filter((p) => p.product_name.toLowerCase().includes(insertQuery.toLowerCase()))
			.slice(0, 10);
	}, [insertQuery, products]);

	const handleInsertItem = (product: Product) => {
		if (!editReceiptData) return;
		const existing = editReceiptData.items.find((i: any) => i.product_id === product.product_id);
		const nextItems = existing
			? editReceiptData.items.map((i: any) =>
					i.product_id === product.product_id ? { ...i, quantity: i.quantity + 1 } : i,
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

	const handlePrintReceipt = () => {
		if (!editReceiptData) {
			toast.error("Select a receipt first");
			return;
		}

		const subtotalAmount = editReceiptData.items.reduce(
			(sum: number, item: any) => sum + item.price * item.quantity,
			0,
		);
		const taxAmount = Math.round(subtotalAmount * (taxPercentage / 100));
		const totalAmount = subtotalAmount + taxAmount + (editReceiptData.delivery_fee || 0);

		const printWindow = window.open("", "_blank", "width=420,height=720");
		if (!printWindow) {
			toast.error("Unable to open print window");
			return;
		}

		const rows = editReceiptData.items
			.map(
				(item: any) => `
					<tr>
						<td>${item.product_name}</td>
						<td style="text-align:center;">${item.quantity}</td>
						<td style="text-align:right;">PHP ${((item.price * item.quantity) / 100).toFixed(2)}</td>
					</tr>`,
			)
			.join("");

		printWindow.document.write(`
			<html>
				<head>
					<title>Void Receipt ${editReceiptData.id}</title>
					<style>
						body { font-family: Arial, sans-serif; padding: 24px; color: #081120; }
						h1, h2, p { margin: 0; }
						.header { margin-bottom: 20px; }
						.badge { display:inline-block; margin-top:8px; padding:6px 10px; background:#081120; color:#fff; font-size:12px; font-weight:700; }
						table { width: 100%; border-collapse: collapse; margin: 20px 0; }
						td, th { padding: 8px 0; border-bottom: 1px solid #dbe4ef; font-size: 12px; }
						.summary div { display:flex; justify-content:space-between; margin-top:8px; font-size:12px; }
						.total { font-weight:700; font-size:16px; margin-top:12px; }
					</style>
				</head>
				<body>
					<div class="header">
						<h1>WareSense POS</h1>
						<p>Receipt No. ${editReceiptData.id}</p>
						<p>Cashier: ${editReceiptData.cashier_id}</p>
						<p>Date: ${new Date(editReceiptData.created_at).toLocaleString()}</p>
						<div class="badge">VOID / REPRINT COPY</div>
					</div>
					<table>
						<thead>
							<tr><th style="text-align:left;">Item</th><th>Qty</th><th style="text-align:right;">Amount</th></tr>
						</thead>
						<tbody>${rows}</tbody>
					</table>
					<div class="summary">
						<div><span>Subtotal</span><span>PHP ${(subtotalAmount / 100).toFixed(2)}</span></div>
						<div><span>Tax</span><span>PHP ${(taxAmount / 100).toFixed(2)}</span></div>
						<div><span>Delivery Fee</span><span>PHP ${((editReceiptData.delivery_fee || 0) / 100).toFixed(2)}</span></div>
						<div class="total"><span>Total</span><span>PHP ${(totalAmount / 100).toFixed(2)}</span></div>
					</div>
				</body>
			</html>
		`);
		printWindow.document.close();
		printWindow.focus();
		printWindow.print();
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

	return (
		<DeviceGuard allowed="any">
			<S.POSLayout>
				<SystemStatusHeaderV3
					cashierName={
						user ? `${user.firstname} ${user.lastname}` : "Unknown Cashier"
					}
					terminalId="WS-TERM-01"
					onLogout={() => logout()}
				/>

				<div className="border-b border-slate-200 bg-white px-8 py-3">
					<label className="mb-2 block text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
						Fulfillment Warehouse
					</label>
					<select
						value={selectedWarehouseId || ""}
						onChange={(e) => setSelectedWarehouseId(e.target.value)}
						className="w-full max-w-sm rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-900 outline-none focus:border-[#1a4677]"
					>
						<option value="">Select warehouse</option>
						{warehouses.map((warehouse: any) => (
							<option key={warehouse.warehouse_id} value={warehouse.warehouse_id}>
								{warehouse.warehouse_name}
							</option>
						))}
					</select>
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
					onOpenHistory={() => setShowHistoryModal(true)}
					cartEmpty={cart.length === 0}
				/>

				{/* Modals */}
				<QuantityModalV3
					product={selectedProduct}
					defaultWarehouseId={selectedWarehouseId || (warehouses[0]?.warehouse_id ? String(warehouses[0].warehouse_id) : undefined)}
					onConfirm={handleQuantityConfirm}
					onClose={() => setSelectedProduct(null)}
				/>

				<PaymentModalV3
					isOpen={showPaymentModal}
					onClose={() => setShowPaymentModal(false)}
					total={total + (pendingOrderType === "delivery" ? deliveryForm.delivery_fee || 0 : 0)}
					onFinalize={handlePaymentFinalize}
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
							setShowDeliveryForm(false);
							setShowPaymentModal(true);
						}}
						onClose={() => setShowDeliveryForm(false)}
					/>
				)}

				{showHistoryModal && (
					<VoidReceiptModal
						searchId={receiptSearchId}
						onSearchChange={setReceiptSearchId}
						onSearch={() => handleReceiptSearch()}
						error={receiptError}
						recentReceipts={recentHistory}
						onSelectReceipt={(receipt) => handleReceiptSearch(receipt.id)}
						editData={editReceiptData}
						onSetEditData={setEditReceiptData}
						showInsertSearch={showInsertSearch}
						onToggleInsertSearch={() => setShowInsertSearch(!showInsertSearch)}
						insertQuery={insertQuery}
						onInsertQueryChange={setInsertQuery}
						filteredInsertItems={filteredInsertItems}
						onInsertItem={handleInsertItem}
						onVoid={handleVoidAndClose}
						onPrint={handlePrintReceipt}
						onClose={() => setShowHistoryModal(false)}
						taxPercentage={taxPercentage}
					/>
				)}
			</S.POSLayout>
		</DeviceGuard>
	);
}
