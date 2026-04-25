import React, { createContext, useContext, useState, ReactNode } from "react";
import { IconProp } from "@fortawesome/fontawesome-svg-core";

export interface TabConfig {
	id: string;
	label: string;
	icon?: IconProp;
}

interface PageTabsContextType {
	tabs: TabConfig[];
	activeTab: string;
	onTabChange: ((tabId: string) => void) | null;
	setTabs: (tabs: TabConfig[], onTabChange?: (tabId: string) => void) => void;
	setActiveTab: (tabId: string) => void;
	clearTabs: () => void;
}

const PageTabsContext = createContext<PageTabsContextType | undefined>(undefined);

export function PageTabsProvider({ children }: { children: ReactNode }) {
	const [tabs, setTabsState] = useState<TabConfig[]>([]);
	const [activeTab, setActiveTabState] = useState<string>("");
	const [onTabChange, setOnTabChange] = useState<((tabId: string) => void) | null>(null);

	const setTabs = React.useCallback((newTabs: TabConfig[], callback?: (tabId: string) => void) => {
		setTabsState(newTabs);
		if (callback) setOnTabChange(() => callback);
	}, []);

	const setActiveTab = React.useCallback((tabId: string) => {
		setActiveTabState(tabId);
		if (onTabChange) onTabChange(tabId);
	}, [onTabChange]);

	const clearTabs = React.useCallback(() => {
		setTabsState([]);
		setActiveTabState("");
		setOnTabChange(null);
	}, []);

	const value = React.useMemo(() => ({
		tabs,
		activeTab,
		onTabChange,
		setTabs,
		setActiveTab,
		clearTabs
	}), [tabs, activeTab, onTabChange, setTabs, setActiveTab, clearTabs]);

	return (
		<PageTabsContext.Provider value={value}>
			{children}
		</PageTabsContext.Provider>
	);
}

export function usePageTabs() {
	const context = useContext(PageTabsContext);
	if (!context) {
		throw new Error("usePageTabs must be used within a PageTabsProvider");
	}
	return context;
}
