import {
	faXmark,
	faLocationDot,
	faCalendarDays,
	faUser,
	faPhone,
	faTruck,
	faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import DeliveryMapSelector from "./DeliveryMapSelector";
import { useGetDeliveryFeesQuery } from "../../delivery/api/deliveryFeeApi";
import { useGetSystemSettingsQuery } from "../../settings/api/settingsApi";
import * as React from "react";
import { useEffect, useRef, useMemo, useState } from "react";
import { formatPhoneNumber } from "../../../app/components/ui/utils";
import { InfoTooltip } from "../../../app/components/ui/tooltip";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";

interface DeliveryFormModalProps {
	form: {
		order_id: string;
		status: number;
		address: string;
		barangay: string;
		purok: string;
		driver_id: string;
		delivery_fee: number;
		warehouse_id?: number | string;
		latitude?: number;
		longitude?: number;
	};
	selectedDateTime: Date | null;
	drivers?: Array<{ staff_id: string; name: string }>;
	warehouses?: Array<{ warehouse_id: number; warehouse_name: string }>;
	onFormChange: (form: any) => void;
	onDateTimeChange: (date: Date | null) => void;
	onSubmit: (e: React.FormEvent) => void;
	onClose: () => void;
}

const DELIVERY_FEE_PER_KM = 1500;

export default function DeliveryFormModal({
	form,
	selectedDateTime,
	drivers = [],
	warehouses = [],
	onFormChange,
	onDateTimeChange,
	onSubmit,
	onClose,
}: DeliveryFormModalProps) {
	const { data: feesData } = useGetDeliveryFeesQuery();
	const prevLookupRef = useRef("");

	// Search State
	const [searchQuery, setSearchQuery] = useState("");
	const [suggestions, setSuggestions] = useState<any[]>([]);
	const [isSearching, setIsSearching] = useState(false);
	const [showSuggestions, setShowSuggestions] = useState(false);
	const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const uniqueBarangays = useMemo(() => {
		const b = (feesData?.data || []).map((f) => f.barangay);
		return Array.from(new Set(b)).sort();
	}, [feesData]);

	const availablePuroks = useMemo(() => {
		if (!form.barangay) return [];
		const p = (feesData?.data || [])
			.filter((f) => f.barangay.toLowerCase() === form.barangay.toLowerCase())
			.map((f) => f.purok);
		return Array.from(new Set(p)).sort();
	}, [feesData, form.barangay]);

	const { data: settings = [] } = useGetSystemSettingsQuery();
	const defaultDeliveryFee =
		settings.find((s) => s.setting_key === "delivery_fee_default")
			?.setting_value ?? 100;

	useEffect(() => {
		if (!feesData?.data || !form.barangay || !form.purok) {
			if (form.delivery_fee === 0 && defaultDeliveryFee !== 0) {
				onFormChange({ ...form, delivery_fee: defaultDeliveryFee });
			}
			return;
		}

		const lookupKey = `${form.barangay.trim().toLowerCase()}-${form.purok.trim().toLowerCase()}`;
		if (lookupKey === prevLookupRef.current) return;

		const match = feesData.data.find(
			(f) =>
				f.barangay.trim().toLowerCase() ===
					form.barangay.trim().toLowerCase() &&
				f.purok.trim().toLowerCase() === form.purok.trim().toLowerCase(),
		);

		if (match) {
			if (match.fee !== form.delivery_fee) {
				onFormChange({ ...form, delivery_fee: match.fee });
				prevLookupRef.current = lookupKey;
			}
		} else if (form.delivery_fee !== defaultDeliveryFee) {
			onFormChange({ ...form, delivery_fee: defaultDeliveryFee });
			prevLookupRef.current = lookupKey;
		}
	}, [
		form.barangay,
		form.purok,
		feesData,
		onFormChange,
		form.delivery_fee,
		defaultDeliveryFee,
	]);

	// Debounced Search Suggestions
	useEffect(() => {
		if (!searchQuery.trim() || searchQuery.length < 3) {
			setSuggestions([]);
			setShowSuggestions(false);
			return;
		}

		if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

		searchTimeoutRef.current = setTimeout(async () => {
			setIsSearching(true);
			try {
				const response = await fetch(
					`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&addressdetails=1&limit=10&countrycodes=ph&viewbox=123.2,11.2,124.1,9.3`,
				);
				const data = await response.json();
				setSuggestions(data);
				setShowSuggestions(data.length > 0);
			} catch (error) {
				console.error("Suggestion fetch error:", error);
			} finally {
				setIsSearching(false);
			}
		}, 500);

		return () => {
			if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
		};
	}, [searchQuery]);

	const selectSuggestion = (suggestion: any) => {
		const lat = parseFloat(suggestion.lat);
		const lng = parseFloat(suggestion.lon);

		onFormChange({
			...form,
			address: suggestion.display_name,
			latitude: lat,
			longitude: lng,
		});

		setSearchQuery(suggestion.display_name);
		setShowSuggestions(false);
	};

	return (
		<div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/40 backdrop-blur-[4px] p-4 overflow-y-auto">
			<div className="relative w-full max-w-3xl h-[80vh] flex flex-col my-4 overflow-hidden rounded-[1.5rem] border border-white/60 bg-white shadow-2xl sm:my-8 sm:rounded-[2rem]">
				{/* Fixed Header */}
				<div className="flex-none flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-5">
					<div className="min-w-0 pr-4">
						<h3 className="text-xl font-bold text-slate-900 truncate">
							Delivery Assignment
						</h3>
						<p className="mt-1 text-sm font-medium text-slate-500 truncate">
							Configure the delivery route and assignment details.
						</p>
					</div>
					<button
						onClick={onClose}
						className="rounded-2xl border border-slate-100 p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
					>
						<FontAwesomeIcon icon={faXmark} style={{ fontSize: "20px" }} />
					</button>
				</div>

				{/* Scrollable Form Body */}
				<form
					onSubmit={onSubmit}
					className="flex-1 flex flex-col overflow-hidden"
				>
					<div className="flex-1 overflow-y-auto p-5 sm:p-6 lg:p-7">
						<div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_1.7fr] lg:gap-8">
							<div className="space-y-6">
								<div className="space-y-5">
									<div className="space-y-4">
										<div className="flex items-center gap-1.5 mb-1.5 px-1">
											<div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
												Recipient Details
											</div>
											<InfoTooltip content="Enter the contact information for the person receiving the delivery.">
												<FontAwesomeIcon
													icon={faCircleInfo}
													className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
												/>
											</InfoTooltip>
										</div>
										<div className="space-y-3">
											<div className="relative">
												<FontAwesomeIcon
													icon={faUser}
													className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
													style={{ fontSize: "18px" }}
												/>
												<input
													required
													placeholder="Recipient Full Name"
													value={(form as any).recipient || ""}
													onChange={(e) =>
														onFormChange({ ...form, recipient: e.target.value })
													}
													className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5"
												/>
											</div>
											<div className="relative">
												<FontAwesomeIcon
													icon={faPhone}
													className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
													style={{ fontSize: "18px" }}
												/>
												<input
													required
													placeholder="09## ### ####"
													value={(form as any).phone || ""}
													onChange={(e) =>
														onFormChange({
															...form,
															phone: formatPhoneNumber(e.target.value),
														})
													}
													className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5"
												/>
											</div>
										</div>
									</div>

									<div className="space-y-4">
										<div className="flex items-center gap-1.5 mb-1.5 px-1">
											<div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
												Driver Assignment
											</div>
											<InfoTooltip content="Assign a driver from the active logistics personnel list.">
												<FontAwesomeIcon
													icon={faCircleInfo}
													className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
												/>
											</InfoTooltip>
										</div>
										<div className="space-y-3">
											<div className="relative">
												<FontAwesomeIcon
													icon={faTruck}
													className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
													style={{ fontSize: "18px" }}
												/>
												<select
													required
													value={form.driver_id}
													onChange={(e) =>
														onFormChange({ ...form, driver_id: e.target.value })
													}
													className="w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5"
												>
													<option value="">Assign Driver</option>
													{drivers.map((driver) => (
														<option
															key={driver.staff_id}
															value={driver.staff_id}
														>
															{driver.name}
														</option>
													))}
												</select>
											</div>
										</div>
									</div>

									<div className="space-y-4">
										<div className="flex items-center gap-1.5 mb-1.5 px-1">
											<div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
												Delivery Date
											</div>
											<InfoTooltip content="The scheduled date when the delivery should reach the recipient.">
												<FontAwesomeIcon
													icon={faCircleInfo}
													className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
												/>
											</InfoTooltip>
										</div>
										<div className="relative">
											<FontAwesomeIcon
												icon={faCalendarDays}
												className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10"
												style={{ fontSize: "18px" }}
											/>
											<DatePicker
												selected={selectedDateTime}
												onChange={onDateTimeChange}
												placeholderText="Select Delivery Date"
												className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5"
											/>
										</div>
									</div>

									<div className="space-y-4">
										<div className="flex items-center gap-1.5 mb-1.5 px-1">
											<div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
												Zone Selection
											</div>
											<InfoTooltip content="Select the Barangay and Purok to automatically calculate the delivery fee based on pre-defined rates.">
												<FontAwesomeIcon
													icon={faCircleInfo}
													className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
												/>
											</InfoTooltip>
										</div>
										<div className="grid grid-cols-2 gap-3">
											<select
												required
												value={form.barangay}
												onChange={(e) =>
													onFormChange({
														...form,
														barangay: e.target.value,
														purok: "",
													})
												}
												className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3 px-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5 appearance-none"
											>
												<option value="">Select Barangay</option>
												{uniqueBarangays.map((b) => (
													<option key={b} value={b}>
														{b}
													</option>
												))}
											</select>
											<select
												required
												disabled={!form.barangay}
												value={form.purok}
												onChange={(e) =>
													onFormChange({ ...form, purok: e.target.value })
												}
												className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3 px-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5 appearance-none disabled:opacity-50"
											>
												<option value="">Select Purok</option>
												{availablePuroks.map((p) => (
													<option key={p} value={p}>
														{p}
													</option>
												))}
											</select>
										</div>
									</div>

									<div className="rounded-[1.25rem] border-2 border-slate-100 bg-slate-50/50 p-4 space-y-3">
										<div className="flex flex-col gap-2">
											<div className="flex justify-between items-center">
												<div className="flex items-center gap-1.5">
													<div className="text-[10px] uppercase font-black tracking-widest text-slate-400">
														Fee (₱)
													</div>
													<InfoTooltip content="The delivery fee for this zone.">
														<FontAwesomeIcon
															icon={faCircleInfo}
															className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
														/>
													</InfoTooltip>
												</div>
												<input
													required
													type="number"
													value={form.delivery_fee}
													readOnly
													className="w-24 text-right bg-transparent border-b border-slate-200 outline-none text-base font-black text-blue-600/70 cursor-not-allowed"
												/>
											</div>
											<p className="text-[9px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg border border-amber-100 flex items-center gap-1.5">
												<FontAwesomeIcon
													icon={faCircleInfo}
													className="text-[10px]"
												/>
												To change the fee, please contact an Administrator.
											</p>
										</div>
									</div>
								</div>
							</div>

							<div className="flex flex-col gap-5">
								<div className="space-y-3">
									<div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 px-1">
										Landmark / Address
									</div>
									<div className="relative">
										<FontAwesomeIcon
											icon={faMagnifyingGlass}
											className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
											style={{ fontSize: "18px" }}
										/>
										<input
											type="text"
											placeholder="Search Carcar Plaza, City Hall..."
											value={searchQuery}
											onChange={(e) => setSearchQuery(e.target.value)}
											onFocus={() => setShowSuggestions(suggestions.length > 0)}
											className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5"
										/>
										{isSearching && (
											<div className="absolute right-4 top-1/2 -translate-y-1/2">
												<div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" />
											</div>
										)}

										{/* Suggestions Dropdown */}
										{showSuggestions && (
											<div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl z-[2000] max-h-72 overflow-y-auto overflow-x-hidden p-2 space-y-1">
												{suggestions.map((suggestion, index) => {
													const parts = suggestion.display_name.split(",");
													const name = parts[0];
													const remainingAddress = parts
														.slice(1)
														.join(",")
														.trim();

													return (
														<button
															key={index}
															type="button"
															onClick={() => selectSuggestion(suggestion)}
															className="w-full text-left px-4 py-3 hover:bg-blue-50 rounded-xl transition-colors flex flex-col gap-1 border border-transparent hover:border-blue-100"
														>
															<div className="flex items-center gap-2">
																<div className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
																<span className="font-black text-slate-900 text-xs uppercase tracking-tight truncate">
																	{name}
																</span>
															</div>
															{remainingAddress && (
																<span className="text-slate-500 text-[9px] font-medium pl-4 line-clamp-2 leading-relaxed">
																	{remainingAddress}
																</span>
															)}
														</button>
													);
												})}
											</div>
										)}
									</div>
								</div>

								<div className="relative flex-1 min-h-[350px] lg:min-h-0 overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50">
									<DeliveryMapSelector
										currentLocation={
											form.latitude && form.longitude
												? { lat: form.latitude, lng: form.longitude }
												: undefined
										}
										onLocationSelect={(address, distance, coords) => {
											onFormChange({
												...form,
												address: address,
												delivery_fee: Math.round(
													distance * DELIVERY_FEE_PER_KM,
												),
												latitude: coords.lat,
												longitude: coords.lng,
											});
											setSearchQuery(address);
										}}
									/>
								</div>
							</div>
						</div>
					</div>

					{/* Fixed Footer */}
					<div className="flex-none flex flex-col gap-3 border-t border-slate-100 p-4 sm:p-5 sm:flex-row sm:gap-4 bg-slate-50/30">
						<button
							type="button"
							onClick={onClose}
							className="flex-1 rounded-2xl border border-slate-200 py-3.5 text-sm font-bold text-slate-400 transition-all hover:bg-slate-50 hover:text-slate-600"
						>
							Cancel
						</button>
						<button
							type="submit"
							className="flex-[2] rounded-2xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300"
						>
							Confirm Delivery Assignment
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
