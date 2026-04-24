import React from "react";
import { Search, Filter, Download, Plus } from "lucide-react";
import * as S from "../../../core/styles/BaseComponents.styles";

interface UniversalTableHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onFilterClick?: () => void;
  onExportClick?: () => void;
  onImportClick?: () => void;
  onAddClick?: () => void;
  searchPlaceholder?: string;
  showAdd?: boolean;
}

const UniversalTableHeader: React.FC<UniversalTableHeaderProps> = ({
  searchTerm,
  onSearchChange,
  onFilterClick,
  onExportClick,
  onImportClick,
  onAddClick,
  searchPlaceholder = "Search records...",
  showAdd = true
}) => {
  return (
    <S.ActionRow className="sticky top-0 z-30 mb-2 bg-white/80 pb-2 backdrop-blur-md dark:bg-[rgba(18,26,38,0.82)] lg:pb-0">
      {/* Search Bar */}
      <div className="relative w-full lg:max-w-md">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search size={16} className="text-slate-400 dark:text-[#8ea2bf]" />
        </div>
        <S.Input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          style={{ paddingLeft: '2.75rem' }}
          className="h-10 bg-white shadow-sm dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] dark:text-[#e8eef8] dark:placeholder:text-[#8ea2bf] lg:h-11 lg:shadow-none"
        />
      </div>

      {/* Mobile Actions: Combined Filter/Export */}
      <div className="flex lg:hidden items-center gap-2">
         <S.IconButton onClick={onFilterClick} className="border border-slate-100 bg-slate-50 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#d5e4ff]">
            <Filter size={18} />
         </S.IconButton>
         <S.IconButton onClick={onExportClick} className="border border-slate-100 bg-slate-50 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#d5e4ff]">
            <Download size={18} />
         </S.IconButton>
      </div>

      {/* Desktop Spacer */}
      <div className="hidden lg:block flex-1" />

      {/* Desktop Actions */}
      <S.FilterGroup className="hidden lg:flex">
        <S.Button 
          variant="outline" 
          size="md" 
          onClick={onFilterClick} 
          title="Filters"
          className="gap-2"
        >
          <Filter size={16} />
          <span>Filter</span>
        </S.Button>
        
        <S.Button 
          variant="outline" 
          size="md" 
          onClick={onExportClick} 
          title="Export as PDF"
          className="gap-2"
        >
          <Download size={16} />
          <span>Export</span>
        </S.Button>

        {onImportClick && (
          <S.Button 
            variant="outline" 
            size="md" 
            onClick={onImportClick} 
            title="Import CSV"
            className="gap-2"
          >
            <Plus size={16} className="rotate-45" />
            <span>Import</span>
          </S.Button>
        )}

        {showAdd && (
          <S.Button variant="primary" size="md" onClick={onAddClick} className="gap-2">
            <Plus size={16} />
            <span>Add New</span>
          </S.Button>
        )}
      </S.FilterGroup>
    </S.ActionRow>
  );
};

export default UniversalTableHeader;
