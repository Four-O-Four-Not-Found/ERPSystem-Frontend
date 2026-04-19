export interface SupplierSidebarProps {
  suppliers: any[];
  selectedSupplierId: number | null;
  onSelectSupplier: (id: number) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  getLeadTime: (id: number) => number;
}
