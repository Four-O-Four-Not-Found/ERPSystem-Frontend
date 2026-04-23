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
	const { user, logout } = useAuth();
	const [activeTab, setActiveTab] = useState<"catalog" | "cart">("catalog");
	const [isMobile, setIsMobile] = useState(false);

	// States required for modal prop binding
	const [deliveryDateTime, setDeliveryDateTime] = useState<Date | null>(
		new Date(),
	);
	const [deliveryForm, setDeliveryForm] = useState({
		recipient: "",
		phone: "",
		location: "",
		distance: "",
		delivery_fee: 0,
		driver: "",
		additional_notes: "",
		warehouse_id: 0,
	});

	const [receiptSearchId, setReceiptSearchId] = useState("");
	const [receiptError, setReceiptError] = useState("");
	const [editReceiptData, setEditReceiptData] = useState<any | null>(null);
	const [showInsertSearch, setShowInsertSearch] = useState(false);
	const [insertQuery, setInsertQuery] = useState("");
	const [showSuggestions, setShowSuggestions] = useState(false);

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
								warehouse_id: prev.warehouse_id || selectedWarehouseId || 0,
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
