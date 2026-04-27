import React, { useState, useEffect } from "react";
import {
	faGear,
	faFloppyDisk,
	faCircleExclamation,
	faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as B from "../../../core/styles/BaseComponents.styles";
import RightDrawer from "../../../app/components/ui/RightDrawer";
import {
	SystemSetting,
	useUpdateSystemSettingMutation,
} from "../api/settingsApi";
import { InfoTooltip } from "../../../app/components/ui/tooltip";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";

interface EditSystemSettingDrawerProps {
	setting: SystemSetting | null;
	isOpen: boolean;
	onClose: () => void;
}

const EditSystemSettingDrawer: React.FC<EditSystemSettingDrawerProps> = ({
	setting,
	isOpen,
	onClose,
}) => {
	const [value, setValue] = useState<string>("");
	const [stringValue, setStringValue] = useState<string>("");
	const [description, setDescription] = useState<string>("");
	const [updateSetting, { isLoading }] = useUpdateSystemSettingMutation();

	useEffect(() => {
		if (setting) {
			setValue(String(setting.setting_value));
			setStringValue(setting.string_value || "");
			setDescription(setting.description || "");
		}
	}, [setting]);

	const isStringSetting = (key?: string) => {
		if (!key) return false;
		const stringKeys = ["BUSINESS_NAME", "BUSINESS_ADDRESS", "BUSINESS_TIN"];
		return stringKeys.includes(key);
	};

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!setting) return;

		try {
			await updateSetting({
				key: setting.setting_key,
				setting: {
					setting_value: isStringSetting(setting.setting_key)
						? 0
						: Number(value),
					string_value: stringValue,
					description: description,
				},
			}).unwrap();
			onClose();
		} catch (error) {
			console.error("Failed to update setting:", error);
		}
	};

	return (
		<RightDrawer
			isOpen={isOpen}
			onClose={onClose}
			title="Edit System Parameter"
			description={`Configuring: ${setting?.setting_key || "..."}`}
			footer={
				<div className="flex gap-3">
					<B.Button
						variant="secondary"
						className="flex-1 h-11"
						onClick={onClose}
						disabled={isLoading}
					>
						Cancel
					</B.Button>
					<B.Button
						variant="primary"
						className="flex-[2] h-11 gap-2"
						onClick={handleSave}
						disabled={isLoading}
					>
						{isLoading ? (
							<FontAwesomeIcon
								icon={faSpinner}
								spin
								className="h-4 w-4"
								style={{ fontSize: "16px" }}
							/>
						) : (
							<FontAwesomeIcon
								icon={faFloppyDisk}
								style={{ fontSize: "16px" }}
							/>
						)}
						Save Changes
					</B.Button>
				</div>
			}
		>
			<form onSubmit={handleSave} className="space-y-6">
				<div className="p-4 bg-primary/[0.03] border border-primary/10 rounded-2xl flex items-start gap-3">
					<FontAwesomeIcon
						icon={faGear}
						className="w-5 h-5 text-primary shrink-0 mt-0.5"
						style={{ fontSize: "20px" }}
					/>
					<div>
						<p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">
							Internal Identifier
						</p>
						<p className="text-sm font-mono font-black text-slate-900">
							{setting?.setting_key}
						</p>
					</div>
				</div>

				<div className="space-y-2">
					<div className="flex items-center gap-1.5 mb-1.5 px-1">
						<label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
							{isStringSetting(setting?.setting_key)
								? "Text Content"
								: "Parameter Value"}
						</label>
						<InfoTooltip content={isStringSetting(setting?.setting_key) ? "The textual configuration value for this parameter." : "The numeric configuration value for this parameter."}>
							<FontAwesomeIcon icon={faCircleInfo} className="text-[10px] text-slate-300 hover:text-primary transition-colors cursor-help" />
						</InfoTooltip>
					</div>
					{isStringSetting(setting?.setting_key) ? (
						<input
							type="text"
							value={stringValue}
							onChange={(e) => setStringValue(e.target.value)}
							className="w-full h-12 bg-white border border-slate-200 rounded-xl px-4 text-sm font-bold focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all"
							placeholder="Enter text value..."
							required
							title="The textual configuration value for this parameter."
						/>
					) : (
						<input
							type="number"
							step="any"
							value={value}
							onChange={(e) => setValue(e.target.value)}
							className="w-full h-12 bg-white border border-slate-200 rounded-xl px-4 text-sm font-bold focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all"
							placeholder="Enter numeric value..."
							required
							title="The numeric configuration value for this parameter."
						/>
					)}
				</div>

				<div className="space-y-2">
					<div className="flex items-center gap-1.5 mb-1.5 px-1">
						<label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
							Implementation Details (Description)
						</label>
						<InfoTooltip content="A detailed explanation of what this parameter controls and how it affects the system.">
							<FontAwesomeIcon icon={faCircleInfo} className="text-[10px] text-slate-300 hover:text-primary transition-colors cursor-help" />
						</InfoTooltip>
					</div>
					<textarea
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						className="w-full min-h-[120px] bg-white border border-slate-200 rounded-xl p-4 text-sm font-medium focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all resize-none"
						placeholder="Explain what this parameter controls..."
						title="Detailed explanation of the setting's purpose and impact."
					/>
				</div>

				<div className="flex items-start gap-3 p-4 bg-amber-50/50 border border-amber-100 rounded-2xl">
					<FontAwesomeIcon
						icon={faCircleExclamation}
						className="w-5 h-5 text-amber-500 shrink-0 mt-0.5"
						style={{ fontSize: "20px" }}
					/>
					<p className="text-[10px] font-medium text-amber-800 leading-relaxed">
						Careful: Changes to global parameters take effect immediately across
						all system nodes and transactions.
					</p>
				</div>
			</form>
		</RightDrawer>
	);
};

export default EditSystemSettingDrawer;
