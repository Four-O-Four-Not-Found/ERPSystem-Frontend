import { useState } from "react";
import {
	faClipboardList,
	faClockRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import PendingDeliveriesPage from "./PendingDeliveriesPage";
import DeliveryHistoryPage from "./DeliveryHistoryPage";

export default function LogisticsHub() {
	const [activeTab, setActiveTab] = useState("pending");

	const tabs = [
		{
			id: "pending",
			label: "Pending Deliveries",
			icon: faClipboardList,
			content: <PendingDeliveriesPage isEmbedded={true} />,
		},
		{
			id: "history",
			label: "Delivery History",
			icon: faClockRotateLeft,
			content: <DeliveryHistoryPage isEmbedded={true} />,
		},
	];

	return (
		<HubPageLayout
			tabs={tabs}
			activeTab={activeTab}
			onTabChange={setActiveTab}
		/>
	);
}
