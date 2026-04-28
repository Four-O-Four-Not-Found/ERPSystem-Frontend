import React from "react";
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogHeader,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogDescription,
	AlertDialogAction,
	AlertDialogCancel,
} from "./alert-dialog";
import { Button } from "./button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
	faTriangleExclamation,
	faCircleInfo,
	faCircleCheck,
	faCircleExclamation,
} from "@fortawesome/free-solid-svg-icons";

export type ConfirmType = "danger" | "warning" | "info" | "success";

interface ConfirmDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
	title: string;
	message: string;
	confirmText?: string;
	cancelText?: string;
	type?: ConfirmType;
	isLoading?: boolean;
	showInput?: boolean;
	inputPlaceholder?: string;
	onConfirmWithInput?: (value: string) => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
	isOpen,
	onClose,
	onConfirm,
	title,
	message,
	confirmText = "Confirm",
	cancelText = "Cancel",
	type = "warning",
	isLoading = false,
	showInput = false,
	inputPlaceholder = "Add a note...",
	onConfirmWithInput,
}) => {
	const [inputValue, setInputValue] = React.useState("");

	React.useEffect(() => {
		if (isOpen) setInputValue("");
	}, [isOpen]);
	const getIcon = () => {
		switch (type) {
			case "danger":
				return (
					<div className="size-12 rounded-full bg-destructive/10 flex items-center justify-center text-destructive mb-4">
						<FontAwesomeIcon icon={faCircleExclamation} className="size-6" />
					</div>
				);
			case "warning":
				return (
					<div className="size-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-600 mb-4">
						<FontAwesomeIcon icon={faTriangleExclamation} className="size-6" />
					</div>
				);
			case "success":
				return (
					<div className="size-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-4">
						<FontAwesomeIcon icon={faCircleCheck} className="size-6" />
					</div>
				);
			case "info":
			default:
				return (
					<div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4">
						<FontAwesomeIcon icon={faCircleInfo} className="size-6" />
					</div>
				);
		}
	};

	const getConfirmButtonVariant = () => {
		switch (type) {
			case "danger":
				return "destructive";
			case "warning":
				return "primary";
			case "success":
				return "primary";
			case "info":
			default:
				return "primary";
		}
	};

	return (
		<AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<AlertDialogContent className="max-w-[400px] p-8 gap-0 rounded-3xl border-border/40 backdrop-blur-xl bg-background/95 overflow-hidden">
				<AlertDialogHeader className="flex flex-col items-center text-center">
					{getIcon()}
					<AlertDialogTitle className="text-xl font-black uppercase tracking-tight text-foreground">
						{title}
					</AlertDialogTitle>
					<AlertDialogDescription className="text-sm text-muted-foreground mt-2 leading-relaxed break-words text-pretty">
						{message}
					</AlertDialogDescription>

					{showInput && (
						<div className="w-full mt-6">
							<textarea
								value={inputValue}
								onChange={(e) => setInputValue(e.target.value)}
								placeholder={inputPlaceholder}
								className="w-full h-24 p-4 rounded-2xl bg-muted/50 border border-border/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all placeholder:text-muted-foreground/50"
								autoFocus
							/>
						</div>
					)}
				</AlertDialogHeader>
				<AlertDialogFooter className="mt-8 flex flex-col sm:flex-row gap-3 w-full">
					<AlertDialogCancel asChild>
						<Button
							variant="secondary"
							className="w-full sm:flex-1 py-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl"
							disabled={isLoading}
						>
							{cancelText}
						</Button>
					</AlertDialogCancel>
					<AlertDialogAction asChild>
						<Button
							variant={getConfirmButtonVariant()}
							onClick={(e) => {
								e.preventDefault();
								if (showInput && onConfirmWithInput) {
									onConfirmWithInput(inputValue);
								} else {
									onConfirm();
								}
							}}
							className="w-full sm:flex-1 py-6 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg"
							loading={isLoading}
						>
							{confirmText}
						</Button>
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};

export default ConfirmDialog;
