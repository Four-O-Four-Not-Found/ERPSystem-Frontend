import React, { useState, useEffect } from "react";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetDescription,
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
	footer,
}) => {
	const [isMobile, setIsMobile] = useState(false);

	useEffect(() => {
		const checkMobile = () => setIsMobile(window.innerWidth < 1024);
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
	}, []);

	return (
		<Sheet open={isOpen} onOpenChange={onClose}>
			<SheetContent
				side={isMobile ? "bottom" : "right"}
				className={cn(
					"flex flex-col border-border bg-card p-0 text-foreground",
					isMobile
						? "h-[88vh] rounded-t-[2rem] border-t"
						: "sm:max-w-xl border-l",
				)}
			>
				<SheetHeader
					className={cn(
						"shrink-0 border-b border-border bg-card/95 p-5 sm:p-6 lg:p-8",
						isMobile && "pb-5 pt-10",
					)}
				>
					{isMobile && (
						<div className="absolute left-1/2 top-3 h-1.5 w-12 -translate-x-1/2 rounded-full bg-border" />
					)}
					<SheetTitle className="text-xl font-black uppercase tracking-tighter text-foreground">
						{title}
					</SheetTitle>
					{description && (
						<SheetDescription className="text-xs font-black uppercase tracking-widest text-mutedForeground">
							{description}
						</SheetDescription>
					)}
				</SheetHeader>
				<div
					className="flex-1 overflow-y-auto custom-scrollbar p-5 sm:p-6 lg:p-8"
					style={{ containerType: "inline-size" }}
				>
					{children}
				</div>
				{footer && (
					<div className="shrink-0 border-t border-border bg-muted/20 p-4 pb-8 sm:p-6 lg:pb-6">
						{footer}
					</div>
				)}
			</SheetContent>
		</Sheet>
	);
};

export default RightDrawer;
