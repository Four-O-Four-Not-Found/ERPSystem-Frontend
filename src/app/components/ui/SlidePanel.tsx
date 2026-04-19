import React from 'react';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription 
} from "./sheet";

interface SlidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  width?: string;
}

const SlidePanel: React.FC<SlidePanelProps> = ({ 
  isOpen, 
  onClose, 
  title, 
  description, 
  children,
  width = "sm:max-w-md"
}) => {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className={width}>
        <SheetHeader className="border-b pb-4 mb-4">
          <SheetTitle className="text-xl font-black uppercase tracking-tight text-slate-900 border-l-4 border-blue-600 pl-4">
            {title}
          </SheetTitle>
          {description && (
            <SheetDescription className="font-medium text-slate-500 pl-4">
              {description}
            </SheetDescription>
          )}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default SlidePanel;
