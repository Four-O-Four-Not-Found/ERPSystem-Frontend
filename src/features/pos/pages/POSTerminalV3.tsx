import React, { useState } from 'react';
import * as S from './POSTerminalV3.styles';
import { SystemStatusHeaderV3 } from '../components/SystemStatusHeaderV3';
import { OrderTicketV3 } from '../components/OrderTicketV3';
import { ProductCatalogV3 } from '../components/ProductCatalogV3';
import { ActionPanelV3 } from '../components/ActionPanelV3';
import { QuantityModalV3 } from '../components/QuantityModalV3';
import { PaymentModalV3 } from '../components/PaymentModalV3';
import { SuspendedOrdersModalV3 } from '../components/SuspendedOrdersModalV3';
import { usePOSPageV3 } from '../hooks/usePOSPageV3';
import { useAuth } from '../../../app/auth';
import DeviceGuard from '../../../app/components/layout/DeviceGuard';
import { Product } from '../../../core/types/inventory';

export default function POSTerminalV3() {
    const { user } = useAuth();
    const {
        products,
        categories,
        cart,
        suspendedOrders,
        subtotal,
        tax,
        total,
        onUpdateQuantity,
        onRemoveItem,
        onClearCart,
        onSuspendOrder,
        onResumeOrder,
        onRemoveSuspended,
        handleAddToCart,
        handleFinalizeOrder,
        loading
    } = usePOSPageV3();

    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showSuspendedModal, setShowSuspendedModal] = useState(false);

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

    return (
        <DeviceGuard allowed="any">
            <S.POSLayout>
                <SystemStatusHeaderV3 
                    cashierName={user?.full_name || "Unknown Cashier"} 
                    terminalId="WS-TERM-01"
                />

                <S.MainContent>
                    <OrderTicketV3 
                        items={cart}
                        subtotal={subtotal}
                        tax={tax}
                        total={total}
                        onUpdateQuantity={onUpdateQuantity}
                        onRemoveItem={onRemoveItem}
                    />

                    <ProductCatalogV3 
                        products={products}
                        categories={categories}
                        onSelectProduct={handleProductSelect}
                    />
                </S.MainContent>

                <ActionPanelV3 
                    onCheckout={handleCheckout}
                    onSuspend={onSuspendOrder}
                    onClear={onClearCart}
                    onOpenHistory={() => setShowSuspendedModal(true)}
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

                <SuspendedOrdersModalV3 
                    isOpen={showSuspendedModal}
                    orders={suspendedOrders}
                    onClose={() => setShowSuspendedModal(false)}
                    onResume={(id) => {
                        onResumeOrder(id);
                        setShowSuspendedModal(false);
                    }}
                    onRemove={onRemoveSuspended}
                />
            </S.POSLayout>
        </DeviceGuard>
    );
}
