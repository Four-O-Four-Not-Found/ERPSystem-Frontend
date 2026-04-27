import { baseApi } from "../../../core/api/baseApi";

export interface Notification {
	id?: string;
	notification_id?: string;
	target_user_id: string;
	from_user_id?: string;
	from_user_name?: string;
	message: string;
	type: string;
	link_to?: string;
	is_read: boolean;
	created_at: string;
}

export const notificationApi = baseApi.injectEndpoints({
	endpoints: (builder) => ({
		getNotifications: builder.query<Notification[], void>({
			query: () => "notifications",
			providesTags: ["Notifications" as any],
		}),
		markAsRead: builder.mutation<void, string>({
			query: (id) => ({
				url: `notifications/${id}/read`,
				method: "PUT",
			}),
			invalidatesTags: ["Notifications" as any],
		}),
		markAllAsRead: builder.mutation<void, void>({
			query: () => ({
				url: "notifications/mark-all-read",
				method: "POST",
			}),
			invalidatesTags: ["Notifications" as any],
		}),
	}),
});

export const {
	useGetNotificationsQuery,
	useMarkAsReadMutation,
	useMarkAllAsReadMutation,
} = notificationApi;
