import React, { useEffect, useState } from "react";
import { Command } from "cmdk";
import { 
  Search, 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Settings, 
  Truck,
  MessageSquare,
  TrendingUp
} from "lucide-react";
import { useNavigate } from "react-router";
import * as S from "./CommandPalette.styles";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const navigateTo = (path: string) => {
    navigate(path);
    onClose();
    setSearch("");
  };

  if (!isOpen) return null;

  return (
    <S.Overlay onClick={onClose}>
      <S.DialogContainer onClick={(e) => e.stopPropagation()}>
        <Command label="Global Command Palette" value={search} onValueChange={setSearch}>
          <div className="flex items-center border-b border-slate-100 px-4">
            <Search className="mr-3 h-5 w-5 text-slate-400" />
            <Command.Input 
              placeholder="Search actions, pages, or entities..." 
              className="flex-1 h-16 bg-transparent outline-none text-slate-900 font-medium"
            />
            <kbd className="hidden sm:inline-flex h-6 items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 font-mono text-[10px] font-medium text-slate-500 opacity-100">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[350px] overflow-y-auto p-3 custom-scrollbar">
            <Command.Empty className="py-6 text-center text-sm text-slate-400">
              No results found for "{search}"
            </Command.Empty>

            <Command.Group heading="Navigation" className="px-2 pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <CommandItem icon={LayoutDashboard} onSelect={() => navigateTo("/")}>
                Dashboard Overview
              </CommandItem>
              <CommandItem icon={ShoppingCart} onSelect={() => navigateTo("/pos")}>
                POS Terminal
              </CommandItem>
              <CommandItem icon={Package} onSelect={() => navigateTo("/warehouse")}>
                Warehouse Ops
              </CommandItem>
              <CommandItem icon={Truck} onSelect={() => navigateTo("/dispatch")}>
                Dispatch Hub
              </CommandItem>
            </Command.Group>

            <Command.Separator className="h-px bg-slate-100 my-2" />

            <Command.Group heading="Admin Operations" className="px-2 pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <CommandItem icon={Users} onSelect={() => navigateTo("/admin/users")}>
                User Management
              </CommandItem>
              <CommandItem icon={TrendingUp} onSelect={() => navigateTo("/admin/finance")}>
                Finance Reports
              </CommandItem>
              <CommandItem icon={Settings} onSelect={() => navigateTo("/admin/settings")}>
                System Settings
              </CommandItem>
            </Command.Group>

            <Command.Separator className="h-px bg-slate-100 my-2" />

            <Command.Group heading="Quick Actions" className="px-2 pb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
              <CommandItem icon={MessageSquare} shortcut="⌘ M" onSelect={() => {/* Trigger message drawer logic if needed */}}>
                Supplier Messenger
              </CommandItem>
            </Command.Group>
          </Command.List>
        </Command>
      </S.DialogContainer>
    </S.Overlay>
  );
};

const CommandItem = ({ 
  children, 
  icon: Icon, 
  onSelect, 
  shortcut 
}: { 
  children: React.ReactNode; 
  icon: any; 
  onSelect: () => void;
  shortcut?: string;
}) => (
  <Command.Item
    onSelect={onSelect}
    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-4 text-sm font-bold text-slate-700 transition-all hover:bg-slate-50 aria-selected:bg-slate-100 aria-selected:text-slate-900"
  >
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-100 text-slate-500 shadow-sm transition-colors group-aria-selected:border-blue-100 group-aria-selected:text-blue-600">
      <Icon className="h-5 w-5" />
    </div>
    <span className="flex-1">{children}</span>
    {shortcut && (
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
        {shortcut}
      </span>
    )}
  </Command.Item>
);

export default CommandPalette;
