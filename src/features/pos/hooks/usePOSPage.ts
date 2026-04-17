import { useState, useMemo } from "react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { 
    addToCart as addToCartAction, 
    updateCartQuantity, 
    removeFromCart, 
    clearCart,
    createTransactionAction,
} from "../redux/posSlice";
import { Product } from "../../../core/types/inventory";
import { Order, OrderItem } from "../../../core/types/pos";
import { toast } from "sonner";

export function usePOSPage() {
    const dispatch = useAppDispatch();
    const { products } = useAppSelector((state) => state.inventory);
    const { cart, orders, loading, error } = useAppSelector((state) => state.pos);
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

    // Derived values
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * (taxConfiguration.percentage / 100));

    const filteredProducts = useMemo(() => {
        return products.filter((p) => {
            const m = p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      p.sku.toLowerCase().includes(searchQuery.toLowerCase());
            const c = selectedCategory === "all" || p.category.toLowerCase() === selectedCategory.toLowerCase();
            return m && c;
        });
    }, [products, searchQuery, selectedCategory]);

    const categories = useMemo(() => ["All", ...Array.from(new Set(products.map(p => p.category)))], [products]);

    // Handlers
    const handleAddToCart = (product: Product) => {
        dispatch(addToCartAction({
            product_id: product.product_id,
            sku: product.sku,
            product_name: product.product_name,
            price: product.price,
            quantity: 1
        }));
    };

    const getAvailableStocks = (productId: number) => {
        const product = products.find(p => p.product_id === productId);
        const inCart = cart.find(i => i.product_id === productId)?.quantity || 0;
        return (product?.stocks || 0) - inCart;
    };

    const handleCheckout = () => {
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

        const order: Partial<Order> = {
            order_type: pendingOrderType,
            date_time: new Date().toISOString(),
            cashier_id: cashierId,
            subtotal: subtotal,
            tax_amount: tax,
            delivery_fee: 0, // Should be updated if delivery
            total_amount: subtotal + tax,
            is_void: false,
            order_items: cart.map(i => ({
                product_id: i.product_id,
                quantity: i.quantity,
                unit_price: i.price
            }))
        };

        try {
            await dispatch(createTransactionAction(order)).unwrap();
            setShowPaymentModal(false);
            toast.success("Order completed successfully");
        } catch (err: any) {
            toast.error(err.message || "Failed to complete order");
        }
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
        loading,
        error,
    };
}
