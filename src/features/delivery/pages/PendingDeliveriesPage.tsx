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

type DriverTab = "late" | "today" | "next";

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

export default function PendingDeliveriesPage({
	isEmbedded,
}: {
	isEmbedded?: boolean;
}) {
	const { user } = useAuth();
	const [activeTab, setActiveTab] = useState<DriverTab>("today");
	const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(
		null,
	);
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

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

	const { lateDeliveries, todayDeliveries, upcomingDeliveries, metricValues } =
		useMemo(() => {
			const now = new Date();
			const todayStart = startOfDay(now);
			const tomorrowStart = new Date(todayStart);
			tomorrowStart.setDate(tomorrowStart.getDate() + 1);
			const monthStart = startOfMonth(now);

			const assignedDeliveries = deliveriesRaw.filter(
				(delivery: DeliveryTicket) => {
					if (user?.staff_type === "admin") return true;
					if (!user?.staff_id) return false;
					return (
						String(delivery.driver || "").trim() ===
						String(user.staff_id).trim()
					);
				},
			);

			const lateItems = assignedDeliveries
				.map((delivery: DeliveryTicket) => ({
					delivery,
					scheduledDate: getDeliveryScheduleDate(delivery),
				}))
				.filter(({ scheduledDate, delivery }: any) => {
					if (!scheduledDate) return false;
					// Past scheduled date AND still active (not delivered/cancelled/failed)
					return (
						scheduledDate < todayStart &&
						["pending", "in_transit"].includes(delivery.delivery_status)
					);
				})
				.sort(
					(a: any, b: any) =>
						(a.scheduledDate?.getTime() || 0) -
						(b.scheduledDate?.getTime() || 0),
				)
				.map(({ delivery }: any) => mapDeliveryToItem(delivery));

			const todayItems = assignedDeliveries
				.map((delivery: DeliveryTicket) => ({
					delivery,
					scheduledDate: getDeliveryScheduleDate(delivery),
				}))
				.filter(({ scheduledDate }: any) => {
					if (!scheduledDate) return false;
					return isSameDay(scheduledDate, now);
				})
				.sort(
					(a: any, b: any) =>
						(a.scheduledDate?.getTime() || 0) -
						(b.scheduledDate?.getTime() || 0),
				)
				.map(({ delivery }: any) => mapDeliveryToItem(delivery));

			const upcomingItems = assignedDeliveries
				.map((delivery: DeliveryTicket) => ({
					delivery,
					scheduledDate: getDeliveryScheduleDate(delivery),
				}))
				.filter(({ scheduledDate }: any) => {
					if (!scheduledDate) return false;
					// Future dates only (strictly after today)
					return startOfDay(scheduledDate).getTime() > todayStart.getTime();
				})
				.sort(
					(a: any, b: any) =>
						(a.scheduledDate?.getTime() || 0) -
						(b.scheduledDate?.getTime() || 0),
				)
				.map(({ delivery }: any) => mapDeliveryToItem(delivery));

			const pendingCount = assignedDeliveries.filter(
				(delivery: DeliveryTicket) =>
					["pending", "in_transit"].includes(delivery.delivery_status),
			).length;

			const deliveredTodayCount = assignedDeliveries.filter(
				(delivery: DeliveryTicket) => {
					if (delivery.delivery_status !== "delivered") return false;
					const date = getDeliveryScheduleDate(delivery);
					return !!date && isSameDay(date, now);
				},
			).length;

			const deliveredThisMonthCount = assignedDeliveries.filter(
				(delivery: DeliveryTicket) => {
					if (delivery.delivery_status !== "delivered") return false;
					const date = getDeliveryScheduleDate(delivery);
					if (!date) return false;
					return date >= monthStart;
				},
			).length;

			return {
				lateDeliveries: lateItems,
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
		activeTab === "late"
			? lateDeliveries
			: activeTab === "today"
				? todayDeliveries
				: upcomingDeliveries;

	const selectedDelivery = useMemo(() => {
		return (
			deliveries.find((d: DriverDeliveryItem) => d.id === selectedDeliveryId) ||
			null
		);
	}, [deliveries, selectedDeliveryId]);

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
					toast.error(err.data?.message || "Failed to update delivery status");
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
			className={`h-full flex flex-col ${isEmbedded ? "" : "bg-[linear-gradient(180deg,#ffffff_0%,#f3f3f3_52%,#fafafa_100%)] px-3 py-4 dark:bg-[linear-gradient(180deg,#121923_0%,#0f131a_100%)] sm:px-5 sm:py-5 lg:px-6"} overflow-hidden`}
			style={{
				fontFamily: '"Poppins", "Inter", ui-sans-serif, system-ui, sans-serif',
			}}
		>
			<div
				className={`${isEmbedded ? "w-full" : "mx-auto max-w-6xl"} space-y-4 flex flex-col h-full`}
			>
				<section className="grid gap-2 grid-cols-3 sm:gap-3">
					{topMetrics.map((item) => (
						<div
							key={item.label}
							className="rounded-xl border border-black/8 bg-white px-2 py-2 sm:px-4 sm:py-3 text-slate-950 shadow-[0_16px_45px_rgba(15,23,42,0.06)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] dark:text-[#e8eef8] min-w-0 overflow-hidden"
						>
							<div className="flex items-start justify-between gap-3">
								<div>
									<div className="text-[7px] sm:text-[10px] font-semibold uppercase tracking-tight sm:tracking-[0.18em] text-slate-500 truncate">
										{item.label}
									</div>
									<div className="mt-0.5 sm:mt-1 text-[11px] sm:text-2xl font-bold sm:font-semibold tracking-tighter sm:tracking-tight text-slate-950">
										{item.value}
									</div>
									<div className="mt-0.5 sm:mt-1 text-[8px] sm:text-xs font-medium text-slate-500 truncate">
										{item.desc}
									</div>
								</div>
								<div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-black dark:bg-[rgba(120,167,255,0.14)] dark:text-[#d5e4ff]">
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

							<div className="flex w-full gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[rgba(28,37,50,0.92)] sm:w-auto">
								<button
									type="button"
									onClick={() => setActiveTab("late")}
									className={`flex-1 rounded-xl px-2 py-2.5 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.1em] transition sm:min-w-[120px] ${
										activeTab === "late"
											? "bg-red-600 text-white shadow-sm dark:bg-red-500/20 dark:text-red-400"
											: "text-slate-600 dark:text-[#a6b4c8]"
									}`}
								>
									Late
								</button>
								<button
									type="button"
									onClick={() => setActiveTab("today")}
									className={`flex-1 rounded-xl px-2 py-2.5 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.1em] transition sm:min-w-[120px] ${
										activeTab === "today"
											? "bg-black text-white shadow-sm dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8]"
											: "text-slate-600 dark:text-[#a6b4c8]"
									}`}
								>
									Today
								</button>
								<button
									type="button"
									onClick={() => setActiveTab("next")}
									className={`flex-1 rounded-xl px-2 py-2.5 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.1em] transition sm:min-w-[120px] ${
										activeTab === "next"
											? "bg-black text-white shadow-sm dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8]"
											: "text-slate-600 dark:text-[#a6b4c8]"
									}`}
								>
									Upcoming
								</button>
							</div>
						</div>
					</div>

					<div className="flex flex-1 min-h-0 overflow-hidden">
						{/* Left Column: Delivery List */}
						<div className="flex flex-col w-full lg:w-[400px] border-r border-slate-200 dark:border-white/5">
							<div className="flex-1 overflow-y-auto space-y-3 px-4 py-4 sm:px-5 custom-scrollbar">
								{!isLoading &&
									["today", "late"].includes(activeTab) &&
									deliveries.some(
										(d: DriverDeliveryItem) => d.rawStatus === "pending",
									) && (
										<button
											onClick={() => batchTransit().unwrap()}
											disabled={isBatching}
											className="flex w-full items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-slate-900 disabled:opacity-50 dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8] dark:hover:bg-[rgba(120,167,255,0.24)] mb-4"
										>
											{isBatching ? (
												<FontAwesomeIcon icon={faSpinner} spin />
											) : (
												<FontAwesomeIcon icon={faTruck} />
											)}
											Start All Deliveries
										</button>
									)}

								{isLoading && (
									<div className="flex min-h-[180px] items-center justify-center">
										<div className="flex items-center gap-3 text-xs font-medium text-slate-500">
											<FontAwesomeIcon
												icon={faSpinner}
												spin
												className="text-black"
											/>
											Loading queue...
										</div>
									</div>
								)}

								{!isLoading && deliveries.length === 0 && (
									<div className="rounded-xl border border-black/8 bg-[#fcfcfc] px-5 py-8 text-center dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)]">
										<div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
											No Records
										</div>
										<div className="mt-2 text-lg font-semibold text-slate-950 dark:text-white">
											Empty Queue
										</div>
									</div>
								)}

								{!isLoading &&
									deliveries.map((delivery: DriverDeliveryItem) => (
										<button
											key={delivery.id}
											onClick={() => {
												setSelectedDeliveryId(delivery.id);
												setIsDetailModalOpen(true);
											}}
											className={`w-full text-left rounded-xl border p-4 transition-all duration-200 min-w-0 overflow-hidden ${
												selectedDeliveryId === delivery.id
													? "border-black bg-black text-white shadow-lg dark:border-[#78a7ff] dark:bg-[rgba(120,167,255,0.18)]"
													: "border-black/8 bg-[#fcfcfc] text-slate-950 hover:border-black/20 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#e8eef8] dark:hover:border-white/20"
											}`}
										>
											<div className="flex justify-between items-start mb-2">
												<div className="flex flex-col gap-0.5">
													<div
														className={`text-[9px] uppercase font-bold tracking-widest ${selectedDeliveryId === delivery.id ? "text-blue-300" : "text-blue-600"}`}
													>
														Order #{delivery.orderId}
													</div>
													<div
														className={`text-[8px] uppercase tracking-widest font-semibold ${selectedDeliveryId === delivery.id ? "text-white/60" : "text-slate-400"}`}
													>
														{delivery.deliveryDate.toLocaleDateString()}
													</div>
												</div>
												<span
													className={`rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-widest ${
														delivery.rawStatus === "delivered"
															? "bg-emerald-500/20 text-emerald-400"
															: "bg-blue-500/20 text-blue-400"
													}`}
												>
													{delivery.status}
												</span>
											</div>
											<h4 className="text-sm font-bold truncate mb-1">
												{delivery.customer}
											</h4>
											<div
												className={`flex items-center gap-2 text-[10px] ${selectedDeliveryId === delivery.id ? "text-white/70" : "text-slate-500"}`}
											>
												<FontAwesomeIcon
													icon={faMapPin}
													className="text-[8px]"
												/>
												<span className="truncate">{delivery.location}</span>
											</div>
											<div
												className={`mt-3 flex items-center justify-between text-[9px] font-bold ${selectedDeliveryId === delivery.id ? "text-white/50" : "text-slate-400"}`}
											>
												<div className="flex items-center gap-1">
													<FontAwesomeIcon icon={faClock} />
													{delivery.window}
												</div>
												<div className="flex items-center gap-3">
													<span>{delivery.loadMetric}</span>
													<span
														className={`font-black ${selectedDeliveryId === delivery.id ? "text-white" : "text-blue-600"}`}
													>
														₱
														{Number(delivery.deliveryFee || 0).toLocaleString()}
													</span>
												</div>
											</div>
										</button>
									))}
							</div>
						</div>

						{/* Right Column: Detail View (Desktop) */}
						<div
							className={`flex-1 hidden lg:flex flex-col bg-slate-50/50 dark:bg-black/20 overflow-hidden`}
						>
							{selectedDelivery ? (
								<div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
									<div className="flex items-center justify-between">
										<div>
											<h3 className="text-2xl font-bold text-slate-900 dark:text-white">
												{selectedDelivery.customer}
											</h3>
											<div className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
												Order #{selectedDelivery.orderId}
											</div>
											<p className="text-sm text-slate-500 mt-1">
												{selectedDelivery.status}
											</p>
										</div>
										<button
											onClick={() => setSelectedDeliveryId(null)}
											className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition"
										>
											Deselect
										</button>
									</div>

									<div className="grid gap-4 sm:grid-cols-2">
										<div className="rounded-xl bg-white p-4 border border-black/5 dark:bg-slate-800/40 dark:border-white/5">
											<div className="flex items-start gap-3">
												<FontAwesomeIcon
													icon={faMapPin}
													className="mt-1 text-blue-600"
												/>
												<div>
													<div className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">
														Delivery Address
													</div>
													<a
														href={
															selectedDelivery.latitude &&
															selectedDelivery.longitude
																? `https://www.google.com/maps/dir/?api=1&destination=${selectedDelivery.latitude},${selectedDelivery.longitude}`
																: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedDelivery.location)}`
														}
														target="_blank"
														rel="noopener noreferrer"
														className="text-sm font-semibold text-blue-600 hover:underline"
													>
														{selectedDelivery.location}
													</a>
												</div>
											</div>
										</div>
										<div className="rounded-xl bg-white p-4 border border-black/5 dark:bg-slate-800/40 dark:border-white/5">
											<div className="flex items-start gap-3">
												<FontAwesomeIcon
													icon={faPhone}
													className="mt-1 text-blue-600"
												/>
												<div>
													<div className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">
														Contact Info
													</div>
													<div className="text-sm font-bold text-slate-900 dark:text-slate-200">
														{selectedDelivery.contact || "N/A"}
													</div>
												</div>
											</div>
										</div>
									</div>

									{/* Item Summary */}
									<div className="rounded-2xl border border-black/5 bg-white dark:bg-slate-800/20 dark:border-white/5 overflow-hidden">
										<div className="bg-slate-50 dark:bg-slate-800/40 px-4 py-3 border-b border-black/5 dark:border-white/5 flex justify-between items-center">
											<span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
												Order Contents
											</span>
											<span className="text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-full">
												{selectedDelivery.orderItems?.length || 0} Items
											</span>
										</div>
										<div className="p-4 space-y-3">
											{selectedDelivery.orderItems?.map(
												(item: any, idx: number) => (
													<div
														key={idx}
														className="flex items-center justify-between text-xs"
													>
														<div className="flex items-center gap-3">
															<span className="h-6 w-6 flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded-lg font-bold text-[10px]">
																{Number(item.quantity)}
															</span>
															<span className="font-semibold text-slate-800 dark:text-slate-200">
																{item.product_name || "Unknown Product"}
															</span>
														</div>
														<span className="font-bold tabular-nums">
															₱
															{Number(
																item.total_price ||
																	item.quantity * item.unit_price,
															).toLocaleString()}
														</span>
													</div>
												),
											)}
											<div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-2">
												<div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase">
													<span>Subtotal</span>
													<span>
														₱
														{Number(
															selectedDelivery.subtotal || 0,
														).toLocaleString()}
													</span>
												</div>
												<div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase">
													<span>Delivery Fee</span>
													<span>
														₱
														{Number(
															selectedDelivery.deliveryFee || 0,
														).toLocaleString()}
													</span>
												</div>
												<div className="flex justify-between text-base font-black text-slate-950 dark:text-white pt-2">
													<span className="uppercase tracking-widest">
														Total
													</span>
													<span>
														₱
														{Number(
															selectedDelivery.totalAmount || 0,
														).toLocaleString()}
													</span>
												</div>
											</div>
										</div>
									</div>

									{/* Action Section */}
									<div className="rounded-2xl border border-black/5 bg-white dark:bg-slate-800/20 p-4 border-dashed">
										{selectedDelivery.rawStatus === "delivered" ? (
											<div className="flex items-center gap-3 text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl">
												<FontAwesomeIcon
													icon={faCircleCheck}
													className="text-xl"
												/>
												<div>
													<div className="text-sm font-bold uppercase tracking-widest">
														Delivery Completed
													</div>
													<div className="text-[10px] opacity-70">
														Proof of delivery has been logged.
													</div>
												</div>
											</div>
										) : ["today", "late"].includes(activeTab) ? (
											<div className="space-y-4">
												<div className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
													Update Outcome
												</div>
												<div className="grid grid-cols-2 gap-3">
													<button
														onClick={() =>
															handleAction(
																activeTab,
																selectedDelivery.orderId,
																"In Transit",
															)
														}
														className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition"
													>
														<FontAwesomeIcon
															icon={faTruck}
															className="text-lg text-blue-500"
														/>
														<span className="text-[10px] font-bold uppercase">
															In Transit
														</span>
													</button>
													<button
														onClick={() =>
															handleAction(
																activeTab,
																selectedDelivery.orderId,
																"Rescheduled",
															)
														}
														className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition"
													>
														<FontAwesomeIcon
															icon={faCalendarDays}
															className="text-lg text-amber-500"
														/>
														<span className="text-[10px] font-bold uppercase">
															Reschedule
														</span>
													</button>
												</div>
												<button
													onClick={() =>
														handleAction(
															activeTab,
															selectedDelivery.orderId,
															"Delivered",
														)
													}
													className="w-full bg-black dark:bg-[#78a7ff] text-white dark:text-black font-black uppercase tracking-[0.2em] py-4 rounded-xl text-xs hover:opacity-90 transition"
												>
													Confirm Delivery
												</button>
												<button
													onClick={() =>
														handleAction(
															activeTab,
															selectedDelivery.orderId,
															"Cancelled",
														)
													}
													className="w-full text-red-600 font-bold uppercase tracking-widest text-[10px] py-2"
												>
													Cancel Order
												</button>
											</div>
										) : (
											<div className="text-center py-8">
												<FontAwesomeIcon
													icon={faClock}
													className="text-3xl text-slate-200 mb-3"
												/>
												<div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
													Scheduled for{" "}
													{selectedDelivery.deliveryDate.toLocaleDateString()}
												</div>
											</div>
										)}
									</div>
								</div>
							) : (
								<div className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-40">
									<FontAwesomeIcon icon={faTruck} className="text-6xl mb-6" />
									<div className="text-[10px] font-bold uppercase tracking-[0.3em] mb-2">
										Queue Inspector
									</div>
									<p className="text-sm max-w-[240px]">
										Select a delivery from the left column to view full details
										and actions.
									</p>
								</div>
							)}
						</div>
					</div>
				</section>
			</div>

			{/* Mobile Detail Modal */}
			{isDetailModalOpen && selectedDelivery && (
				<div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm lg:hidden">
					<div className="w-full max-h-[90vh] bg-white dark:bg-[#0f131a] rounded-t-[2rem] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
						<div className="h-1.5 w-12 bg-slate-200 dark:bg-white/10 rounded-full mx-auto my-4 shrink-0" />

						<div className="flex-1 overflow-y-auto px-6 pb-8 space-y-6">
							<div className="flex items-start justify-between">
								<div>
									<h3 className="text-2xl font-bold text-slate-900 dark:text-white">
										{selectedDelivery.customer}
									</h3>
									<div className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
										Order #{selectedDelivery.orderId}
									</div>
								</div>
								<button
									onClick={() => setIsDetailModalOpen(false)}
									className="h-10 w-10 flex items-center justify-center rounded-full bg-slate-100 dark:bg-white/5 text-slate-500"
								>
									<FontAwesomeIcon icon={faCircleXmark} />
								</button>
							</div>

							<div className="grid gap-3">
								<div className="rounded-xl bg-slate-50 dark:bg-white/5 p-4 border border-black/5">
									<div className="flex items-start gap-3">
										<FontAwesomeIcon
											icon={faMapPin}
											className="mt-1 text-blue-600"
										/>
										<div className="text-sm font-semibold">
											{selectedDelivery.location}
										</div>
									</div>
								</div>
								<div className="rounded-xl bg-slate-50 dark:bg-white/5 p-4 border border-black/5">
									<div className="flex items-start gap-3">
										<FontAwesomeIcon
											icon={faPhone}
											className="mt-1 text-blue-600"
										/>
										<div className="text-sm font-bold">
											{selectedDelivery.contact || "N/A"}
										</div>
									</div>
								</div>
							</div>

							{/* Items list in mobile modal */}
							<div className="space-y-3">
								<div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
									Items ({selectedDelivery.orderItems?.length || 0})
								</div>
								<div className="space-y-2">
									{selectedDelivery.orderItems?.map(
										(item: any, idx: number) => (
											<div
												key={idx}
												className="flex justify-between items-center text-xs p-3 rounded-lg bg-slate-50 dark:bg-white/5"
											>
												<span className="font-semibold">
													{item.quantity}x {item.product_name}
												</span>
												<span className="font-bold tabular-nums">
													₱
													{Number(
														item.total_price || item.quantity * item.unit_price,
													).toLocaleString()}
												</span>
											</div>
										),
									)}
								</div>
							</div>

							{/* Totals in mobile modal */}
							<div className="bg-black text-white p-6 rounded-2xl space-y-2">
								<div className="flex justify-between text-[10px] opacity-60 uppercase font-bold">
									<span>Subtotal</span>
									<span>
										₱{Number(selectedDelivery.subtotal || 0).toLocaleString()}
									</span>
								</div>
								<div className="flex justify-between text-[10px] opacity-60 uppercase font-bold">
									<span>Delivery Fee</span>
									<span>
										₱
										{Number(selectedDelivery.deliveryFee || 0).toLocaleString()}
									</span>
								</div>
								<div className="flex justify-between text-xl font-black pt-2">
									<span className="uppercase tracking-widest">Total</span>
									<span>
										₱
										{Number(selectedDelivery.totalAmount || 0).toLocaleString()}
									</span>
								</div>
							</div>

							{/* Actions in mobile modal */}
							{["today", "late"].includes(activeTab) &&
								selectedDelivery.rawStatus !== "delivered" && (
									<div className="grid gap-3 pt-4">
										<button
											onClick={() => {
												handleAction(
													activeTab,
													selectedDelivery.orderId,
													"Delivered",
												);
												setIsDetailModalOpen(false);
											}}
											className="w-full bg-blue-600 text-white font-black uppercase tracking-[0.2em] py-5 rounded-2xl shadow-lg shadow-blue-600/20"
										>
											Mark as Delivered
										</button>
										<div className="grid grid-cols-2 gap-3">
											<button
												onClick={() =>
													handleAction(
														activeTab,
														selectedDelivery.orderId,
														"In Transit",
													)
												}
												className="py-4 border border-slate-200 dark:border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest"
											>
												In Transit
											</button>
											<button
												onClick={() =>
													handleAction(
														activeTab,
														selectedDelivery.orderId,
														"Rescheduled",
													)
												}
												className="py-4 border border-slate-200 dark:border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-widest"
											>
												Reschedule
											</button>
										</div>
										<button
											onClick={() => {
												handleAction(
													activeTab,
													selectedDelivery.orderId,
													"Cancelled",
												);
												setIsDetailModalOpen(false);
											}}
											className="w-full text-red-600 font-bold uppercase tracking-widest text-[10px] py-4"
										>
											Cancel Delivery
										</button>
									</div>
								)}
						</div>
					</div>
				</div>
			)}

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
