import React, { useState, useEffect } from "react";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription 
} from "./sheet";
import { cn } from "./utils";

interface RightDrawerProps {
  isOpen: boolean;
  onClose: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const RightDrawer: React.FC<RightDrawerProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  description, 
  children,
  footer
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent 
        side={isMobile ? "bottom" : "right"}
        className={cn(
          "bg-white border-slate-100 flex flex-col p-0",
          isMobile ? "h-[85vh] rounded-t-[2.5rem] border-t" : "sm:max-w-xl border-l"
        )}
      >
        <SheetHeader className={cn(
          "p-8 border-b border-slate-50 shrink-0",
          isMobile && "pb-6 pt-10"
        )}>
           {isMobile && (
             <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-slate-100 rounded-full" />
           )}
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
        {footer && (
          <div className="p-6 pb-10 lg:pb-6 border-t border-slate-100 bg-slate-50/50 shrink-0">
            {footer}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default RightDrawer;
