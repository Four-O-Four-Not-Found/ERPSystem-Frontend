import { http, HttpResponse } from 'msw';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5257/api';

/**
 * Empty handlers to ensure all requests are either handled by the real backend
 * or fail explicitly if not proxied correctly.
 */
export const handlers = [
  // All handlers removed to enforce database-only reliance
];
