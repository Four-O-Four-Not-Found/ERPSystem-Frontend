import * as React from "react";
import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";
import { usePageTabs, type TabConfig } from "../../context/PageTabsContext";

interface HubPageLayoutProps {
	title?: string;
	subtitle?: string;
	tabs: (TabConfig & { content: React.ReactNode })[];
	activeTab: string;
	onTabChange: (tabId: string) => void;
	rightActions?: React.ReactNode;
	className?: string;
	children?: React.ReactNode;
}

export default function HubPageLayout({
	tabs,
	activeTab,
	onTabChange,
	rightActions,
	className,
	children,
}: HubPageLayoutProps) {
	const {
		setTabs,
		clearTabs,
		setActiveTab: setContextActiveTab,
	} = usePageTabs();

	const lastTabsRef = React.useRef<string>("");

	useEffect(() => {
		const tabMetadata = tabs.map(({ id, label, icon }) => ({
			id,
			label,
			icon,
		}));

		const metadataString = JSON.stringify(tabMetadata);
		
		if (metadataString !== lastTabsRef.current) {
			lastTabsRef.current = metadataString;
			setTabs(tabMetadata, onTabChange);
		}
		
		setContextActiveTab(activeTab);

		return () => {};
	}, [tabs, onTabChange, setTabs, setContextActiveTab, activeTab]);

	return (
		<B.PageContainer className={cn("overflow-hidden flex flex-col", className)}>
			{rightActions && (
				<div className="px-4 py-2 shrink-0 bg-transparent border-b border-border flex justify-end">
					<div className="flex flex-wrap items-center gap-2">
						{rightActions}
					</div>
				</div>
			)}

			<div className="flex-1 min-h-0 overflow-hidden relative">
				<AnimatePresence mode="wait">
					{tabs.map(
						(tab, idx) =>
							(tab.id || `tab-${idx}`) === activeTab && (
								<motion.div
									key={tab.id || `tab-${idx}`}
									initial={{ opacity: 0, x: 20 }}
									animate={{ opacity: 1, x: 0 }}
									exit={{ opacity: 0, x: -20 }}
									transition={{ duration: 0.3, ease: "easeInOut" }}
									className="h-full w-full"
									style={{ containerType: "inline-size" }}
								>
									{tab.content}
								</motion.div>
							),
					)}
				</AnimatePresence>
			</div>
			{children}
		</B.PageContainer>
	);
}
