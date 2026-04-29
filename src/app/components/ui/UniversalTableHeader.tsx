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
  showAdd = false
}) => {
  return (
    <S.ActionRow className="sticky top-0 z-30 mb-2 bg-white/80 pb-2 backdrop-blur-md dark:bg-[rgba(18,26,38,0.82)] lg:pb-0 flex items-center justify-between w-full gap-2">
      {/* Search Bar */}
      <div className="relative flex-1 min-w-0">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search size={16} className="text-slate-400 dark:text-[#8ea2bf]" />
        </div>
        <S.Input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          style={{ paddingLeft: '2.75rem' }}
          className="h-10 bg-white shadow-sm dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] dark:text-[#e8eef8] dark:placeholder:text-[#8ea2bf] lg:h-11 lg:shadow-none w-full"
        />
      </div>

      {/* Actions: Icon-only buttons in one row */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
         {onFilterClick && (
           <S.IconButton 
             onClick={onFilterClick} 
             title="Filters"
             className="border border-slate-100 bg-slate-50 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#d5e4ff]"
           >
              <Filter size={18} />
           </S.IconButton>
         )}
         
         {onExportClick && (
           <S.IconButton 
             onClick={onExportClick} 
             title="Export"
             className="border border-slate-100 bg-slate-50 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#d5e4ff]"
           >
              <Download size={18} />
           </S.IconButton>
         )}

         {onImportClick && (
           <S.IconButton 
             onClick={onImportClick} 
             title="Import CSV"
             className="border border-slate-100 bg-slate-50 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#d5e4ff]"
           >
             <Plus size={18} className="rotate-45" />
           </S.IconButton>
         )}

         {showAdd && onAddClick && (
           <S.IconButton 
             onClick={onAddClick} 
             title="Add New"
             className="bg-primary text-white hover:bg-primary/90"
           >
             <Plus size={18} />
           </S.IconButton>
         )}
      </div>
    </S.ActionRow>
  );
};

export default UniversalTableHeader;
