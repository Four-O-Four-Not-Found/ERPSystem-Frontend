import { useMemo, useState } from "react";
import {
	faCalendar,
	faCalendarDays,
	faCircleCheck,
	faClock,
	faSpinner,
	faMapPin,
	faBox,
	faPhone,
	faTruck,
	faCircleXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "../../../app/auth";
import {
	useGetAllDeliveriesQuery,
	useSubmitDeliveryProofMutation,
	useBatchTransitMutation,
	type DeliveryTicket,
} from "../api/deliveryApi";
import { DeliveryProofModal } from "../components/DeliveryProofModal";
import {
	getDeliveryScheduleDate,
	getDeliveryWindowLabel,
	isSameDay,
} from "../utils/deliveryQueue";
import { toast } from "sonner";

type DriverDeliveryStatus =
	| "Delivered"
	| "Rescheduled"
	| "Cancelled"
	| "In Transit";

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
	createdAt: string;
	latitude?: number;
	longitude?: number;
	orderItems?: any[];
	subtotal?: number;
	totalAmount?: number;
	deliveryFee?: number;
	proofs?: any[];
};

type DriverTab = "today" | "next";

function startOfDay(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date) {
	return new Date(date.getFullYear(), date.getMonth(), 1);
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
	const deliveryDate =
		getDeliveryScheduleDate(delivery) ?? new Date(delivery.created_at);

	return {
		id: String(delivery.id),
		orderId: delivery.order_id,
		customer: delivery.recipient,
		location: delivery.location,
		window: getDeliveryWindowLabel(delivery),
		loadMetric: delivery.total_weight_kg
			? `${delivery.total_weight_kg} kg`
			: "N/A",
		contact: delivery.phone,
		status: formatStatus(delivery.delivery_status),
		rawStatus: delivery.delivery_status,
		deliveryDate,
		createdAt: delivery.created_at,
		latitude: delivery.latitude,
		longitude: delivery.longitude,
		orderItems: delivery.order_items,
		subtotal: delivery.subtotal,
		totalAmount: delivery.total_amount,
		deliveryFee: delivery.delivery_fee,
		proofs: delivery.proofs,
	};
}

export default function PendingDeliveriesPage() {
	const { user } = useAuth();
	const [activeTab, setActiveTab] = useState<DriverTab>("today");

	const {
		data: deliveriesRaw = [],
		isLoading,
		isError,
		error,
	} = useGetAllDeliveriesQuery(
		user?.staff_type === "admin" ? {} : { driver: user?.staff_id },
	);

	const [submitProof, { isLoading: isSubmittingProof }] =
		useSubmitDeliveryProofMutation();

	const [batchTransit, { isLoading: isBatching }] = useBatchTransitMutation();

	const [activeProof, setActiveProof] = useState<{
		deliveryId: string;
		referenceLabel: string;
		status: DriverDeliveryStatus;
	} | null>(null);

	const { todayDeliveries, upcomingDeliveries, metricValues } = useMemo(() => {
		const now = new Date();
		const todayStart = startOfDay(now);
		const tomorrowStart = new Date(todayStart);
		tomorrowStart.setDate(tomorrowStart.getDate() + 1);
		const monthStart = startOfMonth(now);

		const assignedDeliveries = deliveriesRaw.filter((delivery) => {
			if (user?.staff_type === "admin") return true;
			if (!user?.staff_id) return false;
			return (
				String(delivery.driver || "").trim() === String(user.staff_id).trim()
			);
		});

		const todayItems = assignedDeliveries
			.map((delivery) => ({
				delivery,
				scheduledDate: getDeliveryScheduleDate(delivery),
			}))
			.filter(({ scheduledDate }) => {
				// Fallback: If no scheduled date, show in today's queue if pending
				if (!scheduledDate) return true;
				// Show if scheduled for today OR if it's an overdue pending delivery
				return isSameDay(scheduledDate, now) || scheduledDate < todayStart;
			})
			.sort(
				(a, b) =>
					(a.scheduledDate?.getTime() || 0) - (b.scheduledDate?.getTime() || 0),
			)
			.map(({ delivery }) => mapDeliveryToItem(delivery));

		const upcomingItems = assignedDeliveries
			.map((delivery) => ({
				delivery,
				scheduledDate: getDeliveryScheduleDate(delivery),
			}))
			.filter(({ scheduledDate }) => {
				if (!scheduledDate) return false;
				// Only future dates (starting tomorrow)
				return scheduledDate >= tomorrowStart;
			})
			.sort(
				(a, b) =>
					(a.scheduledDate?.getTime() || 0) - (b.scheduledDate?.getTime() || 0),
			)
			.map(({ delivery }) => mapDeliveryToItem(delivery));

		const pendingCount = assignedDeliveries.filter((delivery) =>
			["pending", "in_transit"].includes(delivery.delivery_status),
		).length;

		const deliveredTodayCount = assignedDeliveries.filter((delivery) => {
			if (delivery.delivery_status !== "delivered") return false;
			const date = getDeliveryScheduleDate(delivery);
			return !!date && isSameDay(date, now);
		}).length;

		const deliveredThisMonthCount = assignedDeliveries.filter((delivery) => {
			if (delivery.delivery_status !== "delivered") return false;
			const date = getDeliveryScheduleDate(delivery);
			if (!date) return false;
			return date >= monthStart;
		}).length;

		return {
			todayDeliveries: todayItems,
			upcomingDeliveries: upcomingItems,
			metricValues: {
				pending: pendingCount,
				deliveredToday: deliveredTodayCount,
				deliveredThisMonth: deliveredThisMonthCount,
			},
		};
	}, [deliveriesRaw, user?.staff_id]);

	const deliveries =
		activeTab === "today" ? todayDeliveries : upcomingDeliveries;

	const topMetrics = [
		{
			label: "Pending Delivery",
			value: metricValues.pending.toString().padStart(2, "0"),
			desc: "Queued for dispatch",
			icon: faTruck,
		},
		{
			label: "Delivered Today",
			value: metricValues.deliveredToday.toString().padStart(2, "0"),
			desc: "Completed drop-offs",
			icon: faCircleCheck,
		},
		{
			label: "Delivered This Month",
			value: metricValues.deliveredThisMonth.toString(),
			desc: "Monthly completed loads",
			icon: faCalendarDays,
		},
	];

	const handleAction = (
		tab: DriverTab,
		orderId: string,
		status: DriverDeliveryStatus,
	) => {
		const delivery = (deliveriesRaw as any[]).find(
			(d) => String(d.order_id || d.orderId) === String(orderId),
		);
		if (!delivery) return;

		const internalId = String(delivery.id || delivery.delivery_info_id);

		if (status === "In Transit") {
			// Skip modal for In Transit
			submitProof({
				delivery_id: internalId,
				status: "in_transit",
			})
				.unwrap()
				.then(() => {
					toast.success("Delivery status updated to In Transit");
				})
				.catch((err) => {
					console.error("Failed to update status:", err);
					toast.error(
						err.data?.message || "Failed to update delivery status",
					);
				});
			return;
		}

		setActiveProof({
			deliveryId: internalId,
			referenceLabel: `Order ID: ${orderId}`,
			status: status,
		});
	};

	const handleProofConfirm = async (photo: File, notes: string) => {
		if (!activeProof) return;

		try {
			await submitProof({
				delivery_id: activeProof.deliveryId,
				photo: photo,
				notes: notes,
				status:
					activeProof.status === "Delivered"
						? "delivered"
						: activeProof.status === "Rescheduled"
							? "rescheduled"
							: activeProof.status === "Cancelled"
								? "cancelled"
								: "in_transit",
			}).unwrap();

			setActiveProof(null);
			toast.success(`Delivery successfully marked as ${activeProof.status}`);
		} catch (error: any) {
			console.error("Failed to submit proof:", error);
			toast.error(error.data?.message || "Failed to submit delivery update");
		}
	};

	return (
		<div
			className="h-full flex flex-col bg-[linear-gradient(180deg,#ffffff_0%,#f3f3f3_52%,#fafafa_100%)] px-3 py-4 dark:bg-[linear-gradient(180deg,#121923_0%,#0f131a_100%)] sm:px-5 sm:py-5 lg:px-6 overflow-hidden"
			style={{
				fontFamily: '"Poppins", "Inter", ui-sans-serif, system-ui, sans-serif',
			}}
		>
			<div className="mx-auto max-w-6xl space-y-4 flex flex-col h-full">
				<section className="grid gap-3 md:grid-cols-3">
					{topMetrics.map((item) => (
						<div
							key={item.label}
							className="rounded-xl border border-black/8 bg-white px-4 py-3 text-slate-950 shadow-[0_16px_45px_rgba(15,23,42,0.06)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] dark:text-[#e8eef8]"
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
								<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-black dark:bg-[rgba(120,167,255,0.14)] dark:text-[#d5e4ff]">
									<FontAwesomeIcon icon={item.icon} className="text-base" />
								</div>
							</div>
						</div>
					))}
				</section>

				<section className="flex flex-col flex-1 min-h-0 rounded-xl border border-black/8 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.07)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] overflow-hidden">
					<div className="border-b border-slate-200 px-4 py-3 dark:border-[rgba(148,163,184,0.14)] sm:px-5">
						<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
							<div>
								<h2 className="text-lg font-semibold tracking-tight text-slate-950 sm:text-xl">
									Delivery Management
								</h2>
								<p className="mt-1 text-sm font-medium text-slate-500">
									Live delivery records based on assigned delivery information.
								</p>
							</div>

							<div className="flex w-full rounded-xl bg-slate-100 p-1 dark:bg-[rgba(28,37,50,0.92)] sm:w-auto">
								<button
									type="button"
									onClick={() => setActiveTab("today")}
									className={`flex-1 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-[0.16em] transition sm:min-w-[220px] ${
										activeTab === "today"
											? "bg-black text-white shadow-sm dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8]"
											: "text-slate-600 dark:text-[#a6b4c8]"
									}`}
								>
									Today's Queue
								</button>
								<button
									type="button"
									onClick={() => setActiveTab("next")}
									className={`flex-1 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-[0.16em] transition sm:min-w-[220px] ${
										activeTab === "next"
											? "bg-black text-white shadow-sm dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8]"
											: "text-slate-600 dark:text-[#a6b4c8]"
									}`}
								>
									Upcoming Dispatches
								</button>
							</div>
						</div>
					</div>

					<div className="flex-1 overflow-y-auto space-y-4 px-4 py-4 sm:px-5 sm:py-5 custom-scrollbar">
						{!isLoading &&
							activeTab === "today" &&
							deliveries.some((d) => d.rawStatus === "pending") && (
								<button
									onClick={() => batchTransit().unwrap()}
									disabled={isBatching}
									className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white transition hover:bg-slate-900 disabled:opacity-50 dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8] dark:hover:bg-[rgba(120,167,255,0.24)]"
								>
									{isBatching ? (
										<FontAwesomeIcon
											icon={faSpinner}
											spin
											className="text-base"
										/>
									) : (
										<FontAwesomeIcon icon={faTruck} className="text-base" />
									)}
									Start All Deliveries (To Transit)
								</button>
							)}

						{isLoading && (
							<div className="flex min-h-[180px] items-center justify-center rounded-xl border border-black/8 bg-[#fcfcfc]">
								<div className="flex items-center gap-3 text-sm font-medium text-slate-500">
									<FontAwesomeIcon
										icon={faSpinner}
										spin
										className="text-black text-base"
									/>
									Loading assigned deliveries...
								</div>
							</div>
						)}

						{!isLoading && deliveries.length === 0 && (
							<div className="rounded-xl border border-black/8 bg-[#fcfcfc] px-5 py-8 text-center shadow-[0_14px_40px_rgba(15,23,42,0.05)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)]">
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

						{isError && (
							<div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-red-200 bg-red-50/50 p-12 text-center dark:border-red-500/20 dark:bg-red-500/5">
								<div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400">
									<FontAwesomeIcon
										icon={faCircleXmark}
										className="text-xl"
									/>
								</div>
								<div className="mt-4 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
									Failed to load deliveries
								</div>
								<p className="mt-2 max-w-xs text-sm font-medium text-slate-500">
									{error && "status" in error
										? `Error ${error.status}: ${JSON.stringify(error.data)}`
										: "There was a problem connecting to the delivery service. Please check your connection or try again later."}
								</p>
								<button
									onClick={() => window.location.reload()}
									className="mt-6 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700"
								>
									Retry Connection
								</button>
							</div>
						)}

						{!isLoading &&
							deliveries.map((delivery) => (
								<article
									key={delivery.id}
									className="rounded-xl border border-black/8 bg-[#fcfcfc] p-4 shadow-[0_14px_40px_rgba(15,23,42,0.05)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] sm:p-4"
								>
									<div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
										<div className="space-y-3">
											<div>
												<div className="flex flex-wrap items-center gap-3">
													<div className="text-[10px] uppercase font-bold tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
														Order #{delivery.orderId}
													</div>

													<div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-slate-600 dark:bg-slate-800 dark:text-slate-400">
														<FontAwesomeIcon
															icon={faCalendar}
															className="text-xs"
														/>
														Deliver on{" "}
														{delivery.deliveryDate.toLocaleDateString("en-US", {
															month: "short",
															day: "numeric",
															year: "numeric",
														})}
													</div>
												</div>
												<h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
													{delivery.customer}
												</h3>
												<p className="mt-1 text-xs font-medium text-slate-500">
													Assigned delivery for this order
												</p>
											</div>

											<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
												<div className="rounded-xl bg-[#f4f4f4] px-3 py-2.5 border border-black/5 dark:bg-slate-800/40 dark:border-white/5 transition-all hover:shadow-md hover:border-black/10 dark:hover:border-white/10 group/item">
													<div className="flex items-start gap-3">
														<FontAwesomeIcon
															icon={faMapPin}
															className="mt-1 shrink-0 text-black text-sm dark:text-slate-300"
														/>
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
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

												<div className="rounded-xl bg-[#f4f4f4] px-3 py-2.5 dark:bg-slate-800/50">
													<div className="flex items-start gap-3">
														<FontAwesomeIcon
															icon={faPhone}
															className="mt-1 shrink-0 text-black text-sm dark:text-slate-300"
														/>
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
																Contact Number
															</div>
															<div className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-200">
																{delivery.contact || "N/A"}
															</div>
														</div>
													</div>
												</div>
											</div>

											{/* Order Summary Section */}
											{delivery.orderItems &&
												delivery.orderItems.length > 0 && (
													<div className="mt-4 overflow-hidden rounded-xl border border-black/5 bg-white transition hover:border-black/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(22,30,42,0.92)] dark:hover:border-[rgba(120,167,255,0.2)] dark:shadow-none">
														<div className="border-b border-black/5 bg-[#fcfcfc] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:bg-slate-800/30 dark:border-white/5 dark:text-slate-400">
															Order Items
														</div>
														<div className="p-3">
															<div className="space-y-2">
																{delivery.orderItems.map((item, idx) => (
																	<div
																		key={idx}
																		className="flex items-center justify-between gap-3 text-xs"
																	>
																		<div className="flex items-center gap-2">
																			<span className="flex h-5 w-5 items-center justify-center rounded-md bg-black/5 text-[10px] font-bold text-black">
																				{Number(item.quantity)}
																			</span>
																			<span className="font-semibold text-slate-900 dark:text-slate-200 line-clamp-1">
																				{item.product_name || "Unknown Product"}
																			</span>
																		</div>
																		<span className="font-medium text-slate-500 tabular-nums">
																			₱
																			{Number(
																				item.total_price ||
																					item.quantity * item.unit_price,
																			).toLocaleString()}
																		</span>
																	</div>
																))}
															</div>

															<div className="mt-3 border-t border-black/5 pt-3 space-y-1">
																<div className="flex justify-between text-[9px] font-medium uppercase text-slate-500">
																	<span>Subtotal</span>
																	<span>
																		₱
																		{Number(
																			delivery.subtotal || 0,
																		).toLocaleString()}
																	</span>
																</div>
																<div className="flex justify-between text-[9px] font-medium uppercase text-slate-500">
																	<span>Delivery Fee</span>
																	<span>
																		₱
																		{Number(
																			delivery.deliveryFee || 0,
																		).toLocaleString()}
																	</span>
																</div>
																<div className="mt-1 flex justify-between text-[11px] font-bold uppercase text-slate-950 dark:text-slate-100">
																	<span className="tracking-wider">
																		Total Amount
																	</span>
																	<span className="text-black dark:text-slate-100">
																		₱
																		{Number(
																			delivery.totalAmount || 0,
																		).toLocaleString()}
																	</span>
																</div>
															</div>
														</div>
													</div>
												)}
										</div>

										<div className="flex w-full flex-col gap-4 lg:w-[260px]">
											{/* Proofs Section */}
											{delivery.proofs && delivery.proofs.length > 0 && (
												<div className="w-full rounded-xl border border-blue-100 bg-blue-50/30 p-4">
													<div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-blue-600">
														<FontAwesomeIcon icon={faBox} className="text-xs" />
														Delivery Proofs
													</div>
													<div className="mt-4 space-y-4">
														{delivery.proofs.map((proof, pIdx) => (
															<div
																key={pIdx}
																className="space-y-2 border-b border-blue-100/50 pb-3 last:border-0 last:pb-0"
															>
																<div className="text-[9px] font-semibold text-slate-400">
																	Status:{" "}
																	<span className="text-slate-900 font-bold uppercase">
																		{proof.status}
																	</span>{" "}
																	•{" "}
																	{new Date(proof.created_at).toLocaleString()}
																</div>
																{(() => {
																	const photoUrl =
																		proof.photo_urls ||
																		(proof as any).photoUrls;
																	if (!photoUrl) return null;

																	return (
																		<div className="aspect-square overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/5">
																			<img
																				src={photoUrl}
																				alt={`Proof for ${proof.status}`}
																				className="h-full w-full object-cover"
																				onError={(e) => {
																					console.error(
																						"History image load failed:",
																						photoUrl,
																					);
																					(e.target as any).src =
																						"https://via.placeholder.com/400x400?text=Image+Load+Failed";
																				}}
																			/>
																		</div>
																	);
																})()}
																{proof.notes && (
																	<p className="text-[10px] italic leading-relaxed text-slate-600">
																		"{proof.notes}"
																	</p>
																)}
															</div>
														))}
													</div>
												</div>
											)}

											{/* Actions Section / Delivery Proof */}
											{delivery.rawStatus === "delivered" ? (
												<div className="w-full overflow-hidden rounded-xl border border-green-100 bg-green-50/30 shadow-sm dark:border-green-500/20 dark:bg-green-500/5">
													<div className="border-b border-green-100 bg-green-100/50 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400">
														Successful Delivery
													</div>
													<div className="p-4">
														{(() => {
															const deliveredProof = delivery.proofs?.find(
																(p) => p.status?.toLowerCase() === "delivered",
															);
															const photoUrl =
																deliveredProof?.photo_urls ||
																(deliveredProof as any)?.photoUrls;

															if (photoUrl) {
																return (
																	<div className="space-y-3">
																		<div className="aspect-square w-full overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/5">
																			<img
																				src={photoUrl}
																				alt="Delivery Proof"
																				className="h-full w-full object-cover"
																				onError={(e) => {
																					console.error(
																						"Image load failed:",
																						photoUrl,
																					);
																					(e.target as any).src =
																						"https://via.placeholder.com/400x400?text=Image+Load+Failed";
																				}}
																			/>
																		</div>
																		<div className="flex items-center gap-2 text-[10px] font-bold text-green-600">
																			<FontAwesomeIcon
																				icon={faCircleCheck}
																				style={{ fontSize: "14px" }}
																			/>
																			COMPLETED
																		</div>
																		{deliveredProof?.notes && (
																			<p className="text-[10px] italic leading-relaxed text-slate-600">
																				"{deliveredProof.notes}"
																			</p>
																		)}

																		{/* Compact Order Details */}
																		<div className="mt-4 rounded-xl border border-green-200/50 bg-white/50 p-3">
																			<div className="mb-2 text-[9px] font-bold uppercase tracking-wider text-slate-400">
																				Order Summary
																			</div>
																			<div className="space-y-1.5">
																				{delivery.orderItems
																					?.slice(0, 3)
																					.map((item, idx) => (
																						<div
																							key={idx}
																							className="flex justify-between text-[10px]"
																						>
																							<span className="font-medium text-slate-700 line-clamp-1">
																								{item.quantity}x{" "}
																								{item.product_name || "Item"}
																							</span>
																							<span className="font-bold text-slate-900">
																								₱
																								{Number(
																									item.total_price ||
																										item.quantity *
																											item.unit_price,
																								).toLocaleString()}
																							</span>
																						</div>
																					))}
																				{delivery.orderItems &&
																					delivery.orderItems.length > 3 && (
																						<div className="text-[9px] text-slate-400 italic">
																							+ {delivery.orderItems.length - 3}{" "}
																							more items
																						</div>
																					)}
																			</div>
																			<div className="mt-2 border-t border-green-100 pt-2 flex justify-between items-center font-bold text-black">
																				<span className="text-[10px] uppercase tracking-wider">
																					Total
																				</span>
																				<span className="text-xs">
																					₱
																					{Number(
																						delivery.totalAmount || 0,
																					).toLocaleString()}
																				</span>
																			</div>
																		</div>
																	</div>
																);
															}

															return (
																<div className="flex flex-col items-center justify-center py-6 text-center">
																	<FontAwesomeIcon
																		icon={faCircleCheck}
																		style={{ fontSize: "32px" }}
																		className="text-green-500/50"
																	/>
																	<p className="mt-2 text-[10px] font-bold uppercase text-green-600">
																		Confirmed Delivered
																	</p>
																	{delivery.proofs &&
																		delivery.proofs.length > 0 && (
																			<p className="mt-1 text-[8px] text-slate-400 italic">
																				{delivery.proofs.length} proof record(s)
																				found
																			</p>
																		)}
																</div>
															);
														})()}
													</div>
												</div>
											) : activeTab === "today" ? (
												<div className="w-full rounded-xl border border-slate-200 bg-white p-4 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(22,30,42,0.92)]">
													<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-black dark:bg-[rgba(120,167,255,0.14)] dark:text-[#d5e4ff]">
														<FontAwesomeIcon
															icon={faCircleCheck}
															style={{ fontSize: "18px" }}
														/>
													</div>
													<div className="mt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
														Actions
													</div>
													<div className="mt-2 text-sm font-medium text-slate-500">
														Update this delivery after confirming the actual
														route outcome.
													</div>

													<div className="mt-3 space-y-2">
														<button
															type="button"
															onClick={() =>
																handleAction(
																	activeTab,
																	delivery.orderId,
																	"In Transit",
																)
															}
															disabled={delivery.rawStatus === "delivered"}
															className="flex w-full items-center justify-center gap-2 rounded-xl border border-black/12 bg-white px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-black transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#e8eef8] dark:hover:bg-[rgba(120,167,255,0.12)]"
														>
															<FontAwesomeIcon
																icon={faTruck}
																style={{ fontSize: "14px" }}
															/>
															In Transit
														</button>
														<button
															type="button"
															onClick={() =>
																handleAction(
																	activeTab,
																	delivery.orderId,
																	"Rescheduled",
																)
															}
															disabled={delivery.rawStatus === "delivered"}
															className="flex w-full items-center justify-center gap-2 rounded-xl border border-black/12 bg-white px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-black transition hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#e8eef8] dark:hover:bg-[rgba(120,167,255,0.12)]"
														>
															<FontAwesomeIcon
																icon={faCalendarDays}
																style={{ fontSize: "14px" }}
															/>
															Reschedule
														</button>
														<button
															type="button"
															onClick={() =>
																handleAction(
																	activeTab,
																	delivery.orderId,
																	"Delivered",
																)
															}
															disabled={delivery.rawStatus === "delivered"}
															className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.14em] text-white disabled:bg-slate-300 disabled:cursor-not-allowed dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8] dark:hover:bg-[rgba(120,167,255,0.24)]"
														>
															<FontAwesomeIcon
																icon={faCircleCheck}
																style={{ fontSize: "16px" }}
															/>
															Delivered
														</button>
														<button
															type="button"
															onClick={() =>
																handleAction(
																	activeTab,
																	delivery.orderId,
																	"Cancelled",
																)
															}
															disabled={delivery.rawStatus === "delivered"}
															className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-red-600 disabled:opacity-50 disabled:cursor-not-allowed dark:border-[rgba(248,113,113,0.28)] dark:bg-[rgba(127,29,29,0.24)] dark:text-[#fda4af]"
														>
															<FontAwesomeIcon
																icon={faCircleXmark}
																style={{ fontSize: "16px" }}
															/>
															Cancel
														</button>
													</div>
												</div>
											) : null}
										</div>
									</div>
								</article>
							))}
					</div>
				</section>
			</div>

			{activeProof && (
				<DeliveryProofModal
					deliveryId={activeProof.deliveryId}
					referenceLabel={activeProof.referenceLabel}
					status={activeProof.status}
					isSubmitting={isSubmittingProof}
					onConfirm={handleProofConfirm}
					onCancel={() => setActiveProof(null)}
				/>
			)}
		</div>
	);
}
