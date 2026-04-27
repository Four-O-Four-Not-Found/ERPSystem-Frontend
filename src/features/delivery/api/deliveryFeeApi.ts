import { baseApi } from "../../../core/api/baseApi";
import { normalizePaginatedResponse } from "../../../core/api/pagination";
import { PaginatedResponse, PaginationParams } from "../../../core/api/types";

export interface DeliveryFee {
	id: string;
	barangay: string;
	purok: string;
	fee: number;
	latitude: number;
	longitude: number;
	radius_meters?: number | null;
	is_archived: boolean;
	created_at: string;
	updated_at?: string;
}

export const deliveryFeeApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getDeliveryFees: builder.query<
			PaginatedResponse<DeliveryFee>,
			PaginationParams | void
		>({
			query: (params) => ({
				url: "deliveryfees",
				params: params
					? {
							page_number: params.pageNumber,
							page_size: params.pageSize,
							searchTerm: params.searchTerm,
						}
					: undefined,
			}),
			transformResponse: (response: any) => {
				const normalized = normalizePaginatedResponse<any>(response);
				return {
					...normalized,
					data: (normalized.data || []).map((f: any) => {
						// Case-insensitive key lookup for robustness
						const findKey = (obj: any, target: string) => 
							Object.keys(obj).find(k => k.toLowerCase() === target.toLowerCase());
						
						const latKey = findKey(f, 'latitude') || findKey(f, 'lat');
						const lonKey = findKey(f, 'longitude') || findKey(f, 'lon');
						const radiusKey = findKey(f, 'radius_meters') || findKey(f, 'radiusMeters') || findKey(f, 'radius');

						const rawLat = latKey ? f[latKey] : 0;
						const rawLon = lonKey ? f[lonKey] : 0;
						const radius = radiusKey ? f[radiusKey] : null;
						
						return {
							id: f.id ?? f.Id,
							barangay: f.barangay ?? f.Barangay ?? "Unknown",
							purok: f.purok ?? f.Purok ?? "Unknown",
							fee: Number(f.fee ?? f.Fee ?? 0),
							latitude: Number(rawLat),
							longitude: Number(rawLon),
							radius_meters: radius !== null && radius !== undefined ? Number(radius) : null,
							is_archived: f.is_archived ?? f.isArchived ?? f.IsArchived ?? false,
							created_at: f.created_at ?? f.createdAt ?? f.CreatedAt,
							updated_at: f.updated_at ?? f.updatedAt ?? f.UpdatedAt,
						};
					}),
				};
			},
			providesTags: ["Delivery"],
		}),
		createDeliveryFee: builder.mutation<DeliveryFee, Partial<DeliveryFee>>({
			query: (fee) => ({
				url: "deliveryfees",
				method: "POST",
				body: {
					barangay: fee.barangay,
					purok: fee.purok,
					fee: Number(fee.fee || 0),
					latitude: Number(fee.latitude || 0),
					longitude: Number(fee.longitude || 0),
					radius_meters:
						fee.radius_meters !== undefined ? Number(fee.radius_meters) : 500,
				},
			}),
			invalidatesTags: ["Delivery"],
		}),
		updateDeliveryFee: builder.mutation<
			void,
			{ id: string; fee: Partial<DeliveryFee> }
		>({
			query: ({ id, fee }) => ({
				url: `deliveryfees/${id}`,
				method: "PUT",
				body: {
					barangay: fee.barangay,
					purok: fee.purok,
					fee: fee.fee !== undefined ? Number(fee.fee) : undefined,
					latitude:
						fee.latitude !== undefined ? Number(fee.latitude) : undefined,
					longitude:
						fee.longitude !== undefined ? Number(fee.longitude) : undefined,
					radius_meters:
						fee.radius_meters !== undefined
							? Number(fee.radius_meters)
							: undefined,
				},
			}),
			invalidatesTags: ["Delivery"],
		}),
		archiveDeliveryFee: builder.mutation<void, string>({
			query: (id) => ({
				url: `deliveryfees/${id}`,
				method: "DELETE",
			}),
			invalidatesTags: ["Delivery"],
		}),
	}),
});

export const {
	useGetDeliveryFeesQuery,
	useCreateDeliveryFeeMutation,
	useUpdateDeliveryFeeMutation,
	useArchiveDeliveryFeeMutation,
} = deliveryFeeApi;
