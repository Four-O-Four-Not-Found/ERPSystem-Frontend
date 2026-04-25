import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import RestockModal from "../components/RestockModal";
import { formatCurrencyValue } from "../../../app/components/ui/utils";
import CSVImporter from "../../../app/components/ui/CSVImporter";
import { ProductView, Warehouse } from "../../../core/types/inventory";
import WarehouseLocationSearch from "./WarehouseLocationSearch";
import WarehouseMap from "./WarehouseMap";
import { CategoryCombobox } from "./CategoryCombobox";

interface InventoryModalsProps {
	// Product Modal
	isProductModalOpen: boolean;
	setIsProductModalOpen: (b: boolean) => void;
	productForm: any;
	setProductForm: (f: any) => void;
	editingTarget: boolean | any;
	handleSaveProduct: () => void;
	warehouses: Warehouse[];
	catalogProducts: any[];

	// Warehouse Modal
	isWarehouseModalOpen: boolean;
	setIsWarehouseModalOpen: (b: boolean) => void;
	warehouseForm: Partial<Warehouse>;
	setWarehouseForm: (form: Partial<Warehouse>) => void;
	handleSaveWarehouse: () => Promise<void>;
	managerOptions: Array<{ id: string; name: string }>;

	// Restock Modal
	isRestockModalOpen: boolean;
	setIsRestockModalOpen: (b: boolean) => void;
	restockTarget: ProductView | null;
	suppliers: any[];
	handleRestock: (data: {
		supplierId: string;
		quantity: number;
		unitCost: number;
		warehouseId?: string;
		notes?: string;
		scheduledDate?: string;
		paymentMethod?: number;
	}) => void;

	// CSV Modal
	isProductImportOpen: boolean;
	setIsProductImportOpen: (b: boolean) => void;
	handleProductCsvUpload: (file: File) => Promise<void>;
	isUploadingProducts: boolean;

	// Inventory Creation Modal
	isInventoryModalOpen: boolean;
	setIsInventoryModalOpen: (b: boolean) => void;
	inventoryForm: any;
	setInventoryForm: (f: any) => void;
	handleSaveInventory: () => void;
	isAdmin: boolean;
	existingCategories: string[];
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
	isInventoryModalOpen,
	setIsInventoryModalOpen,
	inventoryForm,
	setInventoryForm,
	handleSaveInventory,
	isAdmin,
	existingCategories,
}: InventoryModalsProps) {
	return (
		<>
			{/* Product Modal */}
			<RightDrawer
				isOpen={isProductModalOpen}
				onClose={() => setIsProductModalOpen(false)}
				title={productForm.product_id ? "Update" : "Add"}
				description="Register or modify high-priority assets in the global distributed ledger."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsProductModalOpen(false)}
							className="flex-1"
						>
							Close
						</B.Button>
						<B.Button
							variant="primary"
							onClick={handleSaveProduct}
							className="flex-1"
						>
							{productForm.product_id ? "Update" : "Add"}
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
											cost_price: String(p.cost_price || 0),
											description: p.description || "",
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
							Product Name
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

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Category
							</label>
							<CategoryCombobox
								value={productForm.category}
								onChange={(val) =>
									setProductForm({ ...productForm, category: val })
								}
								existingCategories={existingCategories}
								disabled={!!productForm.product_id && !editingTarget}
							/>
						</div>
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Unit of Measure
							</label>
							<B.Input
								placeholder="e.g. kg, pc, box"
								value={productForm.unit_of_measure}
								disabled={!!productForm.product_id && !editingTarget}
								onChange={(e: any) =>
									setProductForm({
										...productForm,
										unit_of_measure: e.target.value,
									})
								}
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Cost Price
							</label>
							<B.Input
								type="text"
								placeholder="₱0.00"
								value={productForm.cost_price || ""}
								disabled={!!productForm.product_id && !editingTarget}
								onChange={(e: any) =>
									setProductForm({
										...productForm,
										cost_price: formatCurrencyValue(e.target.value),
									})
								}
							/>
						</div>
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Selling Price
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

					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Description
						</label>
						<textarea
							className="w-full h-32 p-4 border border-slate-100 rounded-2xl bg-slate-50 text-[11px] font-black uppercase outline-none focus:border-blue-400 transition-colors resize-none"
							placeholder="Detailed resource description and specifications..."
							value={productForm.description || ""}
							disabled={!!productForm.product_id && !editingTarget}
							onChange={(e: any) =>
								setProductForm({ ...productForm, description: e.target.value })
							}
						/>
					</div>
				</div>
			</RightDrawer>

			{/* Warehouse Modal */}
			<RightDrawer
				isOpen={isWarehouseModalOpen}
				onClose={() => setIsWarehouseModalOpen(false)}
				title={warehouseForm.warehouse_id ? "Update" : "Add"}
				description="Configure localized warehouse metadata and operational status."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsWarehouseModalOpen(false)}
							className="flex-1"
						>
							Close
						</B.Button>
						<B.Button
							variant="primary"
							onClick={handleSaveWarehouse}
							className="flex-1"
						>
							{warehouseForm.warehouse_id ? "Update" : "Add"}
						</B.Button>
					</div>
				}
			>
				<div className="space-y-6">
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Warehouse Name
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
							placeholder="Type to search operations warehouse location..."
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
								Enable/Disable resource flux for this warehouse.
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
					isAdmin={isAdmin}
				/>
			)}

			{/* CSV Import Modal */}
			<CSVImporter
				isOpen={isProductImportOpen}
				onClose={() => setIsProductImportOpen(false)}
				onUpload={handleProductCsvUpload}
				title="Import Product Catalog"
				description="Required Columns: name, category, price, cost_price, unit_of_measure. Optional: description."
				isUploading={isUploadingProducts}
			/>

			{/* Inventory Creation Modal */}
			<RightDrawer
				isOpen={isInventoryModalOpen}
				onClose={() => setIsInventoryModalOpen(false)}
				title="Add"
				description="Directly initialize stock for an existing resource at this operations warehouse."
				footer={
					<div className="flex gap-3">
						<B.Button
							variant="secondary"
							onClick={() => setIsInventoryModalOpen(false)}
							className="flex-1"
						>
							Close
						</B.Button>
						<B.Button
							variant="primary"
							onClick={handleSaveInventory}
							className="flex-1"
						>
							Add
						</B.Button>
					</div>
				}
			>
				<div className="space-y-6">
					<div className="space-y-2">
						<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
							Select Resource
						</label>
						<select
							className="w-full h-12 px-4 border border-slate-100 rounded-2xl bg-slate-50 text-[11px] font-black uppercase outline-none focus:border-blue-400 transition-colors"
							value={inventoryForm.productId}
							onChange={(e) =>
								setInventoryForm({
									...inventoryForm,
									productId: e.target.value,
								})
							}
						>
							<option value="">-- Choose Product --</option>
							{catalogProducts.map((p) => (
								<option key={p.product_id} value={p.product_id}>
									{p.product_name}
								</option>
							))}
						</select>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Initial Quantity
							</label>
							<B.Input
								type="number"
								placeholder="0"
								value={inventoryForm.quantity}
								disabled={isAdmin}
								onChange={(e: any) =>
									setInventoryForm({
										...inventoryForm,
										quantity: Number(e.target.value),
									})
								}
							/>
						</div>
						<div className="space-y-2">
							<label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
								Warehouse Capacity
							</label>
							<B.Input
								type="number"
								placeholder="100"
								value={inventoryForm.capacity}
								disabled={!isAdmin}
								onChange={(e: any) =>
									setInventoryForm({
										...inventoryForm,
										capacity: Number(e.target.value),
									})
								}
							/>
						</div>
					</div>
				</div>
			</RightDrawer>
		</>
	);
}
