export interface UsersTableProps {
  users: any[];
  isLoading: boolean;
  onEdit: (user: any) => void;
  onStatusToggle: (user: any) => void;
  onDelete: (user: any) => void;
  onSelect: (user: any) => void;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  totalPages?: number;
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
}
