import { useState, useMemo } from "react";
import { resolveValue } from "../utils";

export interface SortConfig {
  key: string;
  direction: "asc" | "desc";
}

export function useDataTable<T>(
  data: T[],
  currentPage?: number,
  pageSize?: number,
  onPageChange?: (page: number) => void,
  onPageSizeChange?: (size: number) => void
) {
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(10);

  const isControlled = currentPage !== undefined;
  const activePage = isControlled ? currentPage : internalPage;
  const activePageSize = pageSize || internalPageSize;

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig?.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedData = useMemo(() => {
    if (!sortConfig) return data;
    return [...data].sort((a, b) => {
      const aValue = resolveValue(a, sortConfig.key);
      const bValue = resolveValue(b, sortConfig.key);
      
      if (aValue === undefined || aValue === null) return 1;
      if (bValue === undefined || bValue === null) return -1;

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === "asc" 
          ? aValue.localeCompare(bValue) 
          : bValue.localeCompare(aValue);
      }

      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  const effectiveTotalPages = isControlled
    ? 1 // Handle totalPages externally if controlled
    : Math.ceil(data.length / activePageSize);

  const paginatedData = useMemo(() => {
    if (isControlled) return sortedData;
    const start = (activePage - 1) * activePageSize;
    return sortedData.slice(start, start + activePageSize);
  }, [sortedData, activePage, activePageSize, isControlled]);

  const handlePageChange = (newPage: number) => {
    if (isControlled) onPageChange?.(newPage);
    else {
      setInternalPage(newPage);
    }
  };

  return {
    activePage,
    activePageSize,
    effectiveTotalPages: effectiveTotalPages,
    paginatedData,
    sortConfig,
    handleSort,
    handlePageChange,
    setInternalPageSize
  };
}
