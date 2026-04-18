import { supabase } from "../lib/supabase";

/**
 * Custom fetch wrapper that targets the live API URL and handles authentication.
 */
export async function liveRequest(endpoint: string, options: RequestInit = {}) {
  const envUrl = import.meta.env.VITE_API_URL;
  const baseUrl = envUrl || 'https://opticore-b5bfd7cke0a9aebm.eastasia-01.azurewebsites.net/api';
  const url = `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  
  console.log(`[TEST] Hitting Live Endpoint: ${url}`);
  const token = localStorage.getItem('token');
  
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error [${response.status}]: ${errorText || response.statusText}`);
  }

  return response.json();
}

/**
 * Authenticates using Supabase RPC as defined in auth.tsx
 */
export async function performLiveLogin(username: string, pass: string) {
  const { data, error } = await supabase.rpc("authenticate_staff", {
    login_identifier: username.trim().toLowerCase(),
    login_password: pass,
  });

  if (error) throw error;
  
  const user = data?.[0];
  if (!user) throw new Error("Login failed: Invalid credentials");
  
  // Although auth.tsx doesn't store a 'token' in localStorage,
  // we might need to extract the session token from Supabase if the API needs it.
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session) {
    localStorage.setItem('token', sessionData.session.access_token);
  }

  return user;
}
