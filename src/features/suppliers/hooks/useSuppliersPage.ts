import { useState, useMemo } from "react";
import { useAppSelector } from "../../../app/store";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";

export function useSuppliersPage() {
    const { suppliers, purchaseOrders, performance } = useAppSelector((state) => state.suppliers);
    const { data: productsData } = useGetProductsQuery({ pageNumber: 1, pageSize: 200 });
    const products = productsData?.data || [];

    const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(suppliers[0]?.supplier_id ?? null);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredSuppliers = useMemo(() => {
        return suppliers.filter((s) => 
            s.supplier_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            String(s.supplier_id).includes(searchQuery)
        );
    }, [searchQuery, suppliers]);

    const selectedSupplier = useMemo(() => 
        suppliers.find((s) => s.supplier_id === selectedSupplierId) ?? null
    , [selectedSupplierId, suppliers]);

    const selectedPerformance = useMemo(() => 
        performance.find((p) => p.supplier_id === selectedSupplierId) ?? null
    , [selectedSupplierId, performance]);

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
        selectedSupplierId,
        setSelectedSupplierId,
        searchQuery,
        setSearchQuery,
        getLeadTime: (id: number) => performance.find(p => p.supplier_id === id)?.lead_time ?? 0
    };
}
