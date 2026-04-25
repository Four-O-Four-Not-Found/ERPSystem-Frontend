"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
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

interface UOMComboboxProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const UOM_GROUPS = [
  {
    label: "Count & Packaging",
    units: ["pc", "unit", "set", "pack", "box", "case", "dozen", "roll", "bag", "bundle", "sheet", "pair", "each"],
  },
  {
    label: "Mass & Weight",
    units: ["kg", "g", "lb", "ton", "metric ton"],
  },
  {
    label: "Volume & Fluid",
    units: ["L", "mL", "m³", "gal", "drum", "barrel", "can"],
  },
  {
    label: "Length & Dimension",
    units: ["m", "cm", "mm", "in", "ft", "yd", "linear ft", "m²", "ft²"],
  },
];

const ALL_UNITS = UOM_GROUPS.flatMap((g) => g.units);

export function UOMCombobox({
  value,
  onChange,
  disabled,
}: UOMComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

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
          {value ? value : "Select UOM..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 border-slate-100 shadow-2xl rounded-xl overflow-hidden" align="start">
        <Command>
          <CommandInput 
            placeholder="Search units..." 
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className="max-h-[300px]">
            <CommandEmpty className="p-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
              No unit found.
            </CommandEmpty>
            {UOM_GROUPS.map((group) => (
              <CommandGroup key={group.label} heading={group.label}>
                {group.units.map((unit) => (
                  <CommandItem
                    key={unit}
                    value={unit}
                    onSelect={(currentValue) => {
                      onChange(currentValue);
                      setOpen(false);
                      setSearch("");
                    }}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-slate-700 data-[selected=true]:bg-blue-50 data-[selected=true]:text-blue-900 cursor-pointer transition-colors"
                  >
                    <Check
                      className={cn(
                        "h-4 w-4",
                        value.toLowerCase() === unit.toLowerCase() ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {unit}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
          {search && !ALL_UNITS.includes(search.toLowerCase()) && (
            <div className="border-t border-slate-50 p-1">
              <CommandItem
                value={search}
                onSelect={() => {
                  onChange(search);
                  setOpen(false);
                  setSearch("");
                }}
                className="flex items-center gap-2 px-3 py-2 text-xs font-black uppercase tracking-widest text-blue-600 data-[selected=true]:bg-blue-50 cursor-pointer"
              >
                Use custom: "{search}"
              </CommandItem>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
