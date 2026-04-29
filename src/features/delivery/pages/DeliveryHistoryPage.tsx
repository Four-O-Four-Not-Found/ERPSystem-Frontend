import { useMemo, useState } from "react";
import {
	faCalendarDays,
	faCircleCheck,
	faClock,
	faMapPin,
	faBox,
	faPhone,
	faReceipt,
	faTruck,
	faCircleXmark,
	faDownload,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "../../../app/auth";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetAllDeliveriesQuery } from "../api/deliveryApi";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import * as B from "../../../core/styles/BaseComponents.styles";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

export default function DeliveryHistoryPage({
	isEmbedded,
}: {
	isEmbedded?: boolean;
}) {
	const { user } = useAuth();
	const { startExport, signerModalProps } = useExportWithSigner();
	const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

	const { data: rawDeliveries, isLoading: historyLoading } =
		useGetAllDeliveriesQuery({
			driver: user?.staff_id || "",
			searchTerm: searchQuery,
		});
	const { data: productsData } = useGetProductsQuery({
		pageNumber: 1,
		pageSize: 500,
	});

	const products = productsData?.data || [];

	const deliveryHistory = useMemo(() => {
		const deliveries = rawDeliveries || [];
		return [...deliveries]
			.filter((d: any) => ["delivered", "failed"].includes(d.delivery_status))
			.sort(
				(a: any, b: any) =>
					new Date(b.created_at || 0).getTime() -
					new Date(a.created_at || 0).getTime(),
			);
	}, [rawDeliveries]);

	const selectedDelivery =
		deliveryHistory.find((d: any) => d.order_id === selectedOrderId) ||
		deliveryHistory[0] ||
		null;

	const topStats = useMemo(() => {
		const delivered = deliveryHistory.filter(
			(d: any) => d.delivery_status === "delivered",
		).length;
		const failed = deliveryHistory.filter(
			(d: any) => d.delivery_status === "failed",
		).length;
		const totalMaterials = deliveryHistory.reduce(
			(sum: number, d: any) =>
				sum +
				(d.order?.order_items || []).reduce(
					(inner: number, item: any) => inner + (item.quantity || 0),
					0,
				),
			0,
		);

		return { delivered, failed, totalMaterials };
	}, [deliveryHistory]);

	return (
		<div
			className={`h-full flex flex-col ${isEmbedded ? "" : "bg-[linear-gradient(180deg,#ffffff_0%,#f3f3f3_52%,#fafafa_100%)] px-3 py-4 dark:bg-[linear-gradient(180deg,#121923_0%,#0f131a_100%)] sm:px-5 sm:py-5 lg:px-6"} overflow-hidden`}
			style={{
				fontFamily: '"Poppins", "Inter", ui-sans-serif, system-ui, sans-serif',
			}}
		>
			<div
				className={`${isEmbedded ? "w-full" : "mx-auto max-w-7xl"} space-y-4 flex-1 flex flex-col min-h-0`}
			>
				<section className="grid gap-2 grid-cols-3 sm:gap-3">
					{[
						{
							label: "Delivered",
							value: topStats.delivered,
							desc: "Completed",
							icon: faCircleCheck,
						},
						{
							label: "Failed",
							value: topStats.failed,
							desc: "Incomplete",
							icon: faCircleXmark,
						},
						{
							label: "Total Items",
							value: topStats.totalMaterials,
							desc: "Moved",
							icon: faBox,
						},
					].map((item) => (
						<div
							key={item.label}
							className="rounded-xl border border-black/8 bg-white px-2 py-2 sm:px-4 sm:py-3 shadow-[0_16px_45px_rgba(15,23,42,0.06)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] min-w-0 overflow-hidden"
						>
							<div className="flex items-start justify-between gap-3">
								<div>
									<div className="text-[7px] sm:text-[10px] font-semibold uppercase tracking-tight sm:tracking-[0.18em] text-slate-500 truncate">
										{item.label}
									</div>
									<div className="mt-0.5 sm:mt-1 text-[11px] sm:text-2xl font-bold sm:font-semibold tracking-tighter sm:tracking-tight text-slate-950 dark:text-[#e8eef8]">
										{String(item.value).padStart(2, "0")}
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
<section className="grid gap-4 lg:grid-cols-[0.78fr_1.22fr] flex-1 min-h-0">
								<div className="flex flex-col rounded-xl border border-black/8 bg-white p-4 shadow-[0_16px_45px_rgba(15,23,42,0.06)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] sm:p-4 overflow-hidden">
									<div className="flex items-center justify-between gap-3">
										<div>
											<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
												History Archive
											</div>
											<h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
												Delivered Orders
											</h2>
										</div>
									</div>
									<div className="flex flex-col gap-3 sm:flex-row">
										<div className="relative flex-1">
											<input
												type="text"
												placeholder="Search history (Recipient, ID, Location)..."
												value={searchQuery}
												onChange={(e) => setSearchQuery(e.target.value)}
												className="w-full h-11 px-4 rounded-xl border border-black/8 bg-[#fcfcfc] text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-black transition-all dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#e8eef8] dark:focus:border-[#78a7ff]" />
										</div>
										<B.IconButton
											onClick={() => {
												startExport(
													exportService.exportDeliveriesToPDF,
													deliveryHistory,
													"Personnel Delivery History"
												);
											} }
											title="Export History PDF"
											className="h-11 w-full border border-black/8 bg-white dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#e8eef8] sm:w-11"
										>
											<FontAwesomeIcon icon={faDownload} className="text-base" />
										</B.IconButton>
									</div>

									<div className="mt-4 flex-1 overflow-y-auto pr-1 space-y-2.5 custom-scrollbar">
										{historyLoading && (
											<div className="rounded-xl bg-[#f4f4f4] px-4 py-4 text-center text-sm font-medium text-slate-500 dark:bg-[rgba(28,37,50,0.92)] dark:text-[#a6b4c8]">
												Loading delivery history...
											</div>
										)}

										{!historyLoading && deliveryHistory.length === 0 && (
											<div className="rounded-xl bg-[#f4f4f4] px-4 py-4 text-center dark:bg-[rgba(28,37,50,0.92)]">
												<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
													No History
												</div>
												<div className="mt-2 text-sm font-medium text-slate-500">
													No completed delivery records found for this driver yet.
												</div>
											</div>
										)}

										{deliveryHistory.map((delivery: any) => {
											const isSelected = selectedDelivery?.order_id === delivery.order_id;
											return (
												<button
													type="button"
													key={delivery.order_id}
													onClick={() => {
														setSelectedOrderId(delivery.order_id);
														setIsDetailModalOpen(true);
													} }
													className={`w-full rounded-xl border px-4 py-3 text-left transition ${isSelected
															? "border-black bg-black text-white dark:border-[rgba(120,167,255,0.24)] dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8]"
															: "border-black/8 bg-[#fcfcfc] text-slate-950 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#e8eef8]"}`}
												>
													<div className="flex items-start justify-between gap-3">
														<div>
															<div
																className={`text-sm font-semibold ${isSelected ? "text-white" : "text-slate-900"}`}
															>
																{delivery.recipient}
															</div>
															<div
																className={`text-[9px] font-bold uppercase tracking-widest ${isSelected ? "text-white/60" : "text-blue-600"}`}
															>
																Order #{delivery.order_id}
															</div>
															<div
																className={`mt-1 text-xs font-medium ${isSelected ? "text-white/75" : "text-slate-500"}`}
															>
																{new Date(
																	delivery.preferred_time || delivery.created_at
																).toLocaleString()}
															</div>
														</div>
														<span
															className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${isSelected
																	? "bg-white/10 text-white"
																	: delivery.delivery_status === "delivered"
																		? "bg-emerald-50 text-emerald-700 dark:bg-[rgba(6,95,70,0.24)] dark:text-[#6ee7b7]"
																		: "bg-rose-50 text-rose-700 dark:bg-[rgba(127,29,29,0.24)] dark:text-[#fda4af]"}`}
														>
															{delivery.delivery_status === "delivered"
																? "Delivered"
																: "Undeliverable"}
														</span>
													</div>
												</button>
											);
										})}
									</div>
								</div>

								<div className="flex flex-col rounded-xl border border-black/8 bg-white p-4 shadow-[0_16px_45px_rgba(15,23,42,0.06)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] sm:p-4 overflow-hidden hidden lg:flex">
									{selectedDelivery ? (
										<div className="flex-1 overflow-y-auto pr-1 space-y-5 custom-scrollbar">
											<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
												<div>
													<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
														Customer Delivery Detail
													</div>
													<h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
														{selectedDelivery.recipient}
													</h2>
													<div className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
														Order #{selectedDelivery.order_id}
													</div>
													<p className="mt-1 text-sm font-medium text-slate-500">
														Full delivery history including materials delivered to
														this customer.
													</p>
												</div>
											</div>

											<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
												<div className="rounded-2xl bg-[#f4f4f4] px-4 py-3 dark:bg-slate-800/50">
													<div className="flex items-start gap-3">
														<FontAwesomeIcon
															icon={faMapPin}
															className="mt-1 shrink-0 text-black text-sm dark:text-slate-300" />
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
																Location
															</div>
															<div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-200">
																{selectedDelivery.location}
															</div>
														</div>
													</div>
												</div>

												<div className="rounded-2xl bg-[#f4f4f4] px-4 py-3 dark:bg-slate-800/50">
													<div className="flex items-start gap-3">
														<FontAwesomeIcon
															icon={faPhone}
															className="mt-1 shrink-0 text-black text-sm dark:text-slate-300" />
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
																Receiver
															</div>
															<div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-200">
																{selectedDelivery.phone}
															</div>
														</div>
													</div>
												</div>

												<div className="rounded-2xl bg-[#f4f4f4] px-4 py-3 dark:bg-slate-800/50">
													<div className="flex items-start gap-3">
														<FontAwesomeIcon
															icon={faClock}
															className="mt-1 shrink-0 text-black text-sm dark:text-slate-300" />
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
																Schedule
															</div>
															<div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-200">
																{new Date(
																	selectedDelivery.preferred_time ||
																	selectedDelivery.created_at
																).toLocaleString()}
															</div>
														</div>
													</div>
												</div>

												<div className="rounded-2xl bg-[#f4f4f4] px-4 py-3 dark:bg-slate-800/50">
													<div className="flex items-start gap-3">
														<FontAwesomeIcon
															icon={faTruck}
															className="mt-1 shrink-0 text-black text-sm dark:text-slate-300" />
														<div>
															<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
																Status
															</div>
															<div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-200">
																{selectedDelivery.delivery_status === "delivered"
																	? "Delivered"
																	: "Undeliverable"}
															</div>
														</div>
													</div>
												</div>
											</div>

											{/* Delivery Proof Card */}
											{(String(selectedDelivery.delivery_status).toLowerCase() ===
												"delivered" ||
												(selectedDelivery as any).status === 2) && (
													<div className="overflow-hidden rounded-3xl border border-green-100 bg-green-50/30 p-1 shadow-sm dark:border-[rgba(52,211,153,0.22)] dark:bg-[rgba(6,95,70,0.18)]">
														<div className="flex items-center justify-between rounded-t-[1.3rem] border-b border-green-100 bg-green-100/50 px-4 py-2 dark:border-[rgba(52,211,153,0.22)] dark:bg-[rgba(6,95,70,0.28)]">
															<div className="flex items-center gap-2">
																<FontAwesomeIcon
																	icon={faCircleCheck}
																	className="text-green-600 text-sm" />
																<span className="text-[10px] font-bold uppercase tracking-widest text-green-700">
																	Verified Delivery Proof
																</span>
															</div>
														</div>
														<div className="grid gap-4 p-4 lg:grid-cols-[1.2fr_0.8fr]">
															<div className="space-y-3">
																{(() => {
																	const deliveredProof = selectedDelivery.proofs?.find(
																		(p: any) => p.status?.toLowerCase() === "delivered" ||
																			p.status === 2
																	);
																	const photoUrl = deliveredProof?.photo_urls ||
																		(deliveredProof as any)?.photoUrls ||
																		(deliveredProof as any)?.photo_url ||
																		(deliveredProof as any)?.photoUrl ||
																		"";

																	if (photoUrl && photoUrl.trim() !== "") {
																		return (
																			<div className="space-y-2">
																				<div className="aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[rgba(22,30,42,0.92)]">
																					<img
																						src={photoUrl}
																						alt="Delivery Proof"
																						className="h-full w-full object-cover"
																						onError={(e) => {
																							console.error(
																								"Image load failed:",
																								photoUrl
																							);
																							(e.target as any).src =
																								"https://via.placeholder.com/400x400?text=Scan+Error";
																						} } />
																				</div>
																			</div>
																		);
																	}
																	return (
																		<div className="flex aspect-square w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-100 text-slate-400 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#8ea2bf]">
																			<FontAwesomeIcon
																				icon={faBox}
																				className="opacity-20 text-4xl" />
																			<span className="mt-2 text-[10px] font-bold uppercase">
																				No Image Logged
																			</span>
																			{deliveredProof && (
																				<span className="mt-1 text-[8px] italic">
																					Proof record exists but URL is empty
																				</span>
																			)}
																		</div>
																	);
																})()}
															</div>

															<div className="flex flex-col justify-between space-y-4 py-1">
																<div>
																	<div className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-2">
																		Driver Notes
																	</div>
																	<div className="min-h-[100px] rounded-2xl border border-green-200/50 bg-white/70 p-4 dark:border-[rgba(52,211,153,0.18)] dark:bg-[rgba(22,30,42,0.92)]">
																		<p className="text-sm italic leading-relaxed text-slate-700">
																			{selectedDelivery.proofs?.find(
																				(p: any) => p.status?.toLowerCase() === "delivered"
																			)?.notes ||
																				"No additional notes from the driver."}
																		</p>
																	</div>
																</div>
															</div>
														</div>
													</div>
												)}

											<div className="rounded-[1.5rem] border border-black/8 bg-[#fcfcfc] p-4 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)]">
												<div className="flex items-center gap-3">
													<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black/5 text-black dark:bg-[rgba(120,167,255,0.14)] dark:text-[#d5e4ff]">
														<FontAwesomeIcon icon={faBox} className="text-xl" />
													</div>
													<div>
														<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
															Delivered Materials
														</div>
														<h3 className="text-lg font-semibold text-slate-950">
															Order Items
														</h3>
													</div>
												</div>

												<div className="mt-4 space-y-3">
													{(selectedDelivery.order?.order_items || []).map(
														(item: any) => {
															const product = products.find(
																(p: any) => p.product_id === item.product_id
															);
															return (
																<div
																	key={item.item_id ||
																		`${selectedDelivery.order_id}-${item.product_id}`}
																	className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)]"
																>
																	<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
																		<div>
																			<div className="text-sm font-semibold text-slate-950 dark:text-slate-200">
																				{product?.product_name ||
																					`Product #${item.product_id}`}
																			</div>
																			<div className="mt-1 text-xs font-medium text-slate-500">
																				{product?.category || "Uncategorized"} •{" "}
																				{product?.product_id
																					? `ID: #${product.product_id}`
																					: "No ID"}
																			</div>
																		</div>
																		<div className="grid grid-cols-3 gap-3 text-center sm:min-w-[260px]">
																			<div>
																				<div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
																					Qty
																				</div>
																				<div className="mt-1 text-sm font-semibold text-slate-950 dark:text-slate-200">
																					{item.quantity}
																				</div>
																			</div>
																			<div>
																				<div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
																					Unit
																				</div>
																				<div className="mt-1 text-sm font-semibold text-slate-950 dark:text-slate-200">
																					{Number(
																						item.unit_price || 0
																					).toLocaleString()}
																				</div>
																			</div>
																			<div>
																				<div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
																					Total
																				</div>
																				<div className="mt-1 text-sm font-semibold text-slate-950 dark:text-slate-200">
																					{Number(
																						item.line_total || 0
																					).toLocaleString()}
																				</div>
																			</div>
																		</div>
																	</div>
																</div>
															);
														}
													)}
												</div>
											</div>
										</div>
									) : (
										<div className="flex min-h-[320px] items-center justify-center rounded-[1.5rem] bg-[#fcfcfc] text-center dark:bg-[rgba(28,37,50,0.92)]">
											<div>
												<div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
													No Selection
												</div>
												<div className="mt-2 text-lg font-semibold text-slate-950">
													Select a delivery history record
												</div>
												<p className="mt-2 text-sm font-medium text-slate-500">
													Customer details and delivered materials will appear here.
												</p>
											</div>
										</div>
									)}
								</div>
							</section>
			</div>
			<ExportSignerModal {...signerModalProps} />

			{/* Mobile Detail Modal */}
			{isDetailModalOpen && selectedDelivery && (
				<div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm lg:hidden">
					<div className="w-full max-h-[90vh] bg-white dark:bg-[#0f131a] rounded-t-[2rem] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
						<div className="h-1.5 w-12 bg-slate-200 dark:bg-white/10 rounded-full mx-auto my-4 shrink-0" />

						<div className="flex-1 overflow-y-auto px-6 pb-8 space-y-6">
							<div className="flex items-start justify-between">
								<div>
									<h3 className="text-2xl font-bold text-slate-900 dark:text-white">
										{selectedDelivery.recipient}
									</h3>
									<div className="text-[10px] font-bold uppercase tracking-widest text-blue-600">
										Order #{selectedDelivery.order_id}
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
										<div>
											<p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
												Delivery Address
											</p>
											<p className="text-sm font-semibold mt-0.5">
												{selectedDelivery.location}
											</p>
										</div>
									</div>
								</div>

								<div className="rounded-xl bg-slate-50 dark:bg-white/5 p-4 border border-black/5">
									<div className="flex items-start gap-3">
										<FontAwesomeIcon
											icon={faPhone}
											className="mt-1 text-blue-600"
										/>
										<div>
											<p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
												Contact Number
											</p>
											<p className="text-sm font-semibold mt-0.5">
												{selectedDelivery.phone}
											</p>
										</div>
									</div>
								</div>
							</div>

							<div className="space-y-4">
								<h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
									Order Items
								</h4>
								<div className="space-y-2">
									{(selectedDelivery.order?.order_items || []).map(
										(item: any) => {
											const product = products.find(
												(p: any) => p.product_id === item.product_id,
											);
											return (
												<div
													key={item.product_id}
													className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-black/5"
												>
													<div className="flex items-center gap-3">
														<div className="h-10 w-10 flex items-center justify-center rounded-lg bg-white dark:bg-white/10 text-slate-400 border border-black/5">
															<FontAwesomeIcon icon={faBox} />
														</div>
														<div>
															<p className="text-sm font-bold">
																{product?.product_name ||
																	`Item #${item.product_id}`}
															</p>
															<p className="text-[10px] font-medium text-slate-500">
																Qty: {item.quantity} • ₱
																{Number(item.unit_price).toLocaleString()}
															</p>
														</div>
													</div>
													<div className="text-right font-black text-sm">
														₱{Number(item.line_total).toLocaleString()}
													</div>
												</div>
											);
										},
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
										{Number(
											selectedDelivery.delivery_fee || 0,
										).toLocaleString()}
									</span>
								</div>
								<div className="flex justify-between text-xl font-black pt-2 border-t border-white/10">
									<span className="uppercase tracking-widest text-sm">
										Total
									</span>
									<span>
										₱
										{Number(
											selectedDelivery.total_amount || 0,
										).toLocaleString()}
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
