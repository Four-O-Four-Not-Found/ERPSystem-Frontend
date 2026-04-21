import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError, BaseQueryApi } from "@reduxjs/toolkit/query";
import { API_BASE_URL } from "./config";

let memoryToken: string | null = null;

export const setMemoryToken = (token: string | null) => {
	memoryToken = token;
};

const rawBaseQuery = fetchBaseQuery({
	baseUrl: API_BASE_URL,
	credentials: "include",
	prepareHeaders: (headers: Headers, { endpoint }: { endpoint: string }) => {
		if (endpoint === "login") {
			return headers;
		}

		if (memoryToken) {
			headers.set("authorization", `Bearer ${memoryToken}`);
		}
		return headers;
	},
});

export const baseApi = createApi({
	reducerPath: "baseApi",
	baseQuery: (async (args: string | FetchArgs, api: BaseQueryApi, extraOptions: any) => {
		let result = await rawBaseQuery(args, api, extraOptions);

		// Handle 400 Bad Request
		if (result.error && result.error.status === 400) {
			console.error("BAD REQUEST (400) detected:", result.error.data);
		}

		// Handle 401 Unauthorized
		if (result.error && result.error.status === 401) {
			const isLoginPage = window.location.pathname === "/login";
			const isLoginRequest = (args as any)?.url === "auth/login";
			const isRefreshRequest = (args as any)?.url === "staff/refresh";

			if (!isLoginPage && !isLoginRequest && !isRefreshRequest) {
				// Prevent infinite loop if refresh itself fails with 401
				console.warn(
					"Unauthorized request detected. Attempting silent refresh...",
				);

				// Call the refresh endpoint
				const refreshResult = await rawBaseQuery(
					{ url: "staff/refresh", method: "POST" },
					api,
					extraOptions,
				);

				if (refreshResult.data) {
					// Success: store new token and retry original request
					const newToken = (refreshResult.data as any).token;
					setMemoryToken(newToken);

					// Retry original request with new token
					result = await rawBaseQuery(args, api, extraOptions);
				} else {
					// Failure: purge session and redirect
					console.error("Refresh failed. Redirecting to login...");
					setMemoryToken(null);
					localStorage.removeItem("waresense-auth");

					// Trigger a custom event for the UI to show a "Session Expired" message if desired
					window.dispatchEvent(new CustomEvent("auth:session-expired"));

					if (window.location.pathname !== "/login") {
						window.location.href = "/login";
					}
				}
			}
		}

		return result;
	}) as BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>,
	tagTypes: [
		"Dashboard",
		"Finance",
		"Inventory",
		"POS",
		"Suppliers",
		"Staff",
		"Settings",
		"Audit",
		"Notifications",
	],
	endpoints: () => ({}),
});
