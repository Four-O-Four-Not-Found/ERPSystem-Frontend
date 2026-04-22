import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Supplier, PurchaseOrder, PurchaseOrderItem, PurchaseOrderStatus } from "../../../core/types/supplier";

export type { Supplier, PurchaseOrder, PurchaseOrderItem };

export const supplierApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getSuppliers: builder.query<PaginatedResponse<Supplier>, PaginationParams>({
            query: ({ pageNumber, pageSize }: PaginationParams) => ({
                url: "suppliers",
                params: {
                    page_number: pageNumber,
                    page_size: pageSize,
                },
            }),
            transformResponse: (response: any) =>
                normalizePaginatedResponse<Supplier>(
                    normalizePaginatedResponse(response).data.map((supplier: any) => ({
                        supplier_id: supplier.id,
                        supplier_name: supplier.name,
                        contact_person: supplier.name,
                        phone_number: supplier.contactNumber ?? "",
                        email: supplier.email ?? "",
                        status: supplier.isArchived ? "inactive" : "active",
                        created_at: supplier.createdAt,
                        is_deleted: !!supplier.isArchived,
                    })),
                ),
            providesTags: (result: PaginatedResponse<Supplier> | undefined) =>
                result
                    ? [
                        ...result.data.map(({ supplier_id }) => ({ type: 'Suppliers' as const, id: supplier_id })),
                        { type: 'Suppliers', id: 'LIST' },
                    ]
                    : [{ type: 'Suppliers', id: 'LIST' }],
        }),
        getSupplierById: builder.query<Supplier, number>({
            query: (id) => `suppliers/${id}`,
            transformResponse: (supplier: any) => ({
                supplier_id: supplier.id,
                supplier_name: supplier.name,
                contact_person: supplier.name,
                phone_number: supplier.contactNumber ?? "",
                email: supplier.email ?? "",
                status: supplier.isArchived ? "inactive" : "active",
                created_at: supplier.createdAt,
                is_deleted: !!supplier.isArchived,
            }),
            providesTags: (result, error, id) => [{ type: 'Suppliers', id }],
        }),
        restock: builder.mutation<any, { id: number; request: any }>({
            queryFn: async () => ({
                error: {
                    status: 405,
                    data: { message: 'Restock is handled through restock requests in the backup API.' },
                } as any,
            }),
            invalidatesTags: ['Suppliers', 'Inventory'],
        }),
        updatePurchaseOrderStatus: builder.mutation<any, { id: string | number; status: string; actualQuantityReceived?: number }>({
            query: ({ id, status, actualQuantityReceived }) => ({
                url: `purchaseorders/${id}/status`,
                method: 'PUT',
                body: {
                    status: status === 'received' ? 'Received' : 'Pending',
                    actualQuantityReceived: actualQuantityReceived ?? null,
                },
            }),
            invalidatesTags: ['Suppliers', 'Inventory'],
        }),
        getPurchaseOrders: builder.query<PurchaseOrder[], void>({
            query: () => 'purchaseorders',
            transformResponse: (response: any[]) =>
                (response || []).map((po) => ({
                    po_id: String(po.id),
                    supplier_id: Number(po.supplierId ?? 0),
                    ordered_by: "",
                    destination_warehouse_id: Number(po.warehouseId ?? 0),
                    status: String(po.status || "").toLowerCase() as PurchaseOrderStatus,
                    total_amount: Number(po.actualQuantityReceived ?? po.requestedQuantity ?? 0),
                    requested_quantity: Number(po.requestedQuantity ?? 0),
                    actual_quantity_received: po.actualQuantityReceived ?? null,
                    created_at: po.createdAt,
                    updated_at: po.createdAt,
                    received_at: String(po.status || "").toLowerCase() === "received" ? po.createdAt : undefined,
                    is_deleted: !!po.isArchived,
                    order_items: po.requestedQuantity
                        ? [{
                            item_id: 0,
                            po_id: String(po.id),
                            product_id: Number(po.productId ?? 0),
                            quantity: Number(po.requestedQuantity),
                            unit_cost: Number(po.actualQuantityReceived ?? po.requestedQuantity ?? 0),
                            total_cost: Number(po.actualQuantityReceived ?? po.requestedQuantity ?? 0),
                            product: po.productName ? {
                                product_id: Number(po.productId ?? 0),
                                sku: "",
                                product_name: po.productName,
                                category: "",
                                unit_of_measure: "piece",
                                weight_kg: 0,
                                price: 0,
                                added_by: "",
                                supplier_id: null,
                                status: "approved",
                                is_deleted: false,
                            } : undefined,
                        }]
                        : [],
                    supplier: {
                        supplier_id: Number(po.supplierId ?? 0),
                        supplier_name: po.supplierName ?? "Unknown Supplier",
                        contact_person: "",
                        phone_number: "",
                        email: "",
                        status: "active",
                    },
                    destination_warehouse: {
                        warehouse_id: Number(po.warehouseId ?? 0),
                        warehouse_name: po.warehouseName ?? "Unknown Warehouse",
                        location_address: po.warehouseName ?? "Unknown Warehouse",
                        manager_id: null,
                        is_active: true,
                    },
                })),
            providesTags: ['Suppliers'],
        }),
        getPurchaseOrderById: builder.query<PurchaseOrder, string | number>({
            query: (id) => `purchaseorders/${id}`,
            transformResponse: (po: any) => ({
                po_id: String(po.id),
                supplier_id: Number(po.supplierId ?? 0),
                ordered_by: "",
                destination_warehouse_id: Number(po.warehouseId ?? 0),
                status: String(po.status || "").toLowerCase() as PurchaseOrderStatus,
                total_amount: Number(po.actualQuantityReceived ?? po.requestedQuantity ?? 0),
                requested_quantity: Number(po.requestedQuantity ?? 0),
                actual_quantity_received: po.actualQuantityReceived ?? null,
                created_at: po.createdAt,
                updated_at: po.createdAt,
                received_at: String(po.status || "").toLowerCase() === "received" ? po.createdAt : undefined,
                is_deleted: !!po.isArchived,
                order_items: po.requestedQuantity
                    ? [{
                        item_id: 0,
                        po_id: String(po.id),
                        product_id: Number(po.productId ?? 0),
                        quantity: Number(po.requestedQuantity),
                        unit_cost: Number(po.actualQuantityReceived ?? po.requestedQuantity ?? 0),
                        total_cost: Number(po.actualQuantityReceived ?? po.requestedQuantity ?? 0),
                        product: po.productName ? {
                            product_id: Number(po.productId ?? 0),
                            sku: "",
                            product_name: po.productName,
                            category: "",
                            unit_of_measure: "piece",
                            weight_kg: 0,
                            price: 0,
                            added_by: "",
                            supplier_id: null,
                            status: "approved",
                            is_deleted: false,
                        } : undefined,
                    }]
                    : [],
                supplier: {
                    supplier_id: Number(po.supplierId ?? 0),
                    supplier_name: po.supplierName ?? "Unknown Supplier",
                    contact_person: "",
                    phone_number: "",
                    email: "",
                    status: "active",
                },
                destination_warehouse: {
                    warehouse_id: Number(po.warehouseId ?? 0),
                    warehouse_name: po.warehouseName ?? "Unknown Warehouse",
                    location_address: po.warehouseName ?? "Unknown Warehouse",
                    manager_id: null,
                    is_active: true,
                },
            }),
            providesTags: (result, error, id) => [{ type: 'Suppliers', id: `PO-${id}` }],
        }),
        createSupplier: builder.mutation<Supplier, Partial<Supplier>>({
            query: (supplier: Partial<Supplier>) => ({
                url: "suppliers",
                method: "POST",
                body: {
                    name: supplier.supplier_name,
                    email: supplier.email || null,
                    contactNumber: supplier.phone_number || null,
                },
            }),
            invalidatesTags: [{ type: 'Suppliers', id: 'LIST' }],
        }),
        updateSupplier: builder.mutation<void, { id: number; supplier: Partial<Supplier> }>({
            query: ({ id, supplier }: { id: number; supplier: Partial<Supplier> }) => ({
                url: `suppliers/${id}`,
                method: "PUT",
                body: {
                    name: supplier.supplier_name,
                    email: supplier.email || null,
                    contactNumber: supplier.phone_number || null,
                },
            }),
            invalidatesTags: (result, error, { id }) => [{ type: 'Suppliers', id }, { type: 'Suppliers', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetSuppliersQuery,
    useGetSupplierByIdQuery,
    useRestockMutation,
    useUpdatePurchaseOrderStatusMutation,
    useGetPurchaseOrdersQuery,
    useGetPurchaseOrderByIdQuery,
    useCreateSupplierMutation,
    useUpdateSupplierMutation,
} = supplierApi;
