import { Search, Filter, Percent } from "lucide-react";
import * as S from "../TransactionHistory.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

interface TransactionFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterType: "all" | "delivery" | "instore";
  setFilterType: (type: "all" | "delivery" | "instore") => void;
  onOpenTaxModal: () => void;
}

const TransactionFilters = ({
  searchQuery,
  setSearchQuery,
  filterType,
  setFilterType,
  onOpenTaxModal,
}: TransactionFiltersProps) => {
  return (
    <S.FilterSection>
      <S.SearchWrapper>
        <Search size={18} />
        <B.Input 
          type="text" 
          placeholder="Search by order id or cashier_id..." 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)} 
        />
      </S.SearchWrapper>
      <div className="flex items-center gap-2">
        <Filter size={18} className="text-gray-500" />
        <select 
          value={filterType} 
          onChange={(e) => setFilterType(e.target.value as any)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        >
          <option value="all">All Orders</option>
          <option value="instore">In-Store Orders</option>
          <option value="delivery">Delivery Orders</option>
        </select>
        <B.Button variant="outline" onClick={onOpenTaxModal}>
          <Percent size={16} /> Tax Percentage
        </B.Button>
      </div>
    </S.FilterSection>
  );
};

export default TransactionFilters;
