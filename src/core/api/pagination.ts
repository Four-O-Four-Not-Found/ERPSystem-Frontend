import { PaginatedResponse } from "./types";

type BackendPaginatedResponse<T> = {
  items?: T[];
  data?: T[];
  page_number?: number;
  page_size?: number;
  total_records?: number;
  total_pages?: number;
};

export function normalizePaginatedResponse<T>(
  response: BackendPaginatedResponse<T> | T[] | null | undefined,
): PaginatedResponse<T> {
  if (!response) {
    return {
      data: [],
      page_number: 1,
      page_size: 0,
      total_records: 0,
      total_pages: 1,
    };
  }

  if (Array.isArray(response)) {
    return {
      data: response,
      page_number: 1,
      page_size: response.length,
      total_records: response.length,
      total_pages: 1,
    };
  }

  return {
    data: response.data ?? response.items ?? [],
    page_number: response.page_number ?? 1,
    page_size: response.page_size ?? (response.data ?? response.items ?? []).length,
    total_records: response.total_records ?? (response.data ?? response.items ?? []).length,
    total_pages: response.total_pages ?? 1,
  };
}
