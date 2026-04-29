import React, { useState, useMemo, useEffect } from "react";
import {
	faCreditCard,
	faMoneyBill,
	faCircleCheck,
	faWallet,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { cn } from "../../../app/components/ui/utils";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "../../../app/components/ui/dialog";
import { POSPaymentDetails } from "../hooks/usePOSPageV3";
import { InfoTooltip } from "../../../app/components/ui/tooltip";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";

interface PaymentModalV3Props {
	isOpen: boolean;
	onClose: () => void;
	total: number;
	amountGiven: string;
	onAmountGivenChange: (val: string) => void;
	onFinalize: (payment: POSPaymentDetails) => void;
	isLoading?: boolean;
}

export const PaymentModalV3: React.FC<PaymentModalV3Props> = ({
	isOpen,
	onClose,
	total,
	amountGiven,
	onAmountGivenChange,
	onFinalize,
	isLoading = false,
}) => {
	const [method, setMethod] = useState<"cash" | "card" | "online">("cash");

	const denominations = [20, 50, 100, 200, 500, 1000];

	useEffect(() => {
		if (!isOpen) {
			onAmountGivenChange("");
			setMethod("cash");
		}
	}, [isOpen, onAmountGivenChange]);

	const amountGivenValue = useMemo(() => {
		if (method !== "cash") return total;
		const parsed = parseFloat(amountGiven || "0");
		return Number.isFinite(parsed) ? parsed : 0;
	}, [method, amountGiven, total]);

	const change = useMemo(() => {
		const t = parseFloat(amountGiven || "0");
		return Math.max(0, t - total);
	}, [amountGiven, total]);

	const handleDenomination = (val: number) => {
		const current = parseFloat(amountGiven || "0");
		onAmountGivenChange((current + val).toString());
	};

	const handleFinalize = () => {
		onFinalize({
			amountGiven: amountGivenValue,
			changeAmount: change,
			paymentMethod: method === "cash" ? 0 : method === "card" ? 1 : 2,
		});
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-950 sm:max-w-2xl">
				<div className="flex">
					<div className="w-1/2 border-r border-slate-200 bg-white p-6">
						<DialogHeader className="mb-6">
							<DialogTitle className="text-xl font-bold uppercase tracking-tighter text-slate-950">
								Payment Settlement
							</DialogTitle>
						</DialogHeader>

						<div className="space-y-6">
							<div className="flex p-1 bg-slate-100 rounded-xl">
								{(["cash", "card", "online"] as const).map((m) => (
									<button
										key={m}
										onClick={() => setMethod(m)}
										className={cn(
											"flex-1 flex flex-col items-center gap-1 py-3 rounded-lg transition-all",
											method === m
												? "bg-white text-slate-950 shadow-sm"
												: "text-slate-400 hover:text-slate-600",
										)}
									>
										{m === "cash" && (
											<FontAwesomeIcon
												icon={faMoneyBill}
												style={{ fontSize: "20px" }}
											/>
										)}
										{m === "card" && (
											<FontAwesomeIcon
												icon={faCreditCard}
												style={{ fontSize: "20px" }}
											/>
										)}
										{m === "online" && (
											<FontAwesomeIcon
												icon={faWallet}
												style={{ fontSize: "20px" }}
											/>
										)}
										<span className="text-[10px] font-black uppercase tracking-widest">
											{m}
										</span>
									</button>
								))}
							</div>

							{method === "cash" ? (
								<div className="animate-in fade-in slide-in-from-top-2 duration-300">
									<p className="mb-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
										Quick Tender Keys
									</p>
									<div className="grid grid-cols-3 gap-2">
										{denominations.map((d) => (
											<button
												key={d}
												onClick={() => handleDenomination(d)}
												className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-xs font-bold text-slate-950 transition-all hover:border-[#1a4677] hover:bg-[#eef4fb] active:scale-95"
											>
												+₱ {d}
											</button>
										))}
										<button
											onClick={() => onAmountGivenChange("")}
											className="col-span-3 mt-2 rounded-lg border border-slate-950 bg-black py-3 text-[10px] font-black uppercase tracking-widest text-white hover:bg-slate-950"
										>
											Reset Input
										</button>
									</div>
								</div>
							) : (
								<div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center animate-in zoom-in-95 duration-300">
									<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
										{method === "card" ? (
											<FontAwesomeIcon
												icon={faCreditCard}
												style={{ fontSize: "28px" }}
											/>
										) : (
											<FontAwesomeIcon
												icon={faWallet}
												style={{ fontSize: "28px" }}
											/>
										)}
									</div>
									<p className="text-sm font-bold text-slate-900 uppercase tracking-tight">
										{method === "card" ? "Terminal Ready" : "Scan QR Code"}
									</p>
									<p className="mt-1 text-[10px] text-slate-500 font-medium">
										System set to {method} transaction
									</p>
								</div>
							)}
						</div>
					</div>

					<div className="flex w-1/2 flex-col bg-[#f7fafe] p-6">
						<div className="flex-1 space-y-8">
							<div>
								<p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
									Amount Due
								</p>
								<p className="text-4xl font-black tabular-nums text-slate-950">
									₱ {total.toFixed(2)}
								</p>
							</div>

							{method === "cash" ? (
								<>
									<div>
										<div className="flex items-center gap-1.5 mb-1.5">
											<p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
												Amount Given
											</p>
											<InfoTooltip content="The physical cash amount received from the customer.">
												<FontAwesomeIcon
													icon={faCircleInfo}
													className="text-[10px] text-slate-300 hover:text-blue-500 transition-colors cursor-help"
												/>
											</InfoTooltip>
										</div>
										<div className="relative rounded-xl border border-slate-200 bg-white px-4 py-3">
											<span className="absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-black text-slate-950">
												₱
											</span>
											<input
												type="number"
												value={amountGiven}
												onChange={(e) => onAmountGivenChange(e.target.value)}
												className="w-full bg-transparent border-none pl-16 text-4xl font-black tabular-nums text-slate-950 focus:ring-0"
												placeholder="0.00"
												autoFocus
											/>
										</div>
									</div>

									<div>
										<p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
											Change to Return
										</p>
										<p className="text-4xl font-black tabular-nums text-[#0b1b33]">
											₱ {change.toFixed(2)}
										</p>
									</div>
								</>
							) : (
								<>
									<div>
										<p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
											Amount Given
										</p>
										<p className="text-4xl font-black tabular-nums text-slate-950">
											₱ {total.toFixed(2)}
										</p>
									</div>

									<div>
										<p className="mb-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
											Change to Return
										</p>
										<p className="text-4xl font-black tabular-nums text-[#0b1b33] italic opacity-40">
											₱ 0.00
										</p>
									</div>
								</>
							)}
						</div>

						<button
							onClick={handleFinalize}
							disabled={isLoading || (method === "cash" && amountGivenValue < total)}
							className="w-full rounded-2xl bg-black py-5 text-sm font-black uppercase tracking-[0.2em] text-white shadow-xl transition-all hover:bg-[#0b1b33] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
						>
							{isLoading ? (
								<>
									<div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
									Processing...
								</>
							) : (
								"Finalize Sale"
							)}
						</button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
