import React, { createContext, useState, useCallback, ReactNode } from "react";
import ConfirmDialog, { ConfirmType } from "@/app/components/ui/ConfirmDialog";

interface ConfirmOptions {
	title: string;
	message: string;
	confirmText?: string;
	cancelText?: string;
	type?: ConfirmType;
	showInput?: boolean;
	inputPlaceholder?: string;
}

interface ConfirmContextType {
	confirm: (options: ConfirmOptions) => Promise<string | boolean>;
}

export const ConfirmContext = createContext<ConfirmContextType | undefined>(
	undefined,
);

export const ConfirmProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const [options, setOptions] = useState<ConfirmOptions>({
		title: "",
		message: "",
	});
	const [resolveCallback, setResolveCallback] = useState<
		((value: string | boolean) => void) | null
	>(null);

	const confirm = useCallback(
		(confirmOptions: ConfirmOptions): Promise<string | boolean> => {
			setOptions(confirmOptions);
			setIsOpen(true);
			return new Promise((resolve) => {
				setResolveCallback(() => resolve);
			});
		},
		[],
	);

	const handleClose = useCallback(() => {
		setIsOpen(false);
		if (resolveCallback) {
			resolveCallback(false);
			setResolveCallback(null);
		}
	}, [resolveCallback]);

	const handleConfirm = useCallback(() => {
		setIsOpen(false);
		if (resolveCallback) {
			resolveCallback(true);
			setResolveCallback(null);
		}
	}, [resolveCallback]);

	const handleConfirmWithInput = useCallback(
		(value: string) => {
			setIsOpen(false);
			if (resolveCallback) {
				resolveCallback(value || "");
				setResolveCallback(null);
			}
		},
		[resolveCallback],
	);

	return (
		<ConfirmContext.Provider value={{ confirm }}>
			{children}
			<ConfirmDialog
				isOpen={isOpen}
				onClose={handleClose}
				onConfirm={handleConfirm}
				onConfirmWithInput={handleConfirmWithInput}
				{...options}
			/>
		</ConfirmContext.Provider>
	);
};
