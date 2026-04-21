import React, { useState, useEffect, useMemo } from "react";
import {
	Truck,
	MapPin,
	Phone,
	PackageCheck,
	Clock,
	Navigation,
	CheckCircle2,
	Calendar,
	ChevronRight,
	LayoutGrid,
	List,
	AlertCircle,
	CheckCircle,
	Package,
} from "lucide-react";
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
	useAssignDriverMutation,
} from "../api/deliveryApi";
import { useGetPurchaseOrdersQuery } from "../../suppliers/api/supplierApi";
import { useGetStaffQuery } from "../../users/api/staffApi";

interface DeliveryItem {
	id: string;
	customer: string;
	address: string;
	status: "pending" | "in_transit" | "delivered" | "failed";
	priority: "high" | "normal" | "express";
	weight: string;
	driver?: string;
	phone?: string;
	additional_notes?: string;
	distance_km?: number;
	gas_price?: number;
	preferred_window?: string;
}

const COLUMNS = [
	{ id: "pending", label: "Queued", icon: Clock, color: "text-slate-400" },
	{
		id: "in_transit",
		label: "In Transit",
		icon: Navigation,
		color: "text-blue-500",
	},
	{
		id: "delivered",
		label: "Delivered",
		icon: CheckCircle2,
		color: "text-emerald-500",
	},
];

export default function DeliveryBoard() {
	const [activeView, setActiveView] = useState<"sales" | "procurement">(
		"sales",
	);
	const [searchQuery, setSearchQuery] = useState("");
	const [isMobile, setIsMobile] = useState(false);
	const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
	const [selectedItem, setSelectedItem] = useState<DeliveryItem | null>(null);

	const { data: deliveriesRaw, isLoading: deliveriesLoading } =
		useGetActiveDeliveriesQuery();
	const { data: poRaw, isLoading: poLoading } = useGetPurchaseOrdersQuery();

	const salesItems: DeliveryItem[] = useMemo(() => {
		return (deliveriesRaw || []).map((d) => ({
			id: `DLV-${d.delivery_info_id}`,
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
	}, [deliveriesRaw]);

	const poItems: DeliveryItem[] = useMemo(() => {
		return (poRaw || []).map((p) => ({
			id: `PO-${p.po_id?.toString().substring(0, 8) || "NEW"}`,
			customer: p.supplier?.supplier_name || "Unknown Supplier",
			address: p.destination_warehouse?.location_address || "Warehouse Node",
			status:
				p.status === "ordered"
					? "in_transit"
					: p.status === "received"
						? "delivered"
						: "pending",
			priority: "normal",
			weight: `${p.total_amount.toLocaleString()} PHP`,
		}));
	}, [poRaw]);

	useEffect(() => {
		const checkMobile = () => setIsMobile(window.innerWidth < 1024);
		checkMobile();
		window.addEventListener("resize", checkMobile);
		return () => window.removeEventListener("resize", checkMobile);
	}, []);

	const [updateStatus] = useUpdateDeliveryStatusMutation();
	const [assignDriver] = useAssignDriverMutation();
	const { data: staffData } = useGetStaffQuery({
		pageNumber: 1,
		pageSize: 100,
	});

	const drivers = useMemo(() => {
		return (staffData?.data || []).filter((s) => s.staff_type === "driver");
	}, [staffData]);

	const handleUpdateStatus = async (id: string, newStatus: any) => {
		try {
			const orderId = id.split("-")[1];
			// If it's a PO, we might handle it differently, but for sales fulfillment:
			if (id.startsWith("DLV")) {
				await updateStatus({ order_id: orderId, status: newStatus }).unwrap();
			}
		} catch (err) {
			console.error("Failed to update status", err);
		}
	};

	const handleAssignDriver = async (orderId: string, driverId: string) => {
		try {
			const cleanOrderId = orderId.split("-")[1];
			await assignDriver({
				order_id: cleanOrderId,
				driver_id: driverId,
			}).unwrap();
			setSelectedItem(null);
		} catch (err) {
			console.error("Failed to assign driver", err);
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
						<div className="flex bg-white p-1 rounded-2xl gap-1 border border-slate-100 shadow-sm transition-all duration-300">
							<button
								onClick={() => setActiveView("sales")}
								className={cn(
									"flex items-center gap-2 px-3 sm:px-6 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all",
									activeView === "sales"
										? "bg-slate-900 text-white"
										: "text-slate-400 hover:text-slate-600",
								)}
							>
								<Package size={14} />
								<span className="hidden xs:inline">Fulfillment</span>
							</button>
							<button
								onClick={() => setActiveView("procurement")}
								className={cn(
									"flex items-center gap-2 px-3 sm:px-6 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase tracking-widest transition-all",
									activeView === "procurement"
										? "bg-slate-900 text-white"
										: "text-slate-400 hover:text-slate-600",
								)}
							>
								<Truck size={14} />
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

				<div className="mt-8 flex-1 overflow-hidden min-h-0">
					<Tabs
						defaultValue="pending"
						className="h-full flex flex-col bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm"
					>
						<div className="p-6 border-b border-slate-50 flex items-center justify-between shrink-0">
							<TabsList className="bg-slate-50 p-1 rounded-lg">
								{COLUMNS.map((col) => (
									<TabsTrigger
										key={col.id}
										value={col.id}
										className="px-6 py-2 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm"
									>
										<div className="flex items-center gap-2">
											<col.icon size={12} className={col.color} />
											{activeView === "procurement" && col.id === "delivered"
												? "Received"
												: col.label}
										</div>
									</TabsTrigger>
								))}
							</TabsList>
							<div className="flex items-center gap-2 pr-2">
								<span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
									Active Chain:
								</span>
								<span className="text-[10px] font-black text-blue-500 uppercase">
									{activeView}
								</span>
							</div>
						</div>
						{COLUMNS.map((col) => (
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
					</Tabs>
				</div>

				<RightDrawer
					isOpen={!!selectedItem}
					onClose={() => setSelectedItem(null)}
					title={selectedItem?.id || "Shipment Detail"}
					description="Delivery Logistics Context"
					footer={
						<div className="flex gap-3 w-full">
							<div className="flex-1">
								<select
									className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase"
									onChange={(e) => {
										if (e.target.value && selectedItem) {
											handleAssignDriver(selectedItem.id, e.target.value);
										}
									}}
									value=""
								>
									<option value="">Assign Driver</option>
									{drivers.map((d) => (
										<option key={d.staff_id} value={d.staff_id}>
											{d.information?.firstname} {d.information?.lastname}
										</option>
									))}
								</select>
							</div>
							<B.Button
								variant="primary"
								className="flex-1 py-3 text-[10px] font-black uppercase"
							>
								Print Pass
							</B.Button>
						</div>
					}
				>
					{selectedItem && (
						<div className="space-y-6">
							<div className="p-6 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-4">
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

							<div className="flex gap-4">
								<a 
									href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedItem.address)}`}
									target="_blank"
									rel="noopener noreferrer"
									className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all"
								>
									<Navigation size={14} />
									Get Directions
								</a>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div className="p-4 bg-white border border-slate-100 rounded-lg">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Distance
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<MapPin size={14} className="text-blue-500" />
										{selectedItem.distance_km
											? `${selectedItem.distance_km} km`
											: "N/A"}
									</div>
								</div>
								<div className="p-4 bg-white border border-slate-100 rounded-lg">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Gas Market Price
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<CheckCircle size={14} className="text-emerald-500" />
										{selectedItem.gas_price
											? `${selectedItem.gas_price.toLocaleString()} PHP/L`
											: "62.40 PHP/L"}
									</div>
								</div>
								<div className="p-4 bg-white border border-slate-100 rounded-lg">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Assigned Agent
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<Phone size={14} className="text-blue-500" />
										{selectedItem.driver || "Unassigned"}
									</div>
								</div>
								<div className="p-4 bg-white border border-slate-100 rounded-lg">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Contact Detail
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<Phone size={14} className="text-blue-500" />
										{selectedItem.phone || "N/A"}
									</div>
								</div>
								<div className="p-4 bg-white border border-slate-100 rounded-lg col-span-2">
									<span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block mb-2">
										Preferred Window
									</span>
									<div className="flex items-center gap-2 text-slate-900 font-bold uppercase text-xs">
										<Clock size={14} className="text-blue-500" />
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
