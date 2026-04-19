import { useState, useMemo } from "react";
import { useAppSelector } from "../../../app/store";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetSuppliersQuery, Supplier, useGetPurchaseOrdersQuery, useGetSupplierPerformanceQuery } from "../api/supplierApi";

export function useSuppliersPage() {
    const { data: suppliersData, isLoading: suppliersLoading } = useGetSuppliersQuery({ pageNumber: 1, pageSize: 50 });
    const { data: productsData } = useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
    const { data: allPOsData, isLoading: posLoading } = useGetPurchaseOrdersQuery();
    const { data: performanceData } = useGetSupplierPerformanceQuery();
    
    const suppliers = suppliersData?.data || [];
    const products = productsData?.data || [];
    const purchaseOrdersData = allPOsData || [];
    const performanceList = performanceData || [];

    const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Set initial selection once data loads
    useMemo(() => {
        if (!selectedSupplierId && suppliers.length > 0) {
            setSelectedSupplierId(suppliers[0].supplier_id);
        }
    }, [suppliers, selectedSupplierId]);

    const filteredSuppliers = useMemo(() => {
        return suppliers.filter((s: Supplier) => {
            const name = (s.supplier_name || "").toLowerCase();
            const search = (searchQuery || "").toLowerCase();
            return name.includes(search) || String(s.supplier_id).includes(search);
        });
    }, [searchQuery, suppliers]);

    const selectedSupplier = useMemo(() => 
        suppliers.find((s: Supplier) => s.supplier_id === selectedSupplierId) ?? null
    , [selectedSupplierId, suppliers]);

    const selectedPerformance = useMemo(() => 
        performanceList.find((p: any) => p.supplier_id === selectedSupplierId) ?? null
    , [selectedSupplierId, performanceList]);

    const linkedProductsCount = useMemo(() => 
        products.filter((p: any) => p.supplier_id === selectedSupplierId).length
    , [selectedSupplierId, products]);

    const supplierPurchaseOrders = useMemo(() => 
        purchaseOrdersData.filter((po: any) => po.supplier_id === selectedSupplierId)
    , [selectedSupplierId, purchaseOrdersData]);

    return {
        suppliers: filteredSuppliers,
        selectedSupplier,
        selectedPerformance,
        linkedProductsCount,
        purchaseOrders: supplierPurchaseOrders,
        allPurchaseOrders: purchaseOrdersData,
        selectedSupplierId,
        setSelectedSupplierId,
        searchQuery,
        setSearchQuery,
        getLeadTime: (id: number) => performanceList.find((p: any) => p.supplier_id === id)?.avg_delivery_days ?? 0,
        loading: suppliersLoading || posLoading
    };
}
