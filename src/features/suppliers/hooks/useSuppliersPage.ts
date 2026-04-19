import { useState, useMemo } from "react";
import { useAppSelector } from "../../../app/store";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetSuppliersQuery, Supplier, useGetPurchaseOrdersQuery, useGetSupplierPerformanceQuery } from "../api/supplierApi";

export function useSuppliersPage() {
    const { purchaseOrders, performance } = useAppSelector((state) => state.suppliers);
    const { data: suppliersData, isLoading: suppliersLoading } = useGetSuppliersQuery({ pageNumber: 1, pageSize: 50 });
    const { data: productsData } = useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
    const { data: allPOsData, isLoading: posLoading } = useGetPurchaseOrdersQuery();
    const { data: performanceData } = useGetSupplierPerformanceQuery();
    
    const suppliers = suppliersData?.data || [];
    const products = productsData?.data || [];

    const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Set initial selection once data loads
    useMemo(() => {
        if (!selectedSupplierId && suppliers.length > 0) {
            setSelectedSupplierId(suppliers[0].supplier_id);
        }
    }, [suppliers, selectedSupplierId]);

    const filteredSuppliers = useMemo(() => {
        return suppliers.filter((s) => {
            const name = (s.supplier_name || "").toLowerCase();
            const search = (searchQuery || "").toLowerCase();
            return name.includes(search) || String(s.supplier_id).includes(search);
        });
    }, [searchQuery, suppliers]);

    const selectedSupplier = useMemo(() => 
        suppliers.find((s) => s.supplier_id === selectedSupplierId) ?? null
    , [selectedSupplierId, suppliers]);

    const selectedPerformance = useMemo(() => 
        (performanceData || []).find((p: any) => p.supplier_id === selectedSupplierId) ?? null
    , [selectedSupplierId, performanceData]);

    const linkedProductsCount = useMemo(() => 
        products.filter((p) => p.supplier_id === selectedSupplierId).length
    , [selectedSupplierId, products]);

    const supplierPurchaseOrders = useMemo(() => 
        purchaseOrders.filter((po) => po.supplier_id === selectedSupplierId)
    , [selectedSupplierId, purchaseOrders]);

    return {
        suppliers: filteredSuppliers,
        selectedSupplier,
        selectedPerformance,
        linkedProductsCount,
        purchaseOrders: supplierPurchaseOrders,
        allPurchaseOrders: allPOsData || [],
        selectedSupplierId,
        setSelectedSupplierId,
        searchQuery,
        setSearchQuery,
        getLeadTime: (id: number) => (performanceData || []).find((p: any) => p.supplier_id === id)?.lead_time ?? 0,
        loading: suppliersLoading || posLoading
    };
}
