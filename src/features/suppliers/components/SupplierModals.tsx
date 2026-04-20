import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import { formatPhoneNumber } from "../../../app/components/ui/utils";

interface SupplierModalsProps {
	isSupplierModalOpen: boolean;
	setIsSupplierModalOpen: (b: boolean) => void;
	supplierForm: any;
	setSupplierForm: (f: any) => void;
	handleSaveSupplier: () => void;
}

export default function SupplierModals({
	isSupplierModalOpen,
	setIsSupplierModalOpen,
	supplierForm,
	setSupplierForm,
	handleSaveSupplier,
}: SupplierModalsProps) {
	return (
		<RightDrawer
			isOpen={isSupplierModalOpen}
			onClose={() => setIsSupplierModalOpen(false)}
			title={
				supplierForm.supplier_id ? "Edit Vendor Profile" : "Register Vendor"
			}
			description="Configure strategic vendor operational details."
			footer={
				<div className="flex gap-3">
					<B.Button
						variant="secondary"
						onClick={() => setIsSupplierModalOpen(false)}
						className="flex-1"
					>
						Cancel
					</B.Button>
					<B.Button
						variant="primary"
						onClick={handleSaveSupplier}
						className="flex-1"
					>
						Confirm Configuration
					</B.Button>
				</div>
			}
		>
			<div className="space-y-6">
				<div className="space-y-2">
					<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
						Vendor Entity Name
					</label>
					<B.Input
						placeholder="e.g. Apex Industrial Supplies"
						value={supplierForm.supplier_name || ""}
						onChange={(e: any) =>
							setSupplierForm({
								...supplierForm,
								supplier_name: e.target.value,
							})
						}
					/>
				</div>
				<div className="space-y-2">
					<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
						Contact Focal Point
					</label>
					<B.Input
						placeholder="e.g. Jane Doe"
						value={supplierForm.contact_person || ""}
						onChange={(e: any) =>
							setSupplierForm({
								...supplierForm,
								contact_person: e.target.value,
							})
						}
					/>
				</div>
				<div className="grid grid-cols-2 gap-4">
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Comms Line (Phone)
						</label>
						<B.Input
							placeholder="+63 912 345 6789"
							value={supplierForm.phone_number || ""}
							onChange={(e: any) =>
								setSupplierForm({
									...supplierForm,
									phone_number: formatPhoneNumber(e.target.value),
								})
							}
						/>
					</div>
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Digital Comms (Email)
						</label>
						<B.Input
							placeholder="contact@apex.com"
							value={supplierForm.email || ""}
							onChange={(e: any) =>
								setSupplierForm({ ...supplierForm, email: e.target.value })
							}
						/>
					</div>
				</div>
			</div>
		</RightDrawer>
	);
}
