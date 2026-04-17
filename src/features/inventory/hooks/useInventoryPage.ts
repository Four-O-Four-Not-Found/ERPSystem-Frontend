import { useState, useMemo, useEffect } from "react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { fetchProducts, addProduct, updateProductAction, setHistory, setRestockRequests } from "../redux/inventorySlice";
import { fetchSuppliers, restockFromSupplierAction } from "../../suppliers/redux/supplierSlice";
import { Product, ProductStatus, RestockRequest, InventoryHistoryEntry } from "../../../core/types/inventory";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";

const defaultProductForm = {
  product_id: "",
  sku: "",
  product_name: "",
  category: "",
  stocks: "",
  stock_maximum: "",
  status: "in_stock" as ProductStatus,
  price: "",
  added_by: "",
  supplier_id: "",
};

export function useInventoryPage() {
  const dispatch = useAppDispatch();
  const { products, history, restockRequests, loading, error } = useAppSelector((state) => state.inventory);
  const { suppliers } = useAppSelector((state) => state.suppliers);
  const { users } = useAppSelector((state) => state.users);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState(defaultProductForm);

  // Restock feature
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [restockTarget, setRestockTarget] = useState<Product | null>(null);

  useEffect(() => {
    dispatch(fetchProducts({ pageNumber: 1, pageSize: 50 }));
    dispatch(fetchSuppliers({ pageNumber: 1, pageSize: 100 }));
  }, [dispatch]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const m = p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const s = statusFilter === "all" || p.status === statusFilter;
      return m && s;
    });
  }, [products, searchQuery, statusFilter]);

  const handleSaveProduct = async () => {
    if (!productForm.sku || !productForm.product_name || !productForm.price) {
        toast.error("Please fill in all required fields");
        return;
    }

    const productPayload: Partial<Product> = {
      sku: productForm.sku.trim().toUpperCase(),
      product_name: productForm.product_name.trim(),
      category: productForm.category.trim(),
      stocks: Number(productForm.stocks),
      stock_maximum: Number(productForm.stock_maximum),
      status: productForm.status,
      price: Number(productForm.price),
      added_by: productForm.added_by,
      supplier_id: productForm.supplier_id ? Number(productForm.supplier_id) : null,
    };

    try {
        if (editingTarget) {
            await dispatch(updateProductAction({ 
                id: editingTarget.product_id, 
                product: productPayload 
            })).unwrap();
            toast.success("Product updated");
        } else {
            await dispatch(addProduct(productPayload)).unwrap();
            toast.success("Product added");
        }

        setIsProductModalOpen(false);
        setProductForm(defaultProductForm);
        setEditingTarget(null);
    } catch (err: any) {
        toast.error(err.message || "Failed to save product");
    }
  };

  const handleRestock = async (data: { supplierId: number; quantity: number; unitCost: number }) => {
    if (!restockTarget) return;

    try {
        const result = await dispatch(restockFromSupplierAction({
            supplierId: data.supplierId,
            request: {
                adminId: "00000000-0000-0000-0000-000000000000", // Placeholder for now
                estimatedCost: data.quantity * data.unitCost,
                items: [{
                    productId: restockTarget.product_id,
                    quantity: data.quantity,
                    unitCost: data.unitCost
                }]
            }
        })).unwrap();

        toast.success(`Restock order sent! SMS Status: ${result.smsStatus}`);
        setIsRestockModalOpen(false);
        setRestockTarget(null);
    } catch (err: any) {
        toast.error(err.message || "Failed to send restock order");
    }
  };

  const handleExportPDF = async () => {
    try {
        await exportService.exportInventoryToPDF(filteredProducts);
        toast.success("Inventory report exported successfully");
    } catch (err: any) {
        toast.error("Failed to export inventory report");
    }
  };

  const openAddModal = () => {
    setEditingTarget(null);
    setProductForm({ ...defaultProductForm, added_by: users[0]?.staff_id ?? "" });
    setIsProductModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingTarget(p);
    setProductForm({
      product_id: String(p.product_id),
      sku: p.sku,
      product_name: p.product_name,
      category: p.category,
      stocks: String(p.stocks),
      stock_maximum: String(p.stock_maximum),
      status: p.status,
      price: String(p.price),
      added_by: p.added_by,
      supplier_id: p.supplier_id ? String(p.supplier_id) : "",
    });
    setIsProductModalOpen(true);
  };

  const openRestockModal = (p: Product) => {
    setRestockTarget(p);
    setIsRestockModalOpen(true);
  };

  return {
    products,
    filteredProducts,
    history,
    restockRequests,
    suppliers,
    users,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    isProductModalOpen,
    setIsProductModalOpen,
    productForm,
    setProductForm,
    editingTarget,
    handleSaveProduct,
    openAddModal,
    openEditModal,
    isRestockModalOpen,
    setIsRestockModalOpen,
    restockTarget,
    openRestockModal,
    handleRestock,
    handleExportPDF,
    loading,
    error,
  };
}
