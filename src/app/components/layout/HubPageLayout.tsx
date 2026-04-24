import * as React from "react";
import { useEffect } from "react";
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

		return () => {
			// Only clear if we are unmounting or if this specific instance is done
			// But careful with clearTabs() as it might clear tabs for a new page mounting
		};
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

			<div className="flex-1 min-h-0 overflow-hidden">
				{tabs.map(
					(tab, idx) =>
						(tab.id || `tab-${idx}`) === activeTab && (
							<div
								key={tab.id || `tab-${idx}`}
								className="h-full"
								style={{ containerType: "inline-size" }}
							>
								{tab.content}
							</div>
						),
				)}
			</div>
			{children}
		</B.PageContainer>
	);
}
