import { useMemo, useState } from "react";
import {
	faChartLine,
	faRoute,
	faTruck,
	faWarehouse,
	faCircleCheck,
	faClock,
	faMapPin,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { cn } from "../../../app/components/ui/utils";
import ResponsiveHeader from "../../../app/components/ui/ResponsiveHeader";
import type { DeliveryTicket } from "../../delivery/api/deliveryApi";

type InventoryManagerOverviewProps = {
	warehouses: any[];
	deliveries: DeliveryTicket[];
	staffMembers: any[];
	loading: boolean;
};

type ManagerTab = "overview" | "hotspots" | "drivers";

function normalizeLocationKey(location: string) {
	const cleaned = String(location || "")
		.replace(/\s+/g, " ")
		.trim();
	if (!cleaned) return "Unspecified Location";
	const firstChunk = cleaned.split(",")[0]?.split("-")[0]?.trim();
	return firstChunk || cleaned;
}

function resolveWarehouseLabel(delivery: DeliveryTicket, warehouses: any[]) {
	const warehouse = warehouses.find(
		(w) => String(w.warehouse_id) === String(delivery.warehouse_id),
	);
	return (
		warehouse?.warehouse_name ||
		delivery.warehouse_name ||
		(delivery.warehouse_id ? `Warehouse #${delivery.warehouse_id}` : "Unlinked")
	);
}

function resolveDriverName(driverId: string, staffMembers: any[]) {
	if (!driverId) return "Unassigned";
	const staff = staffMembers.find((person: any) => {
		const type = String(person.staff_type || person.role || "").toLowerCase();
		return (
			String(person.staff_id) === String(driverId) &&
			(type === "driver" || type === "logistics")
		);
	});
	if (!staff) return driverId;
	return staff.username || staff.name || staff.email || driverId;
}

export default function InventoryManagerOverview({
	warehouses,
	deliveries,
	staffMembers,
	loading,
}: InventoryManagerOverviewProps) {
	const [activeSubTab, setActiveSubTab] = useState<ManagerTab>("overview");

	const managedWarehouseIds = useMemo(
		() => warehouses.map((warehouse: any) => String(warehouse.warehouse_id)),
		[warehouses],
	);

	const scopedDeliveries = useMemo(() => {
		if (managedWarehouseIds.length === 0) return deliveries;
		return deliveries.filter((delivery) => {
			const warehouseId = String(delivery.warehouse_id || "").trim();
			if (!warehouseId) return false;
			return managedWarehouseIds.includes(warehouseId);
		});
	}, [deliveries, managedWarehouseIds]);

	const deliveredDeliveries = useMemo(
		() =>
			scopedDeliveries.filter((delivery) =>
				["delivered", "received"].includes(
					String(delivery.delivery_status).toLowerCase(),
				),
			),
		[scopedDeliveries],
	);

	const managerStats = useMemo(() => {
		const pendingCount = scopedDeliveries.filter((delivery) =>
			["pending", "in_transit"].includes(
				String(delivery.delivery_status).toLowerCase(),
			),
		).length;

		const driverCounts = new Map<string, number>();
		for (const delivery of deliveredDeliveries) {
			const driverId = String(delivery.driver || "").trim();
			if (!driverId) continue;
			driverCounts.set(driverId, (driverCounts.get(driverId) || 0) + 1);
		}

		return {
			delivered: deliveredDeliveries.length,
			pending: pendingCount,
			warehouses: managedWarehouseIds.length,
			activeDrivers: driverCounts.size,
		};
	}, [deliveredDeliveries, managedWarehouseIds.length, scopedDeliveries]);

	const recentDeliveries = useMemo(
		() =>
			[...scopedDeliveries].sort(
				(a, b) =>
					new Date(b.created_at || 0).getTime() -
					new Date(a.created_at || 0).getTime(),
			),
		[scopedDeliveries],
	);

	const hotspotRows = useMemo(() => {
		const hotspotCounts = new Map<
			string,
			{ location: string; warehouse: string; count: number; latestAt: string }
		>();

		for (const delivery of deliveredDeliveries) {
			const location = normalizeLocationKey(delivery.location);
			const warehouse = resolveWarehouseLabel(delivery, warehouses);
			const key = `${location}::${warehouse}`;
			const existing = hotspotCounts.get(key);
			const createdAt = String(delivery.created_at || "");
			if (!existing) {
				hotspotCounts.set(key, {
					location,
					warehouse,
					count: 1,
					latestAt: createdAt,
				});
				continue;
			}

			existing.count += 1;
			if (
				createdAt &&
				new Date(createdAt).getTime() > new Date(existing.latestAt || 0).getTime()
			) {
				existing.latestAt = createdAt;
			}
		}

		return Array.from(hotspotCounts.values())
			.sort((a, b) => b.count - a.count)
			.slice(0, 8);
	}, [deliveredDeliveries, warehouses]);

	const driverRows = useMemo(() => {
		const driverMap = new Map<
			string,
			{ id: string; name: string; delivered: number; latestAt: string }
		>();

		for (const member of staffMembers) {
			const type = String(member.staff_type || member.role || "").toLowerCase();
			if (type !== "driver" && type !== "logistics") continue;
			const id = String(member.staff_id || member.id || "");
			if (!id) continue;
			driverMap.set(id, {
				id,
				name: member.username || member.name || member.email || id,
				delivered: 0,
				latestAt: "",
			});
		}

		for (const delivery of deliveredDeliveries) {
			const driverId = String(delivery.driver || "").trim();
			if (!driverId) continue;
			const existing = driverMap.get(driverId) || {
				id: driverId,
				name: resolveDriverName(driverId, staffMembers),
				delivered: 0,
				latestAt: "",
			};
			existing.delivered += 1;
			const createdAt = String(delivery.created_at || "");
			if (
				createdAt &&
				new Date(createdAt).getTime() > new Date(existing.latestAt || 0).getTime()
			) {
				existing.latestAt = createdAt;
			}
			driverMap.set(driverId, existing);
		}

		return Array.from(driverMap.values()).sort(
			(a, b) => b.delivered - a.delivered,
		);
	}, [deliveredDeliveries, staffMembers]);

	return (
		<div className="h-full overflow-auto bg-background/5 p-3 sm:p-5 custom-scrollbar">
			<div className="mx-auto flex max-w-7xl flex-col gap-4">
				<div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm">
					{(
						[
							{ id: "overview", label: "Overview", icon: faChartLine },
							{ id: "hotspots", label: "Hotspots", icon: faMapPin },
							{ id: "drivers", label: "Drivers", icon: faTruck },
						] as const
					).map((tab) => (
						<button
							key={tab.id}
							type="button"
							onClick={() => setActiveSubTab(tab.id)}
							className={cn(
								"flex items-center gap-2 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] transition",
								activeSubTab === tab.id
									? "bg-primary text-white shadow-sm"
									: "text-mutedForeground hover:bg-muted hover:text-foreground",
							)}
						>
							<FontAwesomeIcon icon={tab.icon} className="text-xs" />
							{tab.label}
						</button>
					))}
				</div>

				{activeSubTab === "overview" && (
					<div className="space-y-4">
						<div className="grid gap-3 md:grid-cols-4">
							{[
								{
									label: "Delivered",
									value: managerStats.delivered,
									icon: faCircleCheck,
								},
								{
									label: "In Queue",
									value: managerStats.pending,
									icon: faClock,
								},
								{
									label: "Warehouses",
									value: managerStats.warehouses,
									icon: faWarehouse,
								},
								{
									label: "Drivers Active",
									value: managerStats.activeDrivers,
									icon: faTruck,
								},
							].map((item) => (
								<div
									key={item.label}
									className="rounded-2xl border border-border bg-card p-4 shadow-sm"
								>
									<div className="flex items-start justify-between gap-3">
										<div>
											<div className="text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
												{item.label}
											</div>
											<div className="mt-2 text-2xl font-black text-foreground">
												{String(item.value).padStart(2, "0")}
											</div>
										</div>
										<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
											<FontAwesomeIcon icon={item.icon} className="text-sm" />
										</div>
									</div>
								</div>
							))}
						</div>

						<ResponsiveHeader
							title="Delivery Information"
							subtitle="Latest warehouse deliveries and dispatch status"
						/>

						<div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
							<div className="overflow-x-auto">
								<table className="min-w-full text-left">
									<thead className="bg-muted/30">
										<tr>
											<th className="px-4 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
												Order
											</th>
											<th className="px-4 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
												Warehouse
											</th>
											<th className="px-4 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
												Driver
											</th>
											<th className="px-4 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
												Location
											</th>
											<th className="px-4 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
												Status
											</th>
											<th className="px-4 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
												Date
											</th>
										</tr>
									</thead>
									<tbody>
										{loading ? (
											<tr>
												<td
													colSpan={6}
													className="px-4 py-12 text-center text-sm font-medium text-mutedForeground"
												>
													Loading delivery information...
												</td>
											</tr>
										) : recentDeliveries.length === 0 ? (
											<tr>
												<td
													colSpan={6}
													className="px-4 py-12 text-center text-sm font-medium text-mutedForeground"
												>
													No delivery records found for your warehouses.
												</td>
											</tr>
										) : (
											recentDeliveries.slice(0, 8).map((delivery) => (
												<tr key={String(delivery.id || delivery.delivery_info_id)}>
													<td className="border-t border-border px-4 py-3 text-xs font-black text-foreground">
														#{delivery.order_id}
													</td>
													<td className="border-t border-border px-4 py-3 text-xs font-medium text-mutedForeground">
														{resolveWarehouseLabel(delivery, warehouses)}
													</td>
													<td className="border-t border-border px-4 py-3 text-xs font-medium text-foreground">
														{resolveDriverName(String(delivery.driver || ""), staffMembers)}
													</td>
													<td className="border-t border-border px-4 py-3 text-xs font-medium text-mutedForeground">
														{delivery.location}
													</td>
													<td className="border-t border-border px-4 py-3">
														<span
															className={cn(
																"rounded-full border px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em]",
																String(delivery.delivery_status).toLowerCase() ===
																	"delivered"
																	? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
																	: "border-amber-500/20 bg-amber-500/10 text-amber-600",
															)}
														>
															{delivery.delivery_status}
														</span>
													</td>
													<td className="border-t border-border px-4 py-3 text-xs font-medium text-mutedForeground">
														{delivery.created_at
															? new Date(delivery.created_at).toLocaleString()
															: "N/A"}
													</td>
												</tr>
											))
										)}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{activeSubTab === "hotspots" && (
					<div className="space-y-4">
						<ResponsiveHeader
							title="Delivery Hotspots"
							subtitle="Delivered shipments grouped by warehouse destination area"
						/>
						<div className="grid gap-3 lg:grid-cols-2">
							{loading ? (
								<div className="rounded-2xl border border-border bg-card p-6 text-sm font-medium text-mutedForeground">
									Loading hotspot data...
								</div>
							) : hotspotRows.length === 0 ? (
								<div className="rounded-2xl border border-border bg-card p-6 text-sm font-medium text-mutedForeground">
									No delivered hotspots found yet.
								</div>
							) : (
								hotspotRows.map((hotspot) => (
									<div
										key={`${hotspot.location}-${hotspot.warehouse}`}
										className="rounded-2xl border border-border bg-card p-5 shadow-sm"
									>
										<div className="flex items-start justify-between gap-4">
											<div>
												<div className="text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
													Hotspot
												</div>
												<h3 className="mt-2 text-lg font-black text-foreground">
													{hotspot.location}
												</h3>
												<p className="mt-1 text-xs font-medium text-mutedForeground">
													{hotspot.warehouse}
												</p>
											</div>
											<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
												<FontAwesomeIcon icon={faRoute} className="text-sm" />
											</div>
										</div>

										<div className="mt-5 flex items-center justify-between text-xs font-black uppercase tracking-[0.16em] text-mutedForeground">
											<span>Delivered Loads</span>
											<span>{String(hotspot.count).padStart(2, "0")}</span>
										</div>
										<div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
											<div
												className="h-full rounded-full bg-rose-500"
												style={{ width: `${Math.min(hotspot.count * 20, 100)}%` }}
											/>
										</div>
										<div className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-mutedForeground">
											Only delivered records from your warehouses are counted here.
										</div>
									</div>
								))
							)}
						</div>
					</div>
				)}

				{activeSubTab === "drivers" && (
					<div className="space-y-4">
						<ResponsiveHeader
							title="Driver Performance"
							subtitle="Delivery counts by assigned driver"
						/>
						<div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
							{loading ? (
								<div className="rounded-2xl border border-border bg-card p-6 text-sm font-medium text-mutedForeground">
									Loading driver data...
								</div>
							) : driverRows.length === 0 ? (
								<div className="rounded-2xl border border-border bg-card p-6 text-sm font-medium text-mutedForeground">
									No drivers with delivery records found.
								</div>
							) : (
								driverRows.map((driver) => (
									<div
										key={driver.id}
										className="rounded-2xl border border-border bg-card p-5 shadow-sm"
									>
										<div className="flex items-start justify-between gap-4">
											<div>
												<div className="text-[10px] font-black uppercase tracking-[0.18em] text-mutedForeground">
													Driver
												</div>
												<h3 className="mt-2 text-lg font-black text-foreground">
													{driver.name}
												</h3>
												<p className="mt-1 text-xs font-medium text-mutedForeground">
													{driver.id}
												</p>
											</div>
											<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
												<FontAwesomeIcon icon={faTruck} className="text-sm" />
											</div>
										</div>

										<div className="mt-5 flex items-center justify-between text-xs font-black uppercase tracking-[0.16em] text-mutedForeground">
											<span>Deliveries Done</span>
											<span>{String(driver.delivered).padStart(2, "0")}</span>
										</div>
										<div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
											<div
												className="h-full rounded-full bg-primary"
												style={{ width: `${Math.min(driver.delivered * 20, 100)}%` }}
											/>
										</div>
										<div className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-mutedForeground">
											Latest delivery activity:{" "}
											{driver.latestAt
												? new Date(driver.latestAt).toLocaleString()
												: "No completed delivery yet"}
										</div>
									</div>
								))
							)}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
