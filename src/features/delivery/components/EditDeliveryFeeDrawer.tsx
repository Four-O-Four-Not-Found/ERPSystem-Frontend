import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import * as B from "../../../core/styles/BaseComponents.styles";
import { DeliveryFee, useCreateDeliveryFeeMutation, useUpdateDeliveryFeeMutation } from "../api/deliveryFeeApi";
import { toast } from "sonner";

interface EditDeliveryFeeDrawerProps {
	fee: DeliveryFee | null;
	isOpen: boolean;
	onClose: () => void;
}

export default function EditDeliveryFeeDrawer({ fee, isOpen, onClose }: EditDeliveryFeeDrawerProps) {
	const { register, handleSubmit, reset, setValue } = useForm<Partial<DeliveryFee>>();
	const [createFee, { isLoading: isCreating }] = useCreateDeliveryFeeMutation();
	const [updateFee, { isLoading: isUpdating }] = useUpdateDeliveryFeeMutation();

	useEffect(() => {
		if (fee) {
			reset({
				barangay: fee.barangay,
				purok: fee.purok,
				fee: fee.fee,
				latitude: fee.latitude,
				longitude: fee.longitude,
			});
		} else {
			reset({
				barangay: "",
				purok: "",
				fee: 0,
				latitude: 0,
				longitude: 0,
			});
		}
	}, [fee, reset]);

	const onSubmit = async (data: Partial<DeliveryFee>) => {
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
				<div className="space-y-4">
					<div>
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
							Barangay
						</label>
						<B.Input
							{...register("barangay", { required: true })}
							placeholder="e.g. Bolinawan"
							className="w-full"
						/>
					</div>

					<div>
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
							Purok / Zone
						</label>
						<B.Input
							{...register("purok")}
							placeholder="e.g. Purok 1 (Optional)"
							className="w-full"
						/>
					</div>

					<div>
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
							Fee (₱)
						</label>
						<B.Input
							{...register("fee", { required: true, valueAsNumber: true })}
							type="number"
							step="0.01"
							placeholder="0.00"
							className="w-full font-mono"
						/>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
								Latitude
							</label>
							<B.Input
								{...register("latitude", { required: true, valueAsNumber: true })}
								type="number"
								step="0.000001"
								placeholder="10.000000"
								className="w-full font-mono"
							/>
						</div>
						<div>
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">
								Longitude
							</label>
							<B.Input
								{...register("longitude", { required: true, valueAsNumber: true })}
								type="number"
								step="0.000001"
								placeholder="123.000000"
								className="w-full font-mono"
							/>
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
						{isCreating || isUpdating ? "Saving..." : fee ? "Update Rate" : "Create Rate"}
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
