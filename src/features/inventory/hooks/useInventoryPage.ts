import { useState, useMemo, useEffect } from "react";
import { useAppSelector, useAppDispatch } from "../../../app/store";
import { fetchProducts, saveProducts, setProducts, setHistory, setRestockRequests } from "../redux/inventorySlice";
import { Product, ProductStatus, RestockRequest, InventoryHistoryEntry } from "../../../core/types/inventory";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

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
  const { products, history, restockRequests } = useAppSelector((state) => state.inventory);
  const { suppliers } = useAppSelector((state) => state.suppliers);
  const { staffs } = useAppSelector((state) => state.users);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState(defaultProductForm);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const m = p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const s = statusFilter === "all" || p.status === statusFilter;
      return m && s;
    });
  }, [products, searchQuery, statusFilter]);

  const handleSaveProduct = () => {
    if (!productForm.sku || !productForm.product_name || !productForm.price) {
        toast.error("Please fill in all required fields");
        return;
    }

    const nextProductId = editingTarget ? editingTarget.product_id : Math.max(0, ...products.map((i) => i.product_id)) + 1;
    const nextProduct: Product = {
      product_id: nextProductId,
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

    let newProducts;
    if (editingTarget) {
      newProducts = products.map((i) => i.product_id === editingTarget.product_id ? nextProduct : i);
    } else {
      newProducts = [...products, nextProduct];
    }

    dispatch(saveProducts(newProducts));
    setIsProductModalOpen(false);
    setProductForm(defaultProductForm);
    setEditingTarget(null);
    toast.success(editingTarget ? "Product updated" : "Product added");
  };

  const openAddModal = () => {
    setEditingTarget(null);
    setProductForm({ ...defaultProductForm, added_by: staffs[0]?.staff_id ?? "" });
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

  return {
    products,
    filteredProducts,
    history,
    restockRequests,
    suppliers,
    staffs,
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
  };
}
