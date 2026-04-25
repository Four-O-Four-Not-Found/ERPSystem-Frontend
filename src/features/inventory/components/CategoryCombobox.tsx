"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { cn } from "../../../app/components/ui/utils";
import { Button } from "../../../app/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../../app/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../app/components/ui/popover";
import { normalizeCategory } from "../../../core/utils/sanitization";

interface CategoryComboboxProps {
  value: string;
  onChange: (value: string) => void;
  existingCategories: string[];
  disabled?: boolean;
}

const DEFAULT_HARDWARE_CATEGORIES = [
  "Hand Tools",
  "Power Tools",
  "Fasteners & Hardware",
  "Electrical",
  "Plumbing",
  "Structural & Building",
  "Safety Gear",
  "Paint & Adhesives",
  "Raw Materials",
  "Lumber",
  "Garden & Outdoor",
  "Automotive",
  "Cleaning Supplies",
];

export function CategoryCombobox({
  value,
  onChange,
  existingCategories,
  disabled,
}: CategoryComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  // Merge default categories with existing ones from DB, then normalize and deduplicate
  const allCategories = React.useMemo(() => {
    const combined = [...DEFAULT_HARDWARE_CATEGORIES, ...existingCategories];
    const normalized = combined.map((c) => normalizeCategory(c));
    return Array.from(new Set(normalized)).sort();
  }, [existingCategories]);

  const filteredCategories = React.useMemo(() => {
    if (!search) return allCategories;
    return allCategories.filter((c) =>
      c.toLowerCase().includes(search.toLowerCase())
    );
  }, [allCategories, search]);

  const showCreateOption = 
    search && 
    !allCategories.some((c) => c.toLowerCase() === search.toLowerCase());

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className="w-full justify-between rounded-lg border-slate-200 font-bold text-slate-900 bg-slate-50/50 hover:bg-white transition-all text-sm h-10 px-3"
        >
          {value ? normalizeCategory(value) : "Select or search category..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 border-slate-100 shadow-2xl rounded-xl overflow-hidden" align="start">
        <Command>
          <CommandInput 
            placeholder="Search categories..." 
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className="max-h-[200px]">
            <CommandEmpty className="p-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
              No category found.
            </CommandEmpty>
            <CommandGroup>
              {allCategories.map((category) => (
                <CommandItem
                  key={category}
                  value={category}
                  onSelect={(currentValue) => {
                    onChange(normalizeCategory(currentValue));
                    setOpen(false);
                    setSearch("");
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-slate-700 data-[selected=true]:bg-blue-50 data-[selected=true]:text-blue-900 cursor-pointer transition-colors"
                >
                  <Check
                    className={cn(
                      "h-4 w-4",
                      value.toLowerCase() === category.toLowerCase() ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {category}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          {showCreateOption && (
            <div className="border-t border-slate-50 p-1">
              <CommandItem
                value={search}
                onSelect={() => {
                  onChange(normalizeCategory(search));
                  setOpen(false);
                  setSearch("");
                }}
                className="flex items-center gap-2 px-3 py-2 text-xs font-black uppercase tracking-widest text-blue-600 data-[selected=true]:bg-blue-50 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Create "{normalizeCategory(search)}"
              </CommandItem>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
