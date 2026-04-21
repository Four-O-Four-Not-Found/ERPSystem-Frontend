import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";
import { Supplier, PurchaseOrder, PurchaseOrderItem, SupplierPerformance } from "../../../core/types/supplier";

export type { Supplier, PurchaseOrder, PurchaseOrderItem };

export const supplierApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getSuppliers: builder.query<PaginatedResponse<Supplier>, PaginationParams>({
            query: ({ pageNumber, pageSize }: PaginationParams) => ({
                url: "suppliers",
                params: {
                    pageNumber,
                    pageSize,
                },
            }),
            transformResponse: normalizePaginatedResponse<Supplier>,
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
            providesTags: (result, error, id) => [{ type: 'Suppliers', id }],
        }),
        restock: builder.mutation<any, { id: number; request: any }>({
            query: ({ id, request }) => ({
                url: `suppliers/${id}/restock`,
                method: 'POST',
                body: request,
            }),
            invalidatesTags: ['Suppliers', 'Inventory'],
        }),
        getAllSupplierMessages: builder.query<any[], void>({
            query: () => 'suppliers/messages',
            providesTags: ['Suppliers'],
        }),
        getSupplierMessages: builder.query<any[], number>({
            query: (id) => `suppliers/${id}/messages`,
            providesTags: (result, error, id) => [{ type: 'Suppliers', id: `MESSAGES-${id}` }],
        }),
        getSupplierPerformance: builder.query<SupplierPerformance[], void>({
            query: () => 'suppliers/performance',
            providesTags: ['Suppliers'],
        }),
        updatePurchaseOrderStatus: builder.mutation<any, { id: string | number; status: string }>({
            query: ({ id, status }) => ({
                url: `purchaseorders/${id}/status`,
                method: 'PUT',
                body: { status },
            }),
            invalidatesTags: ['Suppliers', 'Inventory'],
        }),
        getPurchaseOrders: builder.query<PurchaseOrder[], void>({
            query: () => 'purchaseorders',
            transformResponse: (response: any[]) =>
                (response || []).map((po) => ({
                    po_id: po.po_id,
                    supplier_id: po.supplier_id,
                    ordered_by: po.ordered_by,
                    destination_warehouse_id: po.warehouse_id,
                    status: po.status,
                    total_amount: po.total_amount ?? po.total_cost ?? 0,
                    created_at: po.created_at,
                    updated_at: po.updated_at,
                    received_at: po.received_at,
                    is_deleted: false,
                    order_items: po.order_items ?? [],
                    supplier: po.supplier ?? {
                        supplier_id: po.supplier_id,
                        supplier_name: po.supplier_name,
                        contact_person: "",
                        phone_number: "",
                        email: "",
                        status: "active",
                    },
                    destination_warehouse: po.destination_warehouse ?? {
                        warehouse_id: po.warehouse_id,
                        warehouse_name: po.warehouse_name,
                        location_address: po.warehouse_name ?? "",
                        manager_id: null,
                        is_active: true,
                    },
                })),
            providesTags: ['Suppliers'],
        }),
        getPurchaseOrderById: builder.query<PurchaseOrder, string | number>({
            query: (id) => `purchaseorders/${id}`,
            transformResponse: (po: any) => ({
                po_id: po.po_id,
                supplier_id: po.supplier_id,
                ordered_by: po.ordered_by,
                destination_warehouse_id: po.warehouse_id,
                status: po.status,
                total_amount: po.total_amount ?? po.total_cost ?? 0,
                created_at: po.created_at,
                updated_at: po.updated_at,
                received_at: po.received_at,
                is_deleted: false,
                order_items: (po.items ?? po.order_items ?? []).map((item: any, index: number) => ({
                    item_id: item.item_id ?? index,
                    po_id: item.po_id ?? po.po_id,
                    product_id: item.product_id,
                    quantity: item.quantity ?? item.quantity_ordered ?? 0,
                    unit_cost: item.unit_cost ?? 0,
                    total_cost: item.total_cost ?? item.line_cost ?? 0,
                    product: item.product ?? (item.product_name ? {
                        product_id: item.product_id,
                        sku: item.product_sku ?? "",
                        product_name: item.product_name,
                        category: "",
                        unit_of_measure: "piece",
                        weight_kg: 0,
                        price: 0,
                        added_by: "",
                        supplier_id: po.supplier_id,
                        status: "approved",
                        is_deleted: false,
                    } : undefined),
                })),
                supplier: po.supplier ?? {
                    supplier_id: po.supplier_id,
                    supplier_name: po.supplier_name,
                    contact_person: "",
                    phone_number: "",
                    email: "",
                    status: "active",
                },
                destination_warehouse: po.destination_warehouse ?? {
                    warehouse_id: po.warehouse_id,
                    warehouse_name: po.warehouse_name,
                    location_address: po.warehouse_name ?? "",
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
                body: supplier,
            }),
            invalidatesTags: [{ type: 'Suppliers', id: 'LIST' }],
        }),
        updateSupplier: builder.mutation<void, { id: number; supplier: Partial<Supplier> }>({
            query: ({ id, supplier }: { id: number; supplier: Partial<Supplier> }) => ({
                url: `suppliers/${id}`,
                method: "PUT",
                body: supplier,
            }),
            invalidatesTags: (result, error, { id }) => [{ type: 'Suppliers', id }, { type: 'Suppliers', id: 'LIST' }],
        }),
    }),
});

export const {
    useGetSuppliersQuery,
    useGetSupplierByIdQuery,
    useRestockMutation,
    useGetAllSupplierMessagesQuery,
    useGetSupplierMessagesQuery,
    useUpdatePurchaseOrderStatusMutation,
    useGetPurchaseOrdersQuery,
    useGetPurchaseOrderByIdQuery,
    useCreateSupplierMutation,
    useUpdateSupplierMutation,
    useGetSupplierPerformanceQuery,
} = supplierApi;
