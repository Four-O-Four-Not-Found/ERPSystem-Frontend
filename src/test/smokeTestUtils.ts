/**
 * Utility to make requests to the live API using the configured VITE_API_URL or a fallback.
 * Handles authentication via a hardcoded test token or Supabase session if available.
 */
export async function liveRequest(endpoint: string, options: RequestInit = {}) {
  // Use VITE_API_URL from .env if available, otherwise use a fallback
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  const baseUrl = envUrl || 'https://opticore-b5bfd7cke0a9aebm.eastasia-01.azurewebsites.net/api';
  
  // Ensure we don't end up with double slashes or missing slashes between baseUrl and endpoint
  const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  
  const url = `${cleanBaseUrl}${cleanEndpoint}`;
  
  console.log(`[TEST] Hitting Live Endpoint: ${url}`);

  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  // If you need to inject a test auth token:
  // headers.set('Authorization', `Bearer ${YOUR_TEST_TOKEN}`);

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.json().catch(() => response.statusText);
    throw new Error(`API Error [${response.status}]: ${typeof errorText === 'string' ? errorText : JSON.stringify(errorText)}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
