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
			inventory_id: string;
			product_id: string;
			warehouse_id: string;
			quantity: number;
			capacity: number;
			location_aisle?: string;
			stock_minimum?: number;
			warehouse?: {
				warehouse_id: string;
				warehouse_name: string;
			};
		};
		selected_warehouse_id?: string;
	};
	suppliers: Supplier[];
	onClose: () => void;
	onSubmit: (data: {
		supplierId: string;
		quantity: number;
		unitCost: number;
		warehouseId?: string;
		notes?: string;
		targetDate?: string;
		paymentMethod?: number;
	}) => void;
	isAdmin?: boolean;
}

export default function RestockModal({
	product,
	suppliers,
	onClose,
	onSubmit,
	isAdmin,
}: RestockModalProps) {
	const inventory = product.inventory;

	const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
		product.supplier_id ? String(product.supplier_id) : "",
	);
	const [quantity, setQuantity] = useState<string>("100");
	const [unitCost, setUnitCost] = useState<string>(
		(product.cost_price || 0).toFixed(2),
	);
	const [notes, setNotes] = useState<string>("");
	const [targetDate, setTargetDate] = useState<string>("");
	const [paymentMethod, setPaymentMethod] = useState<string>("0"); // Default to Cash (0)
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
			paymentMethod: Number(paymentMethod),
		});
	};

	return (
		<div className="fixed inset-0 z-[2000] flex items-end justify-center bg-slate-900/40 p-2 backdrop-blur-sm animate-in fade-in duration-300 sm:items-center sm:p-3">
			<div className="w-full max-w-4xl animate-in zoom-in-95 duration-300 rounded-t-[1.25rem] bg-white dark:bg-slate-900 p-4 shadow-2xl shadow-slate-200/50 dark:shadow-none sm:rounded-[1.25rem] sm:p-5">
				<div className="mb-4 flex items-center justify-between sm:mb-5">
					<div className="flex items-center gap-3">
						<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
							<FontAwesomeIcon
								icon={faBagShopping}
								style={{ fontSize: "18px" }}
							/>
						</div>
						<div>
							<h2 className="text-sm font-black leading-none text-slate-900 dark:text-white sm:text-base">
								Create Request Order
							</h2>
							<p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-slate-400 sm:text-[10px]">
								Submit for Admin Approval
							</p>
						</div>
					</div>
					<button
						onClick={onClose}
						className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-900"
					>
						<FontAwesomeIcon icon={faXmark} style={{ fontSize: "16px" }} />
					</button>
				</div>

				<div className="mb-4 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 sm:mb-5 sm:p-4">
					<div className="flex items-center justify-between gap-3">
						<div className="min-w-0">
							<h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
								{product.product_name}
							</h3>
							<div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">
								<span>{product.category}</span>
								<span>•</span>
								<span>{product.stocks} units in stock</span>
							</div>
						</div>
						{inventory && (
							<div className="flex shrink-0 flex-col items-end gap-1">
								<div className="flex flex-wrap justify-end gap-2 text-[9px] font-black uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
									<span className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1">
										{inventory.quantity} / {inventory.capacity} Available
									</span>
								</div>
								{inventory.warehouse?.warehouse_name && (
									<p className="text-[10px] font-bold text-emerald-700/80 dark:text-emerald-400/80">
										{inventory.warehouse.warehouse_name}
									</p>
								)}
							</div>
						)}
					</div>
				</div>

				<form onSubmit={handleSubmit}>
					<div className="grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
						<div className="space-y-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 sm:p-4">
							<div className="space-y-1">
								<label className="ml-1 block text-[10px] font-black uppercase tracking-widest text-slate-400">
									Inventory Source
								</label>
								{inventory ? (
									<div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2 text-slate-700 dark:text-slate-300">
										<div className="flex flex-wrap items-center gap-2 text-[9px] font-black uppercase tracking-[0.14em]">
											<span className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1">
												Capacity: {inventory.capacity} {product.unit_of_measure}
											</span>
										</div>
										{inventory.warehouse?.warehouse_name && (
											<p className="mt-1 text-[10px] font-bold text-emerald-700/80 dark:text-emerald-400/80">
												{inventory.warehouse.warehouse_name}
											</p>
										)}
										<p className="mt-1 text-[10px] font-black uppercase tracking-[0.14em]">
											{inventory.quantity} available, capacity{" "}
											{inventory.capacity}
										</p>
									</div>
								) : (
									<p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-600">
										No inventory record is linked to this product.
									</p>
								)}
							</div>

							<div className="rounded-lg border border-blue-500/20 bg-blue-600 p-3 text-white shadow-lg shadow-blue-200/50">
								<div className="flex items-center justify-between gap-3">
									<div className="flex items-center gap-2">
										<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
											<FontAwesomeIcon
												icon={faCalculator}
												style={{ fontSize: "16px" }}
											/>
										</div>
										<div>
											<p className="text-[9px] font-bold uppercase tracking-widest text-white/60">
												Procurement Value
											</p>
											<p className="text-base font-black text-white">
												&#8369;{" "}
												{totalCost.toLocaleString(undefined, {
													minimumFractionDigits: 2,
												})}
											</p>
										</div>
									</div>
									<div className="text-right">
										<p className="text-[9px] font-bold uppercase tracking-widest text-white/60">
											Flow Type
										</p>
										<div className="mt-0.5 flex items-center gap-1 text-[10px] font-black uppercase tracking-widest">
											<FontAwesomeIcon
												icon={faCalculator}
												style={{ fontSize: "12px" }}
											/>
											<span>Admin Auto-Approve</span>
										</div>
									</div>
								</div>
							</div>
						</div>

						<div className="space-y-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4">
							<div className="space-y-2">
								<div className="flex items-center gap-1.5 mb-1.5 ml-1">
									<label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">
										Select Target Supplier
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
											className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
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
											className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-10 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5"
										/>
										<button
											type="button"
											onClick={() =>
												setShowSupplierDropdown(!showSupplierDropdown)
											}
											className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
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
											<div className="absolute top-full left-0 right-0 z-[2002] mt-1 max-h-[200px] overflow-auto rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 custom-scrollbar">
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
															className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
														>
															<div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 font-black text-[10px]">
																{s.supplier_name.charAt(0).toUpperCase()}
															</div>
															<div>
																<p className="text-xs font-bold text-slate-900 dark:text-white">
																	{s.supplier_name}
																</p>
																<p className="text-[9px] font-medium text-slate-400 uppercase tracking-wider">
																	{s.email ||
																		s.phone_number ||
																		"Contact Supplier"}
																</p>
															</div>
														</button>
													))
												) : (
													<div className="px-4 py-3 text-center">
														<p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
															No suppliers found
														</p>
													</div>
												)}
											</div>
										</>
									)}
								</div>
							</div>

							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<div className="space-y-2">
									<div className="flex items-center gap-1.5 mb-1.5 ml-1">
										<label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">
											Requested Quantity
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
										className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5 placeholder:text-slate-300"
										required
										min="1"
									/>
								</div>
								<div className="space-y-2">
									<div className="flex items-center gap-1.5 mb-1.5 ml-1">
										<label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">
											Unit Cost
										</label>
										<InfoTooltip content="The price per unit agreed upon with the supplier.">
											<FontAwesomeIcon
												icon={faCircleInfo}
												className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
											/>
										</InfoTooltip>
									</div>
									<div className="relative">
										<span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
											&#8369;
										</span>
										<input
											type="number"
											step="0.01"
											value={unitCost}
											onChange={(e) => setUnitCost(e.target.value)}
											className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-8 pr-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5 placeholder:text-slate-300"
											required
										/>
									</div>
								</div>
							</div>

							<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<div className="space-y-2">
									<div className="flex items-center gap-1.5 mb-1.5 ml-1">
										<label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">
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
										className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5"
										required
									/>
								</div>
								<div className="space-y-2">
									<label className="ml-1 block text-[10px] font-black uppercase tracking-widest text-slate-400">
										Payment Method
									</label>
									<select
										value={paymentMethod}
										onChange={(e) => setPaymentMethod(e.target.value)}
										disabled={!isAdmin}
										className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5 disabled:bg-slate-50 dark:disabled:bg-slate-800/50 disabled:text-slate-400"
										required
									>
										<option value="0">Cash</option>
										<option value="3">Credit</option>
										<option value="1">Card</option>
										<option value="2">Online</option>
									</select>
								</div>
							</div>

							<div className="space-y-2">
								<div className="flex items-center gap-1.5 mb-1.5 ml-1">
									<label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">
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
									placeholder="Optional notes for the PO"
									className="min-h-[80px] w-full resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/5"
								/>
							</div>

							<button
								type="submit"
								disabled={!inventory}
								className="w-full rounded-lg bg-slate-900 dark:bg-blue-600 py-3 text-sm font-black text-white shadow-lg shadow-slate-200 dark:shadow-none transition-all hover:-translate-y-0.5 hover:bg-slate-800 dark:hover:bg-blue-500 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0"
							>
								Add
							</button>
						</div>
					</div>
				</form>
			</div>
		</div>
	);
}
