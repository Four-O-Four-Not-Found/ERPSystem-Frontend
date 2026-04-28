import React, { useState } from "react";
import * as B from "../../../core/styles/BaseComponents.styles";
import HubPageLayout from "../../../app/components/layout/HubPageLayout";
import { DataTable } from "../../../app/components/ui/DataTable";
import { faGear, faPencil } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useGetSystemSettingsQuery, SystemSetting } from "../api/settingsApi";
import EditSystemSettingDrawer from "../components/EditSystemSettingDrawer";
import {
	useGetDeliveryFeesQuery,
	DeliveryFee,
	useArchiveDeliveryFeeMutation,
} from "../../delivery/api/deliveryFeeApi";
import EditDeliveryFeeDrawer from "../../delivery/components/EditDeliveryFeeDrawer";
import { faTruck, faPlus, faTrash } from "@fortawesome/free-solid-svg-icons";
import { toast } from "sonner";
import { useConfirm } from "../../../app/hooks/useConfirm";

export default function SystemSettings() {
	const [editingSetting, setEditingSetting] = useState<SystemSetting | null>(
		null,
	);
	const [editingFee, setEditingFee] = useState<DeliveryFee | null>(null);
	const [isFeeDrawerOpen, setIsFeeDrawerOpen] = useState(false);
	const confirm = useConfirm();

	// Real system settings from DB
	const { data: rawSettings = [], isLoading: settingsLoading } =
		useGetSystemSettingsQuery();
	const settings = rawSettings.filter(
		(s: any) => s.setting_key !== "GlobalCacheVersion",
	);
	const {
		data: feesData,
		isLoading: feesLoading,
		error: feesError,
	} = useGetDeliveryFeesQuery();
	const [archiveFee] = useArchiveDeliveryFeeMutation();

	const fees = feesData?.data || [];

	const tabs = [
		{
			id: "settings",
			label: "Global Parameters",
			icon: faGear,
			content: (
				<div className="h-full flex flex-col p-4 sm:p-8 bg-background/5 overflow-hidden">
					<div className="flex justify-between items-center mb-6 shrink-0">
						<div>
							<h3 className="text-sm font-black uppercase tracking-widest text-slate-900">
								System Configuration
							</h3>
							<p className="text-xs font-medium text-slate-400">
								Manage business-wide rules and constants.
							</p>
						</div>
					</div>
					<div className="flex-1 min-h-0">
						<DataTable
							data={settings}
							isLoading={settingsLoading}
							columns={[
								{
									header: "Setting Key",
									accessorKey: "setting_key",
									cell: ({ row }: any) => (
										<span className="font-mono text-xs font-black text-slate-900">
											{row.setting_key}
										</span>
									),
								},
								{
									header: "Value",
									accessorKey: "setting_value",
									cell: ({ row }: any) => (
										<span className="font-bold text-blue-600">
											{row.string_value && row.string_value.trim() !== ""
												? row.string_value
												: row.setting_value}
										</span>
									),
								},
								{ header: "Description", accessorKey: "description" },
								{
									header: "Last Updated",
									accessorKey: "updated_at",
									cell: ({ row }: any) => (
										<span className="text-xs text-slate-500">
											{row.updated_at
												? new Date(row.updated_at).toLocaleString()
												: "—"}
										</span>
									),
								},
								{
									header: "Actions",
									cell: ({ row }: any) => (
										<button
											onClick={() => setEditingSetting(row)}
											className="p-2 text-slate-400 hover:text-primary transition-colors"
										>
											<FontAwesomeIcon
												icon={faPencil}
												style={{ fontSize: "16px" }}
											/>
										</button>
									),
								},
							]}
							className="bg-white rounded-xl shadow-sm border border-slate-100 h-full"
						/>
					</div>
				</div>
			),
		},
		{
			id: "delivery",
			label: "Delivery Rates",
			icon: faTruck,
			content: (
				<div className="h-full flex flex-col bg-background/5 overflow-hidden">
					<div className="flex justify-between items-center mb-6 shrink-0">
						<div>
							<h3 className="text-sm font-black uppercase tracking-widest text-slate-900">
								Barangay Logistics Fees
							</h3>
							<p className="text-xs font-medium text-slate-400">
								Define coordinates and fees for delivery locations.
							</p>
						</div>
						<B.Button
							variant="primary"
							onClick={() => {
								setEditingFee(null);
								setIsFeeDrawerOpen(true);
							}}
							className="flex items-center gap-2 px-6 h-11 text-[11px] font-black uppercase tracking-widest"
						>
							<FontAwesomeIcon icon={faPlus} />
							Add New Rate
						</B.Button>
					</div>
					<div className="flex-1 min-h-0">
						<DataTable
							data={fees}
							isLoading={feesLoading}
							columns={[
								{
									header: "Barangay",
									accessorKey: "barangay",
									cell: ({ row }: any) => (
										<span className="font-bold text-slate-900">
											{row.barangay}
										</span>
									),
								},
								{
									header: "Purok",
									accessorKey: "purok",
									cell: ({ row }: any) => (
										<span className="text-xs text-slate-500">
											{row.purok || "—"}
										</span>
									),
								},
								{
									header: "Fee",
									accessorKey: "fee",
									cell: ({ row }: any) => (
										<span className="font-mono font-black text-blue-600">
											₱ {row.fee.toLocaleString()}
										</span>
									),
								},
								{
									header: "Lat",
									accessorKey: "latitude",
									cell: ({ row }: any) => (
										<span className="font-mono text-[10px] font-black text-blue-600 block min-w-[80px]">
											{Number(row?.latitude || 0).toFixed(6)}
										</span>
									),
								},
								{
									header: "Lng",
									accessorKey: "longitude",
									cell: ({ row }: any) => (
										<span className="font-mono text-[10px] font-black text-blue-600 block min-w-[80px]">
											{Number(row?.longitude || 0).toFixed(6)}
										</span>
									),
								},
								{
									header: "Radius",
									accessorKey: "radius_meters",
									cell: ({ row }: any) => {
										const radius = row?.radius_meters;
										return (
											<span className="text-[10px] font-black text-slate-500">
												{radius !== null && radius !== undefined
													? `${radius}m`
													: "—"}
											</span>
										);
									},
								},
								{
									header: "Actions",
									cell: ({ row }: any) => (
										<div className="flex items-center gap-2">
											<button
												onClick={() => {
													setEditingFee(row);
													setIsFeeDrawerOpen(true);
												}}
												className="p-2 text-slate-400 hover:text-primary transition-colors"
											>
												<FontAwesomeIcon
													icon={faPencil}
													style={{ fontSize: "14px" }}
												/>
											</button>
											<button
												onClick={async () => {
													const confirmed = await confirm({
														title: "Archive Delivery Rate",
														message: `Are you sure you want to archive the delivery rate for ${row.barangay}?`,
														type: "danger",
														confirmText: "Archive",
													});

													if (confirmed) {
														try {
															await archiveFee(row.id).unwrap();
															toast.success("Rate archived successfully");
														} catch (err) {
															toast.error("Failed to archive rate");
														}
													}
												}}
												className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
											>
												<FontAwesomeIcon
													icon={faTrash}
													style={{ fontSize: "14px" }}
												/>
											</button>
										</div>
									),
								},
							]}
							isError={!!feesError}
							errorMessage={
								(feesError as any)?.data?.message ||
								"Failed to synchronize delivery rate ledger."
							}
							className="bg-white rounded-xl shadow-sm border border-slate-100 h-full"
						/>
					</div>
				</div>
			),
		},
	];

	const [activeTab, setActiveTab] = useState("settings");

	return (
		<>
			<HubPageLayout
				tabs={tabs}
				activeTab={activeTab}
				onTabChange={setActiveTab}
			/>
			<EditSystemSettingDrawer
				setting={editingSetting}
				isOpen={!!editingSetting}
				onClose={() => setEditingSetting(null)}
			/>
			<EditDeliveryFeeDrawer
				fee={editingFee}
				isOpen={isFeeDrawerOpen}
				onClose={() => {
					setIsFeeDrawerOpen(false);
					setEditingFee(null);
				}}
			/>
		</>
	);
}
