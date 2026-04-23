import { useMemo, useState } from "react";
import {
	CalendarRange,
	CheckCircle2,
	Clock3,
	Loader2,
	MapPinned,
	PackageCheck,
	Phone,
	Truck,
	XCircle,
} from "lucide-react";
import { useAuth } from "../../../app/auth";
import {
	useGetAllDeliveriesQuery,
	useUpdateDeliveryStatusMutation,
	type DeliveryTicket,
} from "../api/deliveryApi";

type DriverDeliveryStatus = "Delivered" | "Undeliverable";

type DriverDeliveryItem = {
	id: string;
	orderId: string;
	customer: string;
	location: string;
	window: string;
	loadMetric: string;
	contact: string;
	status: string;
	rawStatus: string;
	deliveryDate: Date;
	latitude?: number;
	longitude?: number;
};

type DriverTab = "today" | "next";

function startOfDay(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getScheduleDate(delivery: DeliveryTicket) {
	return new Date(delivery.preferred_time || delivery.created_at);
}

function getWindowLabel(delivery: DeliveryTicket) {
	const base = delivery.preferred_time || delivery.created_at;
	const date = new Date(base);
	return date.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
	});
}

function formatStatus(status: string) {
	switch (status) {
		case "pending":
			return "Pending";
		case "in_transit":
			return "In Transit";
		case "delivered":
			return "Delivered";
		case "failed":
			return "Undeliverable";
		default:
			return status;
	}
}

function mapDeliveryToItem(delivery: DeliveryTicket): DriverDeliveryItem {
	return {
		id: `DEL-${delivery.delivery_info_id}`,
		orderId: delivery.order_id,
		customer: delivery.recipient,
		location: delivery.location,
		window: getWindowLabel(delivery),
		loadMetric: delivery.total_weight_kg
			? `${delivery.total_weight_kg} kg`
			: "N/A",
		contact: delivery.phone,
		status: formatStatus(delivery.delivery_status),
		rawStatus: delivery.delivery_status,
		deliveryDate: getScheduleDate(delivery),
		latitude: delivery.latitude,
		longitude: delivery.longitude,
	};
}

export default function PendingDeliveriesPage() {
	const { user } = useAuth();
	const [activeTab, setActiveTab] = useState<DriverTab>("today");
	const [pendingConfirmation, setPendingConfirmation] = useState<{
		tab: DriverTab;
		orderId: string;
		status: DriverDeliveryStatus;
	} | null>(null);

	const { data: deliveriesRaw = [], isLoading } = useGetAllDeliveriesQuery();
	const [updateDeliveryStatus, { isLoading: isUpdatingStatus }] =
		useUpdateDeliveryStatusMutation();

	const { todayDeliveries, nextDayDeliveries, metricValues } = useMemo(() => {
		const now = new Date();
		const todayStart = startOfDay(now);
		const tomorrowStart = new Date(todayStart);
		tomorrowStart.setDate(tomorrowStart.getDate() + 1);
		const dayAfterTomorrowStart = new Date(todayStart);
		dayAfterTomorrowStart.setDate(dayAfterTomorrowStart.getDate() + 2);
		const monthStart = startOfMonth(now);

		const assignedDeliveries = deliveriesRaw.filter((delivery) => {
			if (!user?.staff_id) return false;
			return delivery.driver === user.staff_id;
		});

		const todayItems = assignedDeliveries
			.filter((delivery) => {
				const date = getScheduleDate(delivery);
				return date >= todayStart && date < tomorrowStart;
			})
			.map(mapDeliveryToItem);

		const nextItems = assignedDeliveries
			.filter((delivery) => {
				const date = getScheduleDate(delivery);
				return date >= tomorrowStart && date < dayAfterTomorrowStart;
			})
			.map(mapDeliveryToItem);

		const pendingCount = assignedDeliveries.filter((delivery) =>
			["pending", "in_transit"].includes(delivery.delivery_status),
		).length;

		const deliveredTodayCount = assignedDeliveries.filter((delivery) => {
			if (delivery.delivery_status !== "delivered") return false;
			const date = getScheduleDate(delivery);
			return date >= todayStart && date < tomorrowStart;
		}).length;

		const deliveredThisMonthCount = assignedDeliveries.filter((delivery) => {
			if (delivery.delivery_status !== "delivered") return false;
			const date = getScheduleDate(delivery);
			return date >= monthStart;
		}).length;

		return {
			todayDeliveries: todayItems,
			nextDayDeliveries: nextItems,
			metricValues: {
				pending: pendingCount,
				deliveredToday: deliveredTodayCount,
				deliveredThisMonth: deliveredThisMonthCount,
			},
		};
	}, [deliveriesRaw, user?.staff_id]);

	const deliveries =
		activeTab === "today" ? todayDeliveries : nextDayDeliveries;

	const topMetrics = [
		{
			label: "Pending Delivery",
			value: metricValues.pending.toString().padStart(2, "0"),
			desc: "Queued for dispatch",
			icon: Truck,
		},
		{
			label: "Delivered Today",
			value: metricValues.deliveredToday.toString().padStart(2, "0"),
			desc: "Completed drop-offs",
			icon: CheckCircle2,
		},
		{
			label: "Delivered This Month",
			value: metricValues.deliveredThisMonth.toString(),
			desc: "Monthly completed loads",
			icon: CalendarRange,
		},
	];

	const handleAction = (
		tab: DriverTab,
		orderId: string,
		nextStatus: DriverDeliveryStatus,
	) => {
		setPendingConfirmation({ tab, orderId, status: nextStatus });
	};

	const confirmAction = async () => {
		if (!pendingConfirmation) return;

		await updateDeliveryStatus({
			order_id: pendingConfirmation.orderId,
			status:
				pendingConfirmation.status === "Delivered" ? "delivered" : "failed",
		}).unwrap();

		setPendingConfirmation(null);
	};

	return (
		<div
			className="min-h-full bg-[linear-gradient(180deg,#ffffff_0%,#f3f3f3_52%,#fafafa_100%)] px-3 py-4 sm:px-5 sm:py-5 lg:px-6"
			style={{
				fontFamily: '"Poppins", "Inter", ui-sans-serif, system-ui, sans-serif',
			}}
		>
			<div className="mx-auto max-w-6xl space-y-4">
				<section className="grid gap-3 md:grid-cols-3">
					{topMetrics.map((item) => (
						<div
							key={item.label}
							className="rounded-xl border border-black/8 bg-white px-4 py-3 text-slate-950 shadow-[0_16px_45px_rgba(15,23,42,0.06)]"
						>
							<div className="flex items-start justify-between gap-3">
								<div>
									<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
										{item.label}
									</div>
									<div className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
										{item.value}
									</div>
									<div className="mt-1 text-xs font-medium text-slate-500">
										{item.desc}
									</div>
								</div>
								<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-black">
									<item.icon size={16} />
								</div>
							</div>
						</div>
					))}
				</section>

				<section className="rounded-xl border border-black/8 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.07)]">
					<div className="border-b border-slate-200 px-4 py-3 sm:px-5">
						<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<div>
								<h2 className="text-lg font-semibold tracking-tight text-slate-950 sm:text-xl">
									Delivery Management
								</h2>
								<p className="mt-1 text-sm font-medium text-slate-500">
									Live delivery records based on assigned delivery information.
								</p>
							</div>

							<div className="flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto">
								<button
									type="button"
									onClick={() => setActiveTab("today")}
									className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition sm:min-w-[220px] ${
										activeTab === "today"
											? "bg-black text-white shadow-sm"
											: "text-slate-600"
									}`}
								>
									Delivery Queue Today
								</button>
								<button
									type="button"
									onClick={() => setActiveTab("next")}
									className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition sm:min-w-[220px] ${
										activeTab === "next"
											? "bg-black text-white shadow-sm"
											: "text-slate-600"
									}`}
								>
									Next Day Delivery
								</button>
							</div>
						</div>
					</div>

					<div className="space-y-4 px-4 py-4 sm:px-5 sm:py-5">
						{isLoading && (
							<div className="flex min-h-[180px] items-center justify-center rounded-xl border border-black/8 bg-[#fcfcfc]">
								<div className="flex items-center gap-3 text-sm font-medium text-slate-500">
									<Loader2 size={18} className="animate-spin text-black" />
									Loading assigned deliveries...
								</div>
							</div>
						)}

						{!isLoading && deliveries.length === 0 && (
							<div className="rounded-xl border border-black/8 bg-[#fcfcfc] px-5 py-8 text-center shadow-[0_14px_40px_rgba(15,23,42,0.05)]">
								<div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
									No Delivery Records
								</div>
								<div className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
									No assigned deliveries in this queue.
								</div>
								<p className="mt-2 text-sm font-medium text-slate-500">
									Once a delivery is assigned to this driver in
									`delivery_informations.driver`, it will appear here.
								</p>
							</div>
						)}

						{!isLoading &&
							deliveries.map((delivery) => (
								<article
									key={delivery.id}
									className="rounded-xl border border-black/8 bg-[#fcfcfc] p-4 shadow-[0_14px_40px_rgba(15,23,42,0.05)] sm:p-4"
								>
									<div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
										<div className="space-y-3">
											<div className="flex flex-wrap items-center gap-2">
												<span className="rounded-full bg-black px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
													{delivery.id}
												</span>
												<span className="rounded-full bg-black/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-black">
													{delivery.status}
												</span>
											</div>

											<div>
												<h3 className="text-xl font-semibold tracking-tight text-slate-950">
													{delivery.customer}
												</h3>
												<p className="mt-1 text-sm font-medium text-slate-500">
													Live delivery assignment details from the system.
												</p>
											</div>

											<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
												<div className="rounded-xl bg-[#f4f4f4] px-3 py-2.5">
													<div className="flex items-start gap-3">
														<MapPinned
															size={16}
															className="mt-0.5 shrink-0 text-black"
														/>
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
																Drop Location
															</div>
															<a
																href={
																	delivery.latitude && delivery.longitude
																		? `https://www.google.com/maps/dir/?api=1&destination=${delivery.latitude},${delivery.longitude}`
																		: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(delivery.location)}`
																}
																target="_blank"
																rel="noopener noreferrer"
																className="mt-1 block text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-colors"
																title="Open in Google Maps for directions"
															>
																{delivery.location}
															</a>
														</div>
													</div>
												</div>

												<div className="rounded-xl bg-[#f4f4f4] px-3 py-2.5">
													<div className="flex items-start gap-3">
														<Clock3
															size={16}
															className="mt-0.5 shrink-0 text-black"
														/>
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
																Time Window
															</div>
															<div className="mt-1 text-sm font-semibold text-slate-900">
																{delivery.window}
															</div>
														</div>
													</div>
												</div>

												<div className="rounded-xl bg-[#f4f4f4] px-3 py-2.5">
													<div className="flex items-start gap-3">
														<Phone
															size={16}
															className="mt-0.5 shrink-0 text-black"
														/>
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
																Receiver
															</div>
															<div className="mt-1 text-sm font-semibold text-slate-900">
																{delivery.contact}
															</div>
														</div>
													</div>
												</div>

												<div className="rounded-xl bg-[#f4f4f4] px-3 py-2.5">
													<div className="flex items-start gap-3">
														<Truck
															size={16}
															className="mt-0.5 shrink-0 text-black"
														/>
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
																Load Metric
															</div>
															<div className="mt-1 text-sm font-semibold text-slate-900">
																{delivery.loadMetric}
															</div>
														</div>
													</div>
												</div>
											</div>
										</div>

										<div className="w-full rounded-xl border border-slate-200 bg-white p-4 lg:w-[260px]">
											<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-black">
												<PackageCheck size={18} />
											</div>
											<div className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
												Actions
											</div>
											<div className="mt-2 text-sm font-medium text-slate-500">
												Update this delivery after confirming the actual route
												outcome.
											</div>

											<div className="mt-3 space-y-2">
												<button
													type="button"
													onClick={() =>
														handleAction(
															activeTab,
															delivery.orderId,
															"Delivered",
														)
													}
													className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.14em] text-white"
												>
													<CheckCircle2 size={16} />
													Delivered
												</button>
												<button
													type="button"
													onClick={() =>
														handleAction(
															activeTab,
															delivery.orderId,
															"Undeliverable",
														)
													}
													className="flex w-full items-center justify-center gap-2 rounded-xl border border-black/12 bg-white px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.14em] text-black"
												>
													<XCircle size={16} />
													Undeliverable
												</button>
											</div>
										</div>
									</div>
								</article>
							))}
					</div>
				</section>
			</div>

			{pendingConfirmation && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
					<div className="w-full max-w-md rounded-xl border border-black/10 bg-white p-5 shadow-[0_22px_70px_rgba(15,23,42,0.18)]">
						<div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
							Confirm Action
						</div>
						<h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
							Are you sure?
						</h3>
						<p className="mt-2 text-sm font-medium leading-relaxed text-slate-500">
							This will mark the selected delivery as{" "}
							<span className="font-semibold text-slate-950">
								{pendingConfirmation.status}
							</span>
							.
						</p>

						<div className="mt-5 grid grid-cols-2 gap-3">
							<button
								type="button"
								onClick={() => setPendingConfirmation(null)}
								className="rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.14em] text-black"
							>
								Cancel
							</button>
							<button
								type="button"
								disabled={isUpdatingStatus}
								onClick={() => void confirmAction()}
								className="flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.14em] text-white disabled:opacity-60"
							>
								{isUpdatingStatus && (
									<Loader2 size={16} className="animate-spin" />
								)}
								Confirm
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
