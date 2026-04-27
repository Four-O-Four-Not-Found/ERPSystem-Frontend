import { useState, useMemo } from "react";
import { useAppSelector } from "../../../app/store";
import {
	useGetSuppliersQuery,
	Supplier,
	useGetPurchaseOrdersQuery,
	useCreateSupplierMutation,
	useUpdateSupplierMutation,
} from "../api/supplierApi";
import {
	useGetProductsQuery,
	useGetRestockRequestsQuery,
} from "../../inventory/api/inventoryApi";
import { toast } from "sonner";
import { sanitizeObject } from "../../../core/utils/sanitization";

export function useSuppliersPage() {
	const [searchQuery, setSearchQuery] = useState("");
	const { data: suppliersData, isLoading: suppliersLoading } =
		useGetSuppliersQuery({
			pageNumber: 1,
			pageSize: 50,
			searchTerm: searchQuery,
		});
	const { data: productsData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 200,
	});
	const { data: allPOsResponse, isLoading: posLoading } =
		useGetPurchaseOrdersQuery({ pageNumber: 1, pageSize: 200 });
	const { data: restockRequestsResponse } = useGetRestockRequestsQuery({
		pageNumber: 1,
		pageSize: 200,
	});

	const suppliers = suppliersData?.data || [];
	const products = productsData?.data || [];
	const purchaseOrdersData = allPOsResponse?.data || [];
	const performanceList = useMemo(() => {
		return suppliers.map((supplier: Supplier) => {
			const supplierPOs = purchaseOrdersData.filter(
				(po: any) => String(po.supplier_id) === String(supplier.supplier_id),
			);
			const receivedPOs = supplierPOs.filter(
				(po: any) => po.status === "received",
			);

			const supplierRestocks = (restockRequestsResponse?.data || []).filter(
				(r: any) => String(r.supplier_id) === String(supplier.supplier_id),
			);
			const receivedRestocks = supplierRestocks.filter(
				(r: any) => r.received_date,
			);

			let totalLeadTimeDays = 0;
			let consistencyMatches = 0;

			// Combine received items
			const combinedReceived = [
				...receivedPOs.map((po) => ({
					start: po.created_at,
					end: po.received_date || po.received_at || po.updated_at,
					scheduled: po.scheduled_date,
				})),
				...receivedRestocks.map((r) => ({
					start: r.created_at,
					end: r.received_date,
					scheduled: r.scheduled_date,
				})),
			];

			const totalReceived = combinedReceived.length;

			combinedReceived.forEach((item) => {
				// Calculate lead time in days
				const start = new Date(item.start);
				const end = new Date(item.end as string);
				const diffTime = Math.max(0, end.getTime() - start.getTime());
				const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
				totalLeadTimeDays += diffDays;

				// Consistency: ReceivedDate matches ScheduledDate
				if (item.end && item.scheduled) {
					const received = new Date(item.end as string).toDateString();
					const scheduled = new Date(item.scheduled as string).toDateString();
					if (received === scheduled) {
						consistencyMatches++;
					}
				}
			});

			const avgDeliveryDays =
				totalReceived > 0 ? Math.round(totalLeadTimeDays / totalReceived) : 0;
			const fulfillmentRate =
				totalReceived > 0
					? Math.round((consistencyMatches / totalReceived) * 100)
					: 0;

			// Simple performance score logic
			let performanceScore = "Average";
			if (totalReceived > 0) {
				if (fulfillmentRate >= 90 && avgDeliveryDays <= 3)
					performanceScore = "Excellent";
				else if (fulfillmentRate >= 70 && avgDeliveryDays <= 7)
					performanceScore = "Good";
				else if (fulfillmentRate < 50 || avgDeliveryDays > 14)
					performanceScore = "Poor";
			}

			return {
				supplier_id: supplier.supplier_id,
				avg_delivery_days: avgDeliveryDays,
				fulfillment_rate: fulfillmentRate,
				performance: performanceScore,
				status: performanceScore.toUpperCase(),
			};
		});
	}, [suppliers, purchaseOrdersData, restockRequestsResponse]);

	const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(
		null,
	);

	const [createSupplier] = useCreateSupplierMutation();
	const [updateSupplier] = useUpdateSupplierMutation();

	const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
	const [supplierForm, setSupplierForm] = useState<Partial<Supplier>>({
		supplier_name: "",
		contact_person: "",
		phone_number: "",
		email: "",
		status: "active",
	});
	const [editingTarget, setEditingTarget] = useState<Supplier | null>(null);

	const formatPhoneForDisplay = (value: string) => {
		if (!value) return "";
		let clean = value.replace(/\D/g, "");
		if (clean.startsWith("63")) clean = "0" + clean.substring(2);
		if (clean.length >= 1 && !clean.startsWith("0")) clean = "0" + clean;

		let formatted = clean;
		if (clean.length > 4)
			formatted = clean.substring(0, 4) + " " + clean.substring(4);
		if (clean.length > 7)
			formatted =
				clean.substring(0, 4) +
				" " +
				clean.substring(4, 7) +
				" " +
				clean.substring(7, 11);
		return formatted.substring(0, 13);
	};

	const normalizePhoneNumber = (value: string) => {
		const digits = (value || "").replace(/\D/g, "");
		if (digits.startsWith("0") && digits.length === 11)
			return `+63${digits.substring(1)}`;
		if (digits.startsWith("63") && digits.length === 12) return `+${digits}`;
		return digits ? `+${digits}` : "";
	};

	const handlePhoneChange = (value: string) => {
		setSupplierForm((prev) => ({
			...prev,
			phone_number: formatPhoneForDisplay(value),
		}));
	};

	const handleSaveSupplier = async () => {
		const supplierName = supplierForm.supplier_name?.trim();
		const email = supplierForm.email?.trim();
		const phone = normalizePhoneNumber(supplierForm.phone_number || "");

		if (!supplierName || supplierName.length < 2) {
			toast.error("Supplier Name must be at least 2 characters.");
			return;
		}

		if (!email) {
			toast.error("Email is required.");
			return;
		}

		// Professional Email Regex
		const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
		if (!emailRegex.test(email)) {
			toast.error(
				"Please enter a valid email address (e.g., info@supplier.com)",
			);
			return;
		}

		const rawPhone = supplierForm.phone_number?.trim();
		if (rawPhone) {
			const digits = rawPhone.replace(/\D/g, "");
			// Philippine mobile: 09XXXXXXXXX (11) or 639XXXXXXXXX (12)
			const isPHMobile =
				(digits.length === 11 && digits.startsWith("09")) ||
				(digits.length === 12 && digits.startsWith("639"));

			if (!isPHMobile) {
				toast.error(
					"Please enter a valid Philippine mobile number (e.g., 09123456789)",
				);
				return;
			}
		}

		try {
			const sanitizedForm = sanitizeObject({
				...supplierForm,
				phone_number: phone,
			});
			if (editingTarget) {
				await updateSupplier({
					id: editingTarget.supplier_id,
					supplier: sanitizedForm as Supplier,
				}).unwrap();
				toast.success("Supplier updated successfully");
			} else {
				await createSupplier(sanitizedForm).unwrap();
				toast.success("Supplier added successfully");
			}
			setIsSupplierModalOpen(false);
			setEditingTarget(null);
			setSupplierForm({
				supplier_name: "",
				contact_person: "",
				phone_number: "",
				email: "",
				status: "active",
			});
		} catch (err: any) {
			toast.error(
				err.data?.message || err.message || "Failed to save supplier",
			);
		}
	};

	const openAddModal = () => {
		setEditingTarget(null);
		setSupplierForm({
			supplier_name: "",
			contact_person: "",
			phone_number: "",
			email: "",
			status: "active",
		});
		setIsSupplierModalOpen(true);
	};

	const openEditModal = (supplier: Supplier) => {
		setEditingTarget(supplier);
		setSupplierForm({
			supplier_name: supplier.supplier_name,
			contact_person: supplier.contact_person,
			phone_number: supplier.phone_number,
			email: supplier.email,
			status: supplier.status,
		});
		setIsSupplierModalOpen(true);
	};

	// Set initial selection once data loads
	useMemo(() => {
		if (!selectedSupplierId && suppliers.length > 0) {
			setSelectedSupplierId(suppliers[0].supplier_id);
		}
	}, [suppliers, selectedSupplierId]);

	const filteredSuppliers = suppliers;

	const selectedSupplier = useMemo(
		() =>
			suppliers.find(
				(s: Supplier) => String(s.supplier_id) === String(selectedSupplierId),
			) ?? null,
		[selectedSupplierId, suppliers],
	);

	const selectedPerformance = useMemo(
		() =>
			performanceList.find(
				(p: any) => String(p.supplier_id) === String(selectedSupplierId),
			) ?? null,
		[selectedSupplierId, performanceList],
	);

	const linkedProductsCount = useMemo(
		() =>
			products.filter(
				(p: any) => String(p.supplier_id) === String(selectedSupplierId),
			).length,
		[selectedSupplierId, products],
	);

	const linkedProductNames = useMemo(() => {
		const requests = restockRequestsResponse?.data || [];
		const approvedProducts = requests
			.filter(
				(r: any) =>
					String(r.supplier_id) === String(selectedSupplierId) &&
					r.status === "approved",
			)
			.map((r: any) => r.product?.product_name || "Unknown Product");

		// Return unique names
		return Array.from(new Set(approvedProducts));
	}, [selectedSupplierId, restockRequestsResponse]);

	const supplierPurchaseOrders = useMemo(
		() =>
			purchaseOrdersData.filter(
				(po: any) => String(po.supplier_id) === String(selectedSupplierId),
			),
		[selectedSupplierId, purchaseOrdersData],
	);

	return {
		suppliers: filteredSuppliers,
		selectedSupplier,
		selectedPerformance,
		performanceList,
		linkedProductsCount,
		linkedProductNames,
		purchaseOrders: supplierPurchaseOrders,
		allPurchaseOrders: purchaseOrdersData,
		selectedSupplierId,
		setSelectedSupplierId,
		searchQuery,
		setSearchQuery,
		getLeadTime: (id: string) =>
			performanceList.find((p: any) => String(p.supplier_id) === String(id))
				?.avg_delivery_days ?? 0,
		loading: suppliersLoading || posLoading,
		restockRequests: restockRequestsResponse?.data || [],
		isSupplierModalOpen,
		setIsSupplierModalOpen,
		supplierForm,
		setSupplierForm,
		handleSaveSupplier,
		openAddModal,
		openEditModal,
		suppliersList: suppliers, // Pass the raw list for hydration
	};
}
