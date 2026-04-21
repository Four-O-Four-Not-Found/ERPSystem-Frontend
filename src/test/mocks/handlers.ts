import { http, HttpResponse } from "msw";
import { API_BASE_URL } from "../../core/api/config";

const API_URL = API_BASE_URL;

/**
 * Empty handlers to ensure all requests are either handled by the real backend
 * or fail explicitly if not proxied correctly.
 */
export const handlers = [
	// All handlers removed to enforce database-only reliance
];
