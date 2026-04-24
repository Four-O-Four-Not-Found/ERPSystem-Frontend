export interface PaginationParams {
  pageNumber: number;
  pageSize: number;
  searchTerm?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  page_number: number;
  page_size: number;
  total_records: number;
  total_pages: number;
}

export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string[]>;
}
