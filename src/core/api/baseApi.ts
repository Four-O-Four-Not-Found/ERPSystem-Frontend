import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
	reducerPath: "baseApi",
	baseQuery: fetchBaseQuery({
		baseUrl: import.meta.env.DEV
			? "https://localhost:7149/api"
			: import.meta.env.VITE_API_URL ||
				"https://waresense-fcfvgzhgfxf3evd3.eastasia-01.azurewebsites.net/api",
		prepareHeaders: (headers) => {
			const token = localStorage.getItem("token");
			if (token) {
				headers.set("authorization", `Bearer ${token}`);
			}
			return headers;
		},
	}),
	tagTypes: ["Dashboard", "Finance", "Inventory", "POS", "Suppliers", "Staff", "Settings", "Audit"],
	endpoints: () => ({}),
});
