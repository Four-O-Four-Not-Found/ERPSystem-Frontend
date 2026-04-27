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
  response: any,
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

  const data = response.data ?? response.Data ?? response.items ?? response.Items ?? [];
  return {
    data,
    page_number: response.page_number ?? response.pageNumber ?? response.PageNumber ?? 1,
    page_size: response.page_size ?? response.pageSize ?? response.PageSize ?? data.length,
    total_records: response.total_records ?? response.totalRecords ?? response.TotalRecords ?? data.length,
    total_pages: response.total_pages ?? response.totalPages ?? response.TotalPages ?? 1,
  };
}
