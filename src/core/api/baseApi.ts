import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
	BaseQueryFn,
	FetchArgs,
	FetchBaseQueryError,
	BaseQueryApi,
} from "@reduxjs/toolkit/query";
import { API_BASE_URL } from "./config";

// Use a module-level variable for speed, but sync with window for cross-module reliability
let memoryToken: string | null = (window as any)._waresense_token || null;

export const setMemoryToken = (token: string | null) => {
	console.log(`[API] Token sync: ${token ? "SET" : "CLEARED"}`);
	memoryToken = token;
	(window as any)._waresense_token = token;
	if (token) {
		localStorage.setItem("waresense-access-token", token);
	} else {
		localStorage.removeItem("waresense-access-token");
	}
};

export const clearStoredSession = () => {
	setMemoryToken(null);
	localStorage.removeItem("waresense-refresh-token");
	localStorage.removeItem("waresense-auth");
	localStorage.removeItem("token");
};

const rawBaseQuery = fetchBaseQuery({
	baseUrl: API_BASE_URL,
	prepareHeaders: (headers: Headers, { endpoint }: { endpoint: string }) => {
		if (endpoint === "login") return headers;

		// DIRECT STORAGE RETRIEVAL (The most robust way)
		const token =
			localStorage.getItem("waresense-access-token") ||
			(window as any)._waresense_token ||
			memoryToken;

		if (token) {
			console.log(`[API] => ${endpoint}: Attaching Bearer token from storage`);
			headers.set("Authorization", `Bearer ${token}`);
		} else {
			console.error(
				`[API] !! ${endpoint}: No Token Found in storage or memory`,
			);
		}
		return headers;
	},
});

export const baseApi = createApi({
	reducerPath: "baseApi",
	baseQuery: (async (
		args: string | FetchArgs,
		api: BaseQueryApi,
		extraOptions: any,
	) => {
		let result = await rawBaseQuery(args, api, extraOptions);

		// Handle 400 Bad Request
		if (result.error && result.error.status === 400) {
			console.error("BAD REQUEST (400) detected:", result.error.data);
		}

		// Handle 401 Unauthorized
		if (result.error && result.error.status === 401) {
			const isLoginPage = window.location.pathname === "/login";
			const isLoginRequest = (args as any)?.url === "auth/login";
			const isRefreshRequest = (args as any)?.url === "auth/refresh";

			if (!isLoginPage && !isLoginRequest && !isRefreshRequest) {
				// Prevent infinite loop if refresh itself fails with 401
				console.warn(
					"Unauthorized request detected. Attempting silent refresh...",
				);

				// Call the refresh endpoint
				const refreshToken = localStorage.getItem("waresense-refresh-token");
				const refreshResult = await rawBaseQuery(
					{
						url: "auth/refresh",
						method: "POST",
						body: { refresh_token: refreshToken },
					},
					api,
					extraOptions,
				);

				if (refreshResult.data) {
					// Success: store new token and retry original request
					const data = refreshResult.data as any;
					const newToken =
						data.token ?? data.access_token ?? data.accessToken ?? data.Token;
					setMemoryToken(newToken);
					if (data.refresh_token ?? data.refreshToken) {
						localStorage.setItem(
							"waresense-refresh-token",
							data.refresh_token ?? data.refreshToken,
						);
					}

					// Retry original request with new token
					result = await rawBaseQuery(args, api, extraOptions);
				} else {
					// Failure: purge session and redirect
					console.error("Refresh failed. Redirecting to login...");
					clearStoredSession();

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
