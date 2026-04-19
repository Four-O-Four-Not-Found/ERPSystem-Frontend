import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const rawBaseQuery = fetchBaseQuery({
	baseUrl: "https://waresense-fcfvgzhgfxf3evd3.eastasia-01.azurewebsites.net/api",
	// Note: CORS preflight (OPTIONS) is handled by the .NET backend policy "AllowFrontend"
	prepareHeaders: (headers) => {
		const token = localStorage.getItem("token");
		if (token) {
			headers.set("authorization", `Bearer ${token}`);
		}
		return headers;
	},
});

export const baseApi = createApi({
	reducerPath: "baseApi",
	baseQuery: async (args, api, extraOptions) => {
		const result = await rawBaseQuery(args, api, extraOptions);
		
		if (result.error && result.error.status === 401) {
			console.warn("Unauthorized request detected. Purging session...");
			localStorage.removeItem("token");
			localStorage.removeItem("waresense-auth");
			window.location.replace("/login");
		}
		
		return result;
	},
	tagTypes: ["Dashboard", "Finance", "Inventory", "POS", "Suppliers", "Staff", "Settings", "Audit"],
	endpoints: () => ({}),
});
