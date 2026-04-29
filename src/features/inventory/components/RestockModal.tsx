import React, { useEffect, useState, useMemo } from "react";
import {
	faXmark,
	faBagShopping,
	faCalculator,
	faMagnifyingGlass,
	faChevronDown,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { ProductView } from "../../../core/types/inventory";
import { Supplier } from "../../../core/types/supplier";
import { InfoTooltip } from "../../../app/components/ui/tooltip";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";

interface RestockModalProps {
	product: ProductView & {
		inventory?: {
			inventory_id: string | number;
			product_id: string | number;
			warehouse_id: string | number;
			quantity: number;
			capacity: number;
			location_aisle?: string;
			stock_minimum?: number;
			warehouse?: {
				warehouse_id: string | number;
				warehouse_name: string;
			};
		};
		selected_warehouse_id?: string | number;
	};
	suppliers: Supplier[];
	onClose: () => void;
	onSubmit: (data: {
		supplierId: string;
		quantity: number;
		unitCost: number;
		warehouseId?: string | number;
		notes?: string;
		targetDate?: string;
	}) => void;
}

export default function RestockModal({
	product,
	suppliers,
	onClose,
	onSubmit,
}: RestockModalProps) {
	const inventory = product.inventory;

	const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
		product.supplier_id ? String(product.supplier_id) : "",
	);
	const [quantity, setQuantity] = useState<string>("100");
	const [unitCost, setUnitCost] = useState<string>(
		(
			product.cost_price ||
			(product as any).costPrice ||
			(product as any).CostPrice ||
			(product as any).unit_price ||
			(product as any).UnitPrice ||
			product.price ||
			0
		).toFixed(2),
	);
	const [notes, setNotes] = useState<string>("");
	const [targetDate, setTargetDate] = useState<string>("");
	const [supplierSearch, setSupplierSearch] = useState("");
	const [showSupplierDropdown, setShowSupplierDropdown] = useState(false);

	const filteredSuppliers = useMemo(() => {
		if (!supplierSearch) return suppliers;
		return suppliers.filter((s) =>
			s.supplier_name.toLowerCase().includes(supplierSearch.toLowerCase()),
		);
	}, [supplierSearch, suppliers]);

	const selectedSupplier = suppliers.find(
		(s) => String(s.supplier_id) === String(selectedSupplierId),
	);

	useEffect(() => {
		if (selectedSupplier) {
			setSupplierSearch(selectedSupplier.supplier_name);
		}
	}, [selectedSupplierId, suppliers]);

	useEffect(() => {
		setSelectedSupplierId(
			product.supplier_id ? String(product.supplier_id) : "",
		);
	}, [product.supplier_id]);

	const totalCost = Number(quantity) * Number(unitCost);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedSupplierId || !quantity || !unitCost || !targetDate) return;
		if (!inventory) return;

		onSubmit({
			supplierId: selectedSupplierId,
			quantity: Number(quantity),
			unitCost: Number(unitCost),
			warehouseId: inventory.warehouse_id,
			notes,
			targetDate: targetDate,
		});
	};

	return (
		<div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-in fade-in duration-300">
			<div className="w-full max-w-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-300 rounded-[1.5rem] bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
				{/* Header */}
				<div className="flex-none border-b border-slate-100 dark:border-slate-800 p-4 sm:p-5">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-4 min-w-0">
							<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-900/20">
								<FontAwesomeIcon
									icon={faBagShopping}
									style={{ fontSize: "18px" }}
								/>
							</div>
							<div className="min-w-0">
								<h2 className="text-lg font-black leading-none text-slate-900 dark:text-white truncate">
									Create Request Order
								</h2>
								<p className="mt-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 truncate">
									Submit for Admin Approval
								</p>
							</div>
						</div>
						<button
							onClick={onClose}
							className="rounded-xl p-2.5 text-slate-400 transition-all hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
						>
							<FontAwesomeIcon icon={faXmark} style={{ fontSize: "20px" }} />
						</button>
					</div>
				</div>

				{/* Scrollable Content */}
				<div className="flex-1 overflow-y-auto p-4 sm:p-5 custom-scrollbar">
					{/* Product Summary Mini-Banner */}
					<div className="mb-6 flex items-center justify-between rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4">
						<div className="min-w-0">
							<h3 className="truncate text-base font-black text-slate-900 dark:text-white">
								{product.product_name}
							</h3>
							<div className="mt-1 flex items-center gap-2.5 text-[10px] font-black uppercase tracking-widest text-slate-400">
								<span className="text-blue-600 dark:text-blue-400">
									{product.category}
								</span>
								<span className="h-1 w-1 rounded-full bg-slate-200 dark:bg-slate-700" />
								<span>
									{product.stocks} {product.unit_of_measure} in stock
								</span>
							</div>
						</div>
						{inventory && (
							<div className="hidden shrink-0 items-center gap-3 sm:flex">
								<div className="text-right">
									<p className="text-[9px] font-black uppercase tracking-widest text-slate-400">
										Warehouse Capacity
									</p>
									<p className="mt-0.5 text-xs font-black text-emerald-600 dark:text-emerald-400">
										{inventory.quantity} / {inventory.capacity}
									</p>
								</div>
							</div>
						)}
					</div>

					<form onSubmit={handleSubmit} className="space-y-6">
						<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
							{/* Supplier Selection - Full Width */}
							<div className="space-y-2.5 sm:col-span-2">
								<div className="flex items-center gap-2 ml-1">
									<label className="block text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
										Target Supplier
									</label>
									<InfoTooltip content="The vendor that will fulfill this restock request.">
										<FontAwesomeIcon
											icon={faCircleInfo}
											className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
										/>
									</InfoTooltip>
								</div>
								<div className="relative">
									<div className="relative">
										<FontAwesomeIcon
											icon={faMagnifyingGlass}
											style={{ fontSize: "14px" }}
											className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
										/>
										<input
											type="text"
											value={supplierSearch}
											onChange={(e) => {
												setSupplierSearch(e.target.value);
												setShowSupplierDropdown(true);
											}}
											onFocus={() => setShowSupplierDropdown(true)}
											placeholder="Search supplier..."
											className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-11 pr-12 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all focus:border-blue-400 focus:ring-4 focus:ring-blue-400/5 dark:focus:ring-blue-400/10"
										/>
										<button
											type="button"
											onClick={() =>
												setShowSupplierDropdown(!showSupplierDropdown)
											}
											className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
										>
											<FontAwesomeIcon
												icon={faChevronDown}
												style={{ fontSize: "16px" }}
											/>
										</button>
									</div>

									{showSupplierDropdown && (
										<>
											<div
												className="fixed inset-0 z-[2001]"
												onClick={() => setShowSupplierDropdown(false)}
											/>
											<div className="absolute top-full left-0 right-0 z-[2002] mt-2 max-h-[220px] overflow-auto rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 custom-scrollbar">
												{filteredSuppliers.length > 0 ? (
													filteredSuppliers.map((s) => (
														<button
															key={s.supplier_id}
															type="button"
															onClick={() => {
																setSelectedSupplierId(String(s.supplier_id));
																setSupplierSearch(s.supplier_name);
																setShowSupplierDropdown(false);
															}}
															className="flex w-full items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
														>
															<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100/50 text-blue-600 font-black text-xs dark:bg-blue-900/40">
																{s.supplier_name.charAt(0).toUpperCase()}
															</div>
															<div className="min-w-0">
																<p className="truncate text-xs font-black text-slate-900 dark:text-white">
																	{s.supplier_name}
																</p>
																<p className="truncate text-[9px] font-bold text-slate-400 uppercase tracking-widest">
																	{s.email || "Contact Supplier"}
																</p>
															</div>
														</button>
													))
												) : (
													<div className="px-4 py-6 text-center">
														<p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
															No suppliers found
														</p>
													</div>
												)}
											</div>
										</>
									)}
								</div>
							</div>

							{/* Quantity */}
							<div className="space-y-2.5">
								<div className="flex items-center gap-2 ml-1">
									<label className="block text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
										Order Quantity
									</label>
									<InfoTooltip content="Total number of units to order from the supplier.">
										<FontAwesomeIcon
											icon={faCircleInfo}
											className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
										/>
									</InfoTooltip>
								</div>
								<input
									type="number"
									value={quantity}
									onChange={(e) => setQuantity(e.target.value)}
									className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all focus:border-blue-400 focus:ring-4 focus:ring-blue-400/5 placeholder:text-slate-300"
									required
									min="1"
								/>
							</div>

							{/* Unit Cost */}
							<div className="space-y-2.5">
								<div className="flex items-center gap-2 ml-1">
									<label className="block text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
										Unit Cost
									</label>
									<InfoTooltip content="Fixed price per unit from the product profile.">
										<FontAwesomeIcon
											icon={faCircleInfo}
											className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
										/>
									</InfoTooltip>
								</div>
								<div className="relative">
									<span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-slate-400">
										₱
									</span>
									<input
										type="number"
										step="0.01"
										value={unitCost}
										disabled
										className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 pl-10 pr-4 py-3 text-sm font-black text-slate-400 dark:text-slate-500 cursor-not-allowed"
										required
									/>
								</div>
							</div>

							{/* Target Date */}
							<div className="space-y-2.5 sm:col-span-2">
								<div className="flex items-center gap-2 ml-1">
									<label className="block text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
										Target Delivery Date
									</label>
									<InfoTooltip content="The expected date when the supplier will deliver the items.">
										<FontAwesomeIcon
											icon={faCircleInfo}
											className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
										/>
									</InfoTooltip>
								</div>
								<input
									type="date"
									value={targetDate}
									onChange={(e) => setTargetDate(e.target.value)}
									className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all focus:border-blue-400 focus:ring-4 focus:ring-blue-400/5"
									required
								/>
							</div>

							{/* Notes */}
							<div className="space-y-2.5 sm:col-span-2">
								<div className="flex items-center gap-2 ml-1">
									<label className="block text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
										Procurement Notes
									</label>
									<InfoTooltip content="Any additional instructions or internal context for this purchase order.">
										<FontAwesomeIcon
											icon={faCircleInfo}
											className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
										/>
									</InfoTooltip>
								</div>
								<textarea
									value={notes}
									onChange={(e) => setNotes(e.target.value)}
									placeholder="Optional notes for the purchase order..."
									className="min-h-[100px] w-full resize-none rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-400/5"
								/>
							</div>
						</div>
					</form>
				</div>

				{/* Footer Summary & Action */}
				<div className="flex-none border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 p-4 sm:p-5">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex items-center gap-4 rounded-2xl bg-blue-600 px-5 py-3 text-white shadow-lg shadow-blue-500/20">
							<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20">
								<FontAwesomeIcon
									icon={faCalculator}
									style={{ fontSize: "16px" }}
								/>
							</div>
							<div>
								<p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/70">
									Procurement Value
								</p>
								<p className="text-lg font-black leading-none">
									₱{" "}
									{totalCost.toLocaleString(undefined, {
										minimumFractionDigits: 2,
									})}
								</p>
							</div>
						</div>

						<button
							type="button"
							onClick={(e) => handleSubmit(e as any)}
							disabled={!inventory}
							className="h-[52px] min-w-[200px] rounded-2xl bg-slate-900 px-8 text-sm font-black text-white shadow-xl shadow-slate-200 dark:shadow-none transition-all hover:-translate-y-0.5 hover:bg-slate-800 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0 dark:bg-blue-600 dark:hover:bg-blue-500"
						>
							Submit Request
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
