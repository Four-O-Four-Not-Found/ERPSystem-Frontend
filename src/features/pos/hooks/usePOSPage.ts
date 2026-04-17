import { useState, useMemo } from "react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { 
    addToCart as addToCartAction, 
    updateCartQuantity, 
    removeFromCart, 
    clearCart,
} from "../redux/posSlice";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetTransactionHistoryQuery } from "../api/posApi";
import { Product } from "../../../core/types/inventory";
import { Order } from "../../../core/types/pos";
import { toast } from "sonner";

export function usePOSPage() {
    const dispatch = useAppDispatch();
    const { data: productsData, isLoading: inventoryLoading } = useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
    const { data: historyData, isLoading: historyLoading } = useGetTransactionHistoryQuery({ pageNumber: 1, pageSize: 20 });
    const { cart, loading: posLoading } = useAppSelector((state) => state.pos);
    const { taxConfiguration } = useAppSelector((state) => state.finance);

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [showOrderTypeModal, setShowOrderTypeModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [pendingOrderType, setPendingOrderType] = useState<"instore" | "delivery" | null>(null);
    const [showDeliveryForm, setShowDeliveryForm] = useState(false);
    const [amountReceived, setAmountReceived] = useState("");
    const [paymentError, setPaymentError] = useState("");
    const [showVoidModal, setShowVoidModal] = useState(false);

    const products = productsData?.data || [];

    // Derived values
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * (taxConfiguration.percentage / 100));

    const filteredProducts = useMemo(() => {
        return products.filter((p: Product) => {
            const productName = (p.product_name || "").toLowerCase();
            const sku = (p.sku || "").toLowerCase();
            const category = (p.category || "").toLowerCase();
            const search = (searchQuery || "").toLowerCase();
            const selected = (selectedCategory || "all").toLowerCase();

            const m = productName.includes(search) || sku.includes(search);
            const c = selected === "all" || category === selected;
            return m && c;
        });
    }, [products, searchQuery, selectedCategory]);

    const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((p: Product) => p.category)))], [products]);

    // Handlers
    const handleAddToCart = (product: Product) => {
        const available = getAvailableStocks(product.product_id);
        if (available <= 0) {
            toast.error("Item out of stock!");
            return;
        }

        dispatch(addToCartAction({
            product_id: product.product_id,
            sku: product.sku,
            product_name: product.product_name,
            price: product.price,
            quantity: 1
        }));
    };

    const getAvailableStocks = (productId: number) => {
        const product = products.find((p: Product) => p.product_id === productId);
        const inCart = cart.find(i => i.product_id === productId)?.quantity || 0;
        return (product?.stocks || 0) - inCart;
    };

    const handleCheckout = () => {
        if (cart.length === 0) {
            toast.error("Cart is empty");
            return;
        }
        setShowOrderTypeModal(true);
    };

    const handleSelectOrderType = (type: "instore" | "delivery") => {
        setShowOrderTypeModal(false);
        if (type === "instore") {
            setPendingOrderType("instore");
            setShowPaymentModal(true);
        } else {
            setShowDeliveryForm(true);
        }
    };

    const handleFinalizeOrder = async (cashierId: string) => {
        if (!pendingOrderType) return;

        // Transaction creation will be refactored to mutations in Phase 4
        toast.info("Finalizing transaction...");
        setShowPaymentModal(false);
        dispatch(clearCart());
        toast.success("Order completed successfully");
    };

    return {
        products: filteredProducts,
        categories,
        cart,
        subtotal,
        tax,
        taxPercentage: taxConfiguration.percentage,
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
        setPaymentError,
        showVoidModal,
        setShowVoidModal,
        handleAddToCart,
        getAvailableStocks,
        handleCheckout,
        handleSelectOrderType,
        handleFinalizeOrder,
        onUpdateQuantity: (id: number, delta: number) => dispatch(updateCartQuantity({ product_id: id, delta })),
        onRemoveItem: (id: number) => dispatch(removeFromCart(id)),
        onClearCart: () => dispatch(clearCart()),
        recentHistory: historyData?.data.map((o: any) => ({ ...o, id: o.order_id })) || [],
        loading: inventoryLoading || posLoading || historyLoading,
        error: null,
    };
}
