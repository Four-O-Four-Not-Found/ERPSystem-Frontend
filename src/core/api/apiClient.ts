import { ApiError } from "./types";

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://waresensev2-fea9bxc7f5cuaqaz.eastasia-01.azurewebsites.net/api";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    if (response.status === 401) {
      if (window.location.pathname !== "/login") {
        localStorage.removeItem("token");
        localStorage.removeItem("waresense-access-token");
        localStorage.removeItem("waresense-auth");
        window.location.replace("/login");
      }
    }
    const errorData: ApiError = await response.json().catch(() => ({
      message: response.statusText,
    }));
    throw { ...errorData, status: response.status };
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

function getHeaders(): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  const token =
    localStorage.getItem("waresense-access-token") ||
    localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

export const apiClient = {
  async get<T>(path: string, params?: Record<string, any>): Promise<T> {
    const cleanPath = path.startsWith('/api') && BASE_URL.endsWith('/api') 
      ? path.replace('/api', '') 
      : path;
      
    const url = new URL(`${BASE_URL}${cleanPath.startsWith('/') ? '' : '/'}${cleanPath}`);
    if (params) {
      Object.keys(params).forEach((key) =>
        url.searchParams.append(key, String(params[key]))
      );
    }

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: getHeaders(),
    });

    return handleResponse<T>(response);
  },

  async post<T>(path: string, data: any): Promise<T> {
    const cleanPath = path.startsWith('/api') && BASE_URL.endsWith('/api') 
      ? path.replace('/api', '') 
      : path;

    const response = await fetch(`${BASE_URL}${cleanPath.startsWith('/') ? '' : '/'}${cleanPath}`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    return handleResponse<T>(response);
  },

  async put<T>(path: string, data: any): Promise<T> {
    const cleanPath = path.startsWith('/api') && BASE_URL.endsWith('/api') 
      ? path.replace('/api', '') 
      : path;

    const response = await fetch(`${BASE_URL}${cleanPath.startsWith('/') ? '' : '/'}${cleanPath}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });

    return handleResponse<T>(response);
  },

  async delete<T>(path: string): Promise<T> {
    const cleanPath = path.startsWith('/api') && BASE_URL.endsWith('/api') 
      ? path.replace('/api', '') 
      : path;

    const response = await fetch(`${BASE_URL}${cleanPath.startsWith('/') ? '' : '/'}${cleanPath}`, {
      method: "DELETE",
      headers: getHeaders(),
    });

    return handleResponse<T>(response);
  },
};
