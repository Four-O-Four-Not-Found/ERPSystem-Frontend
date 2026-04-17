import { useState, useMemo } from "react";
import { useAppSelector } from "../../../app/store";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetSuppliersQuery, Supplier } from "../api/supplierApi";

export function useSuppliersPage() {
    const { purchaseOrders, performance } = useAppSelector((state) => state.suppliers);
    const { data: suppliersData, isLoading: suppliersLoading } = useGetSuppliersQuery({ pageNumber: 1, pageSize: 50 });
    const { data: productsData } = useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
    
    const suppliers = suppliersData?.data || [];
    const products = productsData?.data || [];

    const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Set initial selection once data loads
    useMemo(() => {
        if (!selectedSupplierId && suppliers.length > 0) {
            setSelectedSupplierId(suppliers[0].supplierId);
        }
    }, [suppliers, selectedSupplierId]);

    const filteredSuppliers = useMemo(() => {
        return suppliers.filter((s) => {
            const name = (s.supplierName || "").toLowerCase();
            const search = (searchQuery || "").toLowerCase();
            return name.includes(search) || String(s.supplierId).includes(search);
        });
    }, [searchQuery, suppliers]);

    const selectedSupplier = useMemo(() => 
        suppliers.find((s) => s.supplierId === selectedSupplierId) ?? null
    , [selectedSupplierId, suppliers]);

    const selectedPerformance = useMemo(() => 
        performance.find((p) => p.supplier_id === selectedSupplierId) ?? null
    , [selectedSupplierId, performance]);

    const linkedProductsCount = useMemo(() => 
        products.filter((p) => p.supplierId === selectedSupplierId).length
    , [selectedSupplierId, products]);

    const supplierPurchaseOrders = useMemo(() => 
        purchaseOrders.filter((po) => po.supplierId === selectedSupplierId)
    , [selectedSupplierId, purchaseOrders]);

    return {
        suppliers: filteredSuppliers,
        selectedSupplier,
        selectedPerformance,
        linkedProductsCount,
        purchaseOrders: supplierPurchaseOrders,
        selectedSupplierId,
        setSelectedSupplierId,
        searchQuery,
        setSearchQuery,
        getLeadTime: (id: number) => performance.find(p => p.supplier_id === id)?.lead_time ?? 0
    };
}
