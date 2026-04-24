import * as React from "react";
import { cn } from "./utils";

interface ResponsiveHeaderProps {
	title: string;
	subtitle?: string;
	actions?: React.ReactNode;
	className?: string;
	size?: "sm" | "md" | "lg";
}

export default function ResponsiveHeader({
	title,
	subtitle,
	actions,
	className,
	size = "md",
}: ResponsiveHeaderProps) {
	return (
		<div className={cn("flex flex-col gap-1 sm:gap-2 mb-6 sm:mb-8", className)}>
			<div className="flex items-center justify-between gap-4">
				<div className="flex flex-col gap-1">
					{/* <h1 
						className={cn(
							"font-black tracking-tight text-foreground transition-all duration-300",
							size === "lg" ? "text-2xl sm:text-4xl" : "text-xl sm:text-3xl"
						)}
					>
						{title}
					</h1>
					{subtitle && (
						<p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-mutedForeground opacity-60">
							{subtitle}
						</p>
					)} */}
				</div>
				{actions && (
					<div className="flex items-center gap-3 shrink-0">
						{actions}
					</div>
				)}
			</div>
		</div>
	);
}
