import React from "react";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription 
} from "./sheet";

interface RightDrawerProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

const RightDrawer: React.FC<RightDrawerProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  description, 
  children 
}) => {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="bg-white border-l border-slate-100 sm:max-w-xl p-0 flex flex-col">
        <SheetHeader className="p-8 border-b border-slate-50 shrink-0">
          <SheetTitle className="text-xl font-black text-slate-900 uppercase tracking-tighter">
            {title}
          </SheetTitle>
          {description && (
            <SheetDescription className="text-xs font-black uppercase tracking-widest text-slate-400">
              {description}
            </SheetDescription>
          )}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default RightDrawer;
