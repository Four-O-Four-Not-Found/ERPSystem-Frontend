import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import * as B from "../../../core/styles/BaseComponents.styles";
import {
	DeliveryFee,
	useCreateDeliveryFeeMutation,
	useUpdateDeliveryFeeMutation,
	useGetDeliveryFeesQuery,
} from "../api/deliveryFeeApi";
import { toast } from "sonner";
import DeliveryRateMap from "./DeliveryRateMap";
import WarehouseLocationSearch from "../../inventory/components/WarehouseLocationSearch";
import { useThemeMode } from "../../../core/context/ThemeContext";
import { cn } from "../../../app/components/ui/utils";
import { InfoTooltip } from "../../../app/components/ui/tooltip";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface EditDeliveryFeeDrawerProps {
	fee: DeliveryFee | null;
	isOpen: boolean;
	onClose: () => void;
}

export default function EditDeliveryFeeDrawer({
	fee,
	isOpen,
	onClose,
}: EditDeliveryFeeDrawerProps) {
	const { mode } = useThemeMode();
	const { register, handleSubmit, reset, setValue, watch } =
		useForm<Partial<DeliveryFee>>();
	const [createFee, { isLoading: isCreating }] = useCreateDeliveryFeeMutation();
	const [updateFee, { isLoading: isUpdating }] = useUpdateDeliveryFeeMutation();
	const { data: feesData } = useGetDeliveryFeesQuery();
	const existingFees = feesData?.data || [];

	const lat = watch("latitude");
	const lng = watch("longitude");
	const radius = watch("radius_meters");

	useEffect(() => {
		if (fee) {
			reset({
				barangay: fee.barangay,
				purok: fee.purok,
				fee: fee.fee,
				latitude: fee.latitude,
				longitude: fee.longitude,
				radius_meters: fee.radius_meters || 500,
			});
		} else {
			reset({
				barangay: "",
				purok: "",
				fee: 0,
				latitude: 0,
				longitude: 0,
				radius_meters: 500,
			});
		}
	}, [fee, reset]);

	const onSubmit = async (data: Partial<DeliveryFee>) => {
		// Client-side duplicate check
		const normalizedBarangay = (data.barangay || "").trim().toLowerCase();
		const normalizedPurok = (data.purok || "").trim().toLowerCase();

		const isDuplicate = existingFees.some((f) => {
			if (fee && f.id === fee.id) return false;
			return (
				f.barangay.trim().toLowerCase() === normalizedBarangay &&
				(f.purok || "").trim().toLowerCase() === normalizedPurok
			);
		});

		if (isDuplicate) {
			toast.error(
				`A rate for ${data.barangay} ${data.purok ? `(${data.purok})` : ""} already exists.`,
			);
			return;
		}

		try {
			if (fee) {
				await updateFee({ id: fee.id, fee: data }).unwrap();
				toast.success("Delivery fee updated successfully");
			} else {
				await createFee(data).unwrap();
				toast.success("Delivery fee created successfully");
			}
			onClose();
		} catch (error: any) {
			toast.error(error?.data?.message || "An error occurred");
		}
	};

	return (
		<RightDrawer
			isOpen={isOpen}
			onClose={onClose}
			title={fee ? "Edit Delivery Fee" : "Add Delivery Fee"}
			description="Manage Barangay-specific delivery rates and coordinates."
		>
			<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
				<div className="space-y-6">
					{/* Interactive Map Selector */}
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
							Search Establishment or Area
						</label>
						<div className="mb-4">
							<WarehouseLocationSearch
								value={watch("barangay") || ""}
								placeholder="e.g. Jollibee Moalboal..."
								onSelect={(_address, lat, lon) => {
									setValue("latitude", parseFloat(lat));
									setValue("longitude", parseFloat(lon));
								}}
							/>
						</div>

						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
							Purok / Area Geolocation
						</label>
						<div className="relative rounded-2xl overflow-hidden border border-border shadow-sm">
							<DeliveryRateMap
								lat={lat || 10.1067}
								lon={lng || 123.6394}
								radius={radius}
								height="200px"
								onLocationSelect={(newLat: number, newLng: number) => {
									setValue("latitude", Number(newLat.toFixed(8)));
									setValue("longitude", Number(newLng.toFixed(8)));
								}}
							/>
							<div className="absolute bottom-3 left-3 right-3 z-10 bg-background/80 backdrop-blur-md px-3 py-2 rounded-xl border border-border/50 text-[9px] font-bold text-muted-foreground uppercase tracking-wider flex items-center justify-between pointer-events-none">
								<span>Click map to set center point</span>
								<span className="text-primary font-black">
									{lat?.toFixed(8)}, {lng?.toFixed(8)}
								</span>
							</div>
						</div>
					</div>

					<div className="space-y-4 rounded-2xl bg-secondary/5 p-4 border border-border/50">
						<div className="flex items-center justify-between mb-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-primary block">
								Purok Details
							</label>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<div className="flex items-center gap-1.5 mb-1.5">
									<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
										Barangay
									</label>
									<InfoTooltip content="The primary administrative division (Barangay) for this delivery rate.">
										<FontAwesomeIcon icon={faCircleInfo} className="text-[10px] text-slate-300 hover:text-primary transition-colors cursor-help" />
									</InfoTooltip>
								</div>
								<B.Input
									{...register("barangay", { required: true })}
									placeholder="e.g. Bolinawan"
									className="w-full"
									title="The primary administrative division (Barangay) for this delivery rate."
								/>
							</div>
							<div>
								<div className="flex items-center gap-1.5 mb-1.5">
									<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
										Purok / Zone Name
									</label>
									<InfoTooltip content="The specific zone, purok, or landmark within the barangay.">
										<FontAwesomeIcon icon={faCircleInfo} className="text-[10px] text-slate-300 hover:text-primary transition-colors cursor-help" />
									</InfoTooltip>
								</div>
								<B.Input
									{...register("purok")}
									placeholder="e.g. Purok 1"
									className="w-full"
									title="The specific zone or purok within the barangay."
								/>
							</div>
						</div>

						<div>
							<div className="flex items-center gap-1.5 mb-1.5">
								<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
									Delivery Fee (₱)
								</label>
								<InfoTooltip content="The fixed delivery fee applied to orders within this specific zone.">
									<FontAwesomeIcon icon={faCircleInfo} className="text-[10px] text-slate-300 hover:text-primary transition-colors cursor-help" />
								</InfoTooltip>
							</div>
							<B.Input
								{...register("fee", { required: true, valueAsNumber: true })}
								type="number"
								step="0.01"
								placeholder="0.00"
								className="w-full font-mono text-blue-600 font-black"
								title="The fixed delivery fee applied to orders within this zone."
							/>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div>
								<div className="flex items-center gap-1.5 mb-1.5">
									<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
										Latitude
									</label>
									<InfoTooltip content="Geographic center point latitude. Click the map to update automatically.">
										<FontAwesomeIcon icon={faCircleInfo} className="text-[10px] text-slate-300 hover:text-primary transition-colors cursor-help" />
									</InfoTooltip>
								</div>
								<B.Input
									{...register("latitude", {
										required: true,
										valueAsNumber: true,
									})}
									type="number"
									step="any"
									className="w-full font-mono text-xs"
									title="Center latitude of the delivery zone."
								/>
							</div>
							<div>
								<div className="flex items-center gap-1.5 mb-1.5">
									<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
										Longitude
									</label>
									<InfoTooltip content="Geographic center point longitude. Click the map to update automatically.">
										<FontAwesomeIcon icon={faCircleInfo} className="text-[10px] text-slate-300 hover:text-primary transition-colors cursor-help" />
									</InfoTooltip>
								</div>
								<B.Input
									{...register("longitude", {
										required: true,
										valueAsNumber: true,
									})}
									type="number"
									step="any"
									className="w-full font-mono text-xs"
									title="Center longitude of the delivery zone."
								/>
							</div>
						</div>

						<div>
							<div className="flex items-center gap-1.5 mb-1.5">
								<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block">
									Purok Scope (Radius in Meters)
								</label>
								<InfoTooltip content="Defines the coverage area. Orders within this radius from the center point will use this fee.">
									<FontAwesomeIcon icon={faCircleInfo} className="text-[10px] text-slate-300 hover:text-primary transition-colors cursor-help" />
								</InfoTooltip>
							</div>
							<div className="flex items-center gap-4">
								<B.Input
									{...register("radius_meters", { valueAsNumber: true })}
									type="number"
									placeholder="500"
									className="flex-1 font-mono text-xs"
									title="The radius in meters that this delivery rate covers from the center point."
								/>
								<span className="text-[10px] font-black text-slate-400 uppercase">
									Meters
								</span>
							</div>
							<p className="mt-1.5 text-[9px] text-slate-400 font-medium italic">
								Defines the heat-map visualization and coverage radius for this
								area.
							</p>
						</div>
					</div>
				</div>

				<div className="pt-4 flex gap-3">
					<B.Button
						type="submit"
						variant="primary"
						className="flex-1 uppercase tracking-widest font-black text-[11px]"
						disabled={isCreating || isUpdating}
					>
						{isCreating || isUpdating
							? "Saving..."
							: fee
								? "Update Rate"
								: "Create Rate"}
					</B.Button>
					<B.Button
						type="button"
						variant="secondary"
						onClick={onClose}
						className="flex-1 uppercase tracking-widest font-black text-[11px]"
					>
						Cancel
					</B.Button>
				</div>
			</form>
		</RightDrawer>
	);
}
