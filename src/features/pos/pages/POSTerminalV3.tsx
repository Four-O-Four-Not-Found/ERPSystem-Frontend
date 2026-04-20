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
	} = usePOSPageV3();

	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [showPaymentModal, setShowPaymentModal] = useState(false);
	const [showHistoryModal, setShowHistoryModal] = useState(false);
	const [receiptSearchId, setReceiptSearchId] = useState("");
	const [receiptError, setReceiptError] = useState("");
	const [editReceiptData, setEditReceiptData] = useState<any | null>(null);
	const [showInsertSearch, setShowInsertSearch] = useState(false);
	const [insertQuery, setInsertQuery] = useState("");

	const handleProductSelect = (product: Product) => {
		setSelectedProduct(product);
	};

	const handleQuantityConfirm = (product: Product, quantity: number) => {
		handleAddToCart(product, quantity);
		setSelectedProduct(null);
	};

	const handleCheckout = () => {
		if (cart.length > 0) {
			setShowPaymentModal(true);
		}
	};

	const handlePaymentFinalize = () => {
		handleFinalizeOrder(user?.staff_id || "SYSTEM");
		setShowPaymentModal(false);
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
			sku:
				item.product?.sku ||
				item.sku ||
				products.find((p) => p.product_id === item.product_id)?.sku ||
				"",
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
						sku: product.sku,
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

				<S.MainContent>
					<ProductCatalogV3
						products={products}
						categories={categories}
						onSelectProduct={handleProductSelect}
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
					onConfirm={handleQuantityConfirm}
					onClose={() => setSelectedProduct(null)}
				/>

				<PaymentModalV3
					isOpen={showPaymentModal}
					onClose={() => setShowPaymentModal(false)}
					total={total}
					onFinalize={handlePaymentFinalize}
				/>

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
