import React, { useState, useEffect, useMemo } from "react";
import {
	faTruck,
	faLocationDot,
	faPhone,
	faSquareCheck,
	faClock,
	faLocationArrow,
	faCircleCheck,
	faCalendar,
	faChevronRight,
	faTableCellsLarge,
	faList,
	faCircleExclamation,
	faBox,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAppSelector } from "../../../app/store";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../../app/components/ui/tabs";
import DeviceGuard from "../../../app/components/layout/DeviceGuard";
import ResponsiveHeader from "../../../app/components/ui/ResponsiveHeader";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { DataTable } from "../../../app/components/ui/DataTable";
import UniversalTableHeader from "../../../app/components/ui/UniversalTableHeader";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";
import {
	useGetActiveDeliveriesQuery,
	useUpdateDeliveryStatusMutation,
} from "../api/deliveryApi";
import { useGetPurchaseOrdersQuery } from "../../suppliers/api/supplierApi";
import { useGetStaffQuery } from "../../users/api/staffApi";
import HotspotMap from "../components/HotspotMap";

interface DeliveryItem {
	id: string;
	orderId?: string;
	customer: string;
	address: string;
	status:
		| "pending"
		| "in_transit"
		| "delivered"
		| "rescheduled"
		| "cancelled"
		| "failed";
	priority: "high" | "normal" | "express";
	weight: string;
	driver?: string;
	phone?: string;
	additional_notes?: string;
	distance_km?: number;
	gas_price?: number;
	preferred_window?: string;
}

const STATUS_TABS = [
	{ id: "pending", label: "Pending", icon: faClock, color: "text-slate-400" },
	{
		id: "in_transit",
		label: "In Transit",
		icon: faLocationArrow,
		color: "text-blue-500",
	},
	{
		id: "delivered",
		label: "Received",
		icon: faCircleCheck,
		color: "text-emerald-500",
	},
	{
		id: "rescheduled",
		label: "Rescheduled",
		icon: faCalendar,
		color: "text-amber-500",
	},
	{
		id: "cancelled",
		label: "Cancelled",
		icon: faCircleExclamation,
		color: "text-rose-500",
	},
	{
		id: "map",
		label: "Route Map",
		icon: faLocationDot,
		color: "text-blue-600",
	},
] as const;

export default function DeliveryBoard() {
	const [activeView, setActiveView] = useState<"sales" | "procurement">(
		"sales",
	);
	const [searchQuery, setSearchQuery] = useState("");
	const [isMobile, setIsMobile] = useState(false);
	const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
	const [selectedItem, setSelectedItem] = useState<DeliveryItem | null>(null);
	const { data: staffData } = useGetStaffQuery({
		pageNumber: 1,
		pageSize: 100,
	});
	const staffInformation = useMemo(() => staffData?.data || [], [staffData]);

	const { data: deliveriesRaw, isLoading: deliveriesLoading } =
		useGetActiveDeliveriesQuery();
	const { data: poRaw, isLoading: poLoading } = useGetPurchaseOrdersQuery();

	const deliveries = useMemo(() => {
		return Array.isArray(deliveriesRaw)
			? deliveriesRaw
			: Array.isArray((deliveriesRaw as any)?.data)
				? (deliveriesRaw as any).data
				: [];
	}, [deliveriesRaw]);

	const purchaseOrders = useMemo(() => {
		return Array.isArray(poRaw)
			? poRaw
			: Array.isArray((poRaw as any)?.data)
				? (poRaw as any).data
				: [];
	}, [poRaw]);

	const salesItems: DeliveryItem[] = useMemo(() => {
		return deliveries.map((d: any) => ({
			id: d.order_id,
			orderId: d.order_id,
			customer: d.recipient,
			address: d.location,
			status: d.delivery_status as any,
			priority: d.priority === "express" ? "high" : "normal",
			weight: d.total_weight_kg ? `${d.total_weight_kg} kg` : "N/A",
			driver: d.driver,
			phone: d.phone,
			additional_notes: d.additional_notes,
			distance_km: d.distance_km,
			gas_price: d.gas_price_at_time,
			preferred_window: d.preferred_time
				? new Date(d.preferred_time).toLocaleTimeString([], {
						hour: "2-digit",
						minute: "2-digit",
					})
				: undefined,
		}));
	}, [deliveries]);

	const poItems: DeliveryItem[] = useMemo(() => {
		const getProcurementStatus = (
			purchaseOrder: any,
		): DeliveryItem["status"] => {
			const statusCode = Number(purchaseOrder.status_int);
			if (!Number.isNaN(statusCode)) {
				switch (statusCode) {
					case 0:
						return "pending";
					case 1:
						return "in_transit";
					case 2:
						return "delivered";
					case 3:
						return "rescheduled";
					case 4:
						return "cancelled";
					default:
						break;
				}
			}

			const statusText = String(purchaseOrder.status || "").toLowerCase();
			if (statusText === "pending") return "pending";
			if (statusText === "in-transit" || statusText === "in_transit") {
				return "in_transit";
			}
			if (statusText === "received" || statusText === "delivered") {
				return "delivered";
			}
			if (statusText === "rescheduled") return "rescheduled";
			if (statusText === "cancelled" || statusText === "canceled") {
				return "cancelled";
			}

			return "pending";
		};

		return purchaseOrders.map((p: any) => ({
			id: p.po_id || "NEW",
			customer: p.supplier?.supplier_name || "Unknown Supplier",
			address:
				p.destination_warehouse?.location_address ||
				p.destination_warehouse?.warehouse_name ||
				"Warehouse Node",
			status: getProcurementStatus(p),
			priority: "normal",
			weight: `${p.total_amount.toLocaleString()} ₱`,
		}));
	}, [purchaseOrders]);

	useEffect(() => {
		const checkMobile = () => setIsMobile(window.innerWidth < 1024);
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
	}, []);

	const [updateStatus] = useUpdateDeliveryStatusMutation();
	const handleUpdateStatus = async (id: string, newStatus: any) => {
		try {
			if (activeView === "sales") {
				await updateStatus({ order_id: id, status: newStatus }).unwrap();
			}
		} catch (err) {
			console.error("Failed to update status", err);
		}
	};

	const currentItems = (activeView === "sales" ? salesItems : poItems).filter(
		(i: DeliveryItem) =>
			i.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
			i.customer.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	return (
		<DeviceGuard allowed="any">
			<div className="flex flex-col h-full w-full">
				<ResponsiveHeader
					title="Logistics Overview"
					subtitle="Cross-Border Fulfillment Governance"
					actions={
						<div className="flex gap-1 rounded-xl border border-slate-100 bg-white p-1 shadow-sm transition-all duration-300 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(22,30,42,0.92)]">
							<button
								onClick={() => setActiveView("sales")}
								className={cn(
									"flex items-center gap-2 px-3 sm:px-5 py-2 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all",
									activeView === "sales"
										? "bg-slate-900 text-white dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8]"
										: "text-slate-400 hover:text-slate-600 dark:text-[#8ea2bf] dark:hover:text-[#d5e4ff]",
								)}
							>
								<FontAwesomeIcon icon={faBox} style={{ fontSize: "14px" }} />
								<span className="hidden xs:inline">Fulfillment</span>
							</button>
							<button
								onClick={() => setActiveView("procurement")}
								className={cn(
									"flex items-center gap-2 px-3 sm:px-5 py-2 rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all",
									activeView === "procurement"
										? "bg-slate-900 text-white dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8]"
										: "text-slate-400 hover:text-slate-600 dark:text-[#8ea2bf] dark:hover:text-[#d5e4ff]",
								)}
							>
								<FontAwesomeIcon icon={faTruck} style={{ fontSize: "14px" }} />
								<span className="hidden xs:inline">Inbound</span>
							</button>
						</div>
					}
				/>

				<UniversalTableHeader
					searchTerm={searchQuery}
					onSearchChange={setSearchQuery}
					showAdd={false}
					searchPlaceholder="Filter logistics chain..."
				/>

				<div className="mt-4 flex-1 overflow-hidden min-h-0">
					<Tabs
						defaultValue="pending"
						className="h-full flex flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm dark:border-[rgba(120,167,255,0.18)] dark:bg-[rgba(18,30,48,0.94)]"
					>
						<div className="flex items-center justify-between border-b border-slate-50 p-3 shrink-0 dark:border-[rgba(148,163,184,0.12)]">
							<TabsList className="rounded-lg bg-slate-50 p-1 dark:bg-[rgba(15,26,42,0.96)]">
								{STATUS_TABS.map((col) => (
									<TabsTrigger
										key={col.id}
										value={col.id}
										className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 data-[state=active]:bg-white data-[state=active]:shadow-sm dark:text-[#a6b4c8] dark:data-[state=active]:bg-[rgba(120,167,255,0.16)] dark:data-[state=active]:text-[#e8eef8] dark:data-[state=active]:shadow-none"
									>
										<div className="flex items-center gap-2">
											<FontAwesomeIcon
												icon={col.icon}
												className={col.color}
												style={{ fontSize: "12px" }}
											/>
											{col.label}
										</div>
									</TabsTrigger>
								))}
							</TabsList>
							<div className="flex items-center gap-2 pr-2">
								<span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-[#8ea2bf]">
									Active Chain:
								</span>
								<span className="text-[10px] font-black text-blue-500 uppercase">
									{activeView}
								</span>
							</div>
						</div>
						{STATUS_TABS.map((col) => (
							<TabsContent
								key={col.id}
								value={col.id}
								className="flex-1 m-0 min-h-0 overflow-hidden"
							>
								<DataTable
									data={currentItems.filter((i) => i.status === col.id)}
									isLoading={
										activeView === "sales" ? deliveriesLoading : poLoading
									}
									columns={[
										{
											header: "Reference ID",
											accessorKey: "id",
											responsiveHidden: true,
										},
										{ header: "Entity", accessorKey: "customer" },
										{
											header: "Destination",
											accessorKey: "address",
											responsiveHidden: true,
										},
										{
											header:
												activeView === "procurement"
													? "Nominal Cost"
													: "Load Metric",
											accessorKey: "weight",
											cell: ({ row }: any) => (
												<span className="font-mono text-[11px] font-black">
													{row.weight}
												</span>
											),
										},
										{
											header: "Status",
											accessorKey: "status",
											cell: ({ row }: any) => (
												<span
													className={cn(
														"px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
														row.status === "delivered"
															? "bg-emerald-50 text-emerald-500 border-emerald-100"
															: row.status === "in_transit"
																? "bg-blue-50 text-blue-500 border-blue-100"
																: row.status === "rescheduled"
																	? "bg-amber-50 text-amber-600 border-amber-200"
																	: row.status === "cancelled"
																		? "bg-rose-50 text-rose-600 border-rose-200"
																		: "bg-slate-100 text-slate-400 border-slate-200",
													)}
												>
													{row.status}
												</span>
											),
										},
									]}
									onRowClick={(row: any) => setSelectedItem(row)}
									className="border-none shadow-none"
								/>
							</TabsContent>
						))}
						<TabsContent value="map" className="flex-1 m-0 min-h-0">
							<div className="h-full p-4">
								<HotspotMap
									hotspots={currentItems.map((item) => ({
										name: item.customer,
										density: 1,
										lat: item.id.includes("10.") ? 10.1 : undefined, // Placeholder if no lat/lng
										lng: item.id.includes("123.") ? 123.6 : undefined,
									}))}
									height="100%"
								/>
							</div>
						</TabsContent>
					</Tabs>
				</div>

				<RightDrawer
					isOpen={!!selectedItem}
					onClose={() => setSelectedItem(null)}
					title={selectedItem?.id || "Shipment Detail"}
					description="Delivery Logistics Context"
					footer={
						<div className="flex gap-2 w-full">
							<div className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-black uppercase text-slate-500 dark:border-[rgba(120,167,255,0.18)] dark:bg-[rgba(18,30,48,0.94)] dark:text-[#b6c6dc]">
								Driver assignment not available in current API
							</div>
							<B.Button
								variant="primary"
								className="flex-1 py-2.5 text-[10px] font-black uppercase"
							>
								Print Pass
							</B.Button>
						</div>
					}
				>
					{selectedItem && (
						<div className="space-y-4">
							<div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-4 dark:border-[rgba(120,167,255,0.18)] dark:bg-[rgba(18,30,48,0.94)]">
								<div>
									<h3 className="text-xs font-black text-slate-900 uppercase tracking-tight truncate max-w-[200px]">
										{selectedItem.customer}
									</h3>
									<a
										href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedItem.address)}`}
										target="_blank"
										rel="noopener noreferrer"
										className="text-[9px] font-bold text-blue-600 mt-1 hover:underline block"
										title="Open in Maps"
									>
										{selectedItem.address}
									</a>
									{selectedItem.additional_notes && (
										<p className="text-[9px] font-medium text-amber-600 mt-1 italic">
											Note: {selectedItem.additional_notes}
										</p>
									)}
								</div>
							</div>

							<div className="flex gap-3">
								<a
									href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedItem.address)}`}
									target="_blank"
									rel="noopener noreferrer"
									className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
								>
									<FontAwesomeIcon
										icon={faLocationArrow}
										style={{ fontSize: "14px" }}
									/>
									Get Directions
								</a>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
								<div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-[rgba(120,167,255,0.18)] dark:bg-[rgba(18,30,48,0.94)]">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Distance
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<FontAwesomeIcon
											icon={faLocationDot}
											className="text-blue-500"
											style={{ fontSize: "14px" }}
										/>
										{selectedItem.distance_km
											? `${selectedItem.distance_km} km`
											: "N/A"}
									</div>
								</div>
								<div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-[rgba(120,167,255,0.18)] dark:bg-[rgba(18,30,48,0.94)]">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Gas Market Price
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<FontAwesomeIcon
											icon={faCircleCheck}
											className="text-emerald-500"
											style={{ fontSize: "14px" }}
										/>
										{selectedItem.gas_price
											? `${selectedItem.gas_price.toLocaleString()} ₱/L`
											: "62.40 ₱/L"}
									</div>
								</div>
								<div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-[rgba(120,167,255,0.18)] dark:bg-[rgba(18,30,48,0.94)]">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Assigned Agent
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<FontAwesomeIcon
											icon={faPhone}
											className="text-blue-500"
											style={{ fontSize: "14px" }}
										/>
										{(() => {
											const staff = staffInformation.find(
												(s: any) => s.staff_id === selectedItem.driver,
											);
											return staff
												? `${staff.firstname} ${staff.lastname}`.trim() ||
														staff.username
												: selectedItem.driver || "Unassigned";
										})()}
									</div>
								</div>
								<div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-[rgba(120,167,255,0.18)] dark:bg-[rgba(18,30,48,0.94)]">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Contact Detail
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<FontAwesomeIcon
											icon={faPhone}
											className="text-blue-500"
											style={{ fontSize: "14px" }}
										/>
										{selectedItem.phone || "N/A"}
									</div>
								</div>
								<div className="col-span-2 rounded-lg border border-slate-100 bg-white p-3 dark:border-[rgba(120,167,255,0.18)] dark:bg-[rgba(18,30,48,0.94)]">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Preferred Window
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<FontAwesomeIcon
											icon={faClock}
											className="text-blue-500"
											style={{ fontSize: "14px" }}
										/>
										{selectedItem.preferred_window || "14:00 - 16:00"}
									</div>
								</div>
							</div>
						</div>
					)}
				</RightDrawer>
			</div>
		</DeviceGuard>
	);
}
