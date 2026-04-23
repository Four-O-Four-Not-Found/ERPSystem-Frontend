import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import RestockModal from "../components/RestockModal";
import { formatCurrencyValue } from "../../../app/components/ui/utils";
import CSVImporter from "../../../app/components/ui/CSVImporter";
import { ProductView, Warehouse } from "../../../core/types/inventory";
import WarehouseLocationSearch from "./WarehouseLocationSearch";
import WarehouseMap from "./WarehouseMap";

interface InventoryModalsProps {
	// Product Modal
	isProductModalOpen: boolean;
	setIsProductModalOpen: (b: boolean) => void;
	productForm: any;
	setProductForm: (f: any) => void;
	editingTarget: boolean | any;
	handleSaveProduct: () => void;
	warehouses: Warehouse[];
	catalogProducts: ProductView[];

	// Warehouse Modal
	isWarehouseModalOpen: boolean;
	setIsWarehouseModalOpen: (b: boolean) => void;
	warehouseForm: Partial<Warehouse>;
	setWarehouseForm: (form: Partial<Warehouse>) => void;
	handleSaveWarehouse: () => Promise<void>;
	managerOptions: Array<{ id: string | number; name: string }>;

	// Restock Modal
	isRestockModalOpen: boolean;
	setIsRestockModalOpen: (b: boolean) => void;
	restockTarget: ProductView | null;
	suppliers: any[];
	handleRestock: (r: any) => void;

	// CSV Modal
	isProductImportOpen: boolean;
	setIsProductImportOpen: (b: boolean) => void;
	handleProductCsvUpload: (file: File) => Promise<void>;
	isUploadingProducts: boolean;
}

export default function InventoryModals({
	isProductModalOpen,
	setIsProductModalOpen,
	productForm,
	setProductForm,
	editingTarget,
	handleSaveProduct,
	warehouses,
	catalogProducts,
	isWarehouseModalOpen,
	setIsWarehouseModalOpen,
	warehouseForm,
	setWarehouseForm,
	handleSaveWarehouse,
	managerOptions,
	isRestockModalOpen,
	setIsRestockModalOpen,
	restockTarget,
	suppliers,
	handleRestock,
	isProductImportOpen,
	setIsProductImportOpen,
	handleProductCsvUpload,
	isUploadingProducts,
}: InventoryModalsProps) {
	return (
		<>
			{/* Product Modal */}
			<RightDrawer
				isOpen={isProductModalOpen}
				onClose={() => setIsProductModalOpen(false)}
				title={
					productForm.product_id
						? "Sync Resource Registry"
						: "Initialize Resource Entry"
				}
				description="Register or modify high-priority assets in the global distributed ledger."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsProductModalOpen(false)}
							className="flex-1"
						>
							Abort Sync
						</B.Button>
						<B.Button
							variant="primary"
							onClick={handleSaveProduct}
							className="flex-1"
						>
							Commit Specs
						</B.Button>
					</div>
				}
			>
				<div className="space-y-6">
					{!productForm.product_id && (
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Select Existing Resource (Optional)
							</label>
							<select
								className="w-full h-12 px-4 border border-slate-100 rounded-2xl bg-slate-50 text-[11px] font-black uppercase outline-none focus:border-blue-400 transition-colors"
								value={productForm.product_id || ""}
								onChange={(e: any) => {
									const selectedId = e.target.value;
									if (!selectedId) {
										setProductForm({
											...productForm,
											product_id: "",
											product_name: "",
											category: "",
											price: "",
											supplier_id: "",
										});
										return;
									}
									const p = catalogProducts.find(
										(item) => String(item.product_id) === String(selectedId),
									);
									if (p) {
										setProductForm({
											...productForm,
											product_id: String(p.product_id),
											product_name: p.product_name,
											category: p.category,
											price: String(p.price),
											supplier_id: p.supplier_id ? String(p.supplier_id) : "",
										});
									}
								}}
							>
								<option value="">-- Initialize New Resource --</option>
								{catalogProducts.map((p) => (
									<option key={p.product_id} value={p.product_id}>
										{p.product_name} (ID: {p.product_id})
									</option>
								))}
							</select>
						</div>
					)}

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Resource Label (Product Name)
						</label>
						<B.Input
							placeholder="e.g. Industrial Polymer A-12"
							value={productForm.product_name}
							disabled={!!productForm.product_id && !editingTarget}
							onChange={(e: any) =>
								setProductForm({ ...productForm, product_name: e.target.value })
							}
						/>
					</div>

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Select Supplier
						</label>
						<select
							className="w-full h-12 px-4 border border-slate-100 rounded-2xl bg-slate-50 text-[11px] font-black uppercase outline-none focus:border-blue-400 transition-colors"
							value={productForm.supplier_id}
							disabled={!!productForm.product_id && !editingTarget}
							onChange={(e: any) =>
								setProductForm({
									...productForm,
									supplier_id: e.target.value,
								})
							}
						>
							<option value="">Select Supplier</option>
							{suppliers.map((supplier) => (
								<option key={supplier.supplier_id} value={supplier.supplier_id}>
									{supplier.supplier_name} (ID: {supplier.supplier_id})
								</option>
							))}
						</select>
					</div>

					<div className="grid grid-cols-1">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Unit Appraisal (Price)
							</label>
							<B.Input
								type="text"
								placeholder="₱0.00"
								value={productForm.price || ""}
								disabled={!!productForm.product_id && !editingTarget}
								onChange={(e: any) =>
									setProductForm({
										...productForm,
										price: formatCurrencyValue(e.target.value),
									})
								}
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Init Quantity
							</label>
							<B.Input
								type="number"
								placeholder="0"
								value={productForm.stocks}
								onChange={(e: any) =>
									setProductForm({ ...productForm, stocks: e.target.value })
								}
							/>
						</div>
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Storage Capacity
							</label>
							<B.Input
								type="number"
								placeholder="100"
								value={productForm.capacity}
								onChange={(e: any) =>
									setProductForm({ ...productForm, capacity: e.target.value })
								}
							/>
						</div>
					</div>

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Assigned Warehouse
						</label>
						<div className="p-4 bg-slate-100/80 rounded-2xl border border-slate-200">
							<p className="text-[11px] font-black uppercase text-slate-600">
								Warehouse ID: {productForm.warehouse_id || "NOT_SET"}
							</p>
							<p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
								Context locked to the warehouse node you clicked.
							</p>
						</div>
					</div>
				</div>
			</RightDrawer>

			{/* Warehouse Modal */}
			<RightDrawer
				isOpen={isWarehouseModalOpen}
				onClose={() => setIsWarehouseModalOpen(false)}
				title={
					warehouseForm.warehouse_id
						? "Config Operations Node"
						: "Initialize New Node"
				}
				description="Configure localized warehouse metadata and operational status."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsWarehouseModalOpen(false)}
							className="flex-1"
						>
							Discard
						</B.Button>
						<B.Button
							variant="primary"
							onClick={handleSaveWarehouse}
							className="flex-1"
						>
							Sync Hub
						</B.Button>
					</div>
				}
			>
				<div className="space-y-6">
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Node Name
						</label>
						<B.Input
							placeholder="e.g. Cebu Central Distribution"
							value={warehouseForm.warehouse_name}
							onChange={(e: any) =>
								setWarehouseForm({
									...warehouseForm,
									warehouse_name: e.target.value,
								})
							}
						/>
					</div>

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Search & Map Location
						</label>
						<WarehouseLocationSearch
							value={warehouseForm.location_address || ""}
							onSelect={(address, lat, lon) => {
								setWarehouseForm({
									...warehouseForm,
									location_address: address,
									latitude: lat,
									longitude: lon,
								});
							}}
							placeholder="Type to search operations node location..."
						/>
					</div>

					<WarehouseMap
						lat={(warehouseForm as any).latitude || 14.5995}
						lon={(warehouseForm as any).longitude || 120.9842}
						onLocationSelect={(lat, lon) => {
							setWarehouseForm({
								...warehouseForm,
								latitude: lat.toString(),
								longitude: lon.toString(),
							});
						}}
					/>

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Assigned Inventory Manager
						</label>
						<select
							className="w-full h-12 px-4 border border-slate-100 rounded-2xl bg-slate-50 text-[11px] font-black uppercase outline-none focus:border-blue-400 transition-colors"
							value={warehouseForm.manager_id || ""}
							onChange={(e: any) =>
								setWarehouseForm({
									...warehouseForm,
									manager_id: e.target.value || null,
								})
							}
						>
							<option value="">Select a Manager</option>
							{managerOptions.length === 0 ? (
								<option disabled>No Inventory Managers found</option>
							) : (
								managerOptions.map((manager) => (
									<option key={manager.id} value={manager.id}>
										{manager.name}
									</option>
								))
							)}
						</select>
					</div>

					<div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between">
						<div>
							<p className="text-[10px] font-black uppercase tracking-widest text-slate-900">
								Operational Status
							</p>
							<p className="text-[9px] font-bold text-slate-400">
								Enable/Disable resource flux for this node.
							</p>
						</div>
						<div
							onClick={() =>
								setWarehouseForm({
									...warehouseForm,
									is_active: !warehouseForm.is_active,
								})
							}
							className={`h-6 w-11 rounded-full p-1 cursor-pointer transition-colors ${warehouseForm.is_active ? "bg-blue-600" : "bg-slate-300"}`}
						>
							<div
								className={`h-4 w-4 rounded-full bg-white transition-transform ${warehouseForm.is_active ? "translate-x-5" : "translate-x-0"}`}
							/>
						</div>
					</div>
				</div>
			</RightDrawer>

			{/* Restock Modal */}
			{isRestockModalOpen && restockTarget && (
				<RestockModal
					product={restockTarget}
					suppliers={suppliers}
					onClose={() => setIsRestockModalOpen(false)}
					onSubmit={handleRestock}
				/>
			)}

			{/* CSV Import Modal */}
			<CSVImporter
				isOpen={isProductImportOpen}
				onClose={() => setIsProductImportOpen(false)}
				onUpload={handleProductCsvUpload}
				title="Import Product Catalog"
				description="Required Columns: product_name (or name), category, unit_of_measure, price. Optional: warehouse_id, stocks, capacity."
				isUploading={isUploadingProducts}
			/>
		</>
	);
}
