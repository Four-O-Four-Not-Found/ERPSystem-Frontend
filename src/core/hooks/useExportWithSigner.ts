import { useState } from "react";
import { useAuth } from "../../app/auth";

export function useExportWithSigner() {
	const { user } = useAuth();
	const [isSignerModalOpen, setIsSignerModalOpen] = useState(false);
	const [pendingExport, setPendingExport] = useState<{
		fn: (...args: any[]) => void;
		args: any[];
	} | null>(null);

	const formatRole = (role: string) => {
		if (!role) return "";
		return role
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const startExport = (fn: (...args: any[]) => void, ...args: any[]) => {
		if (user?.staff_type === "admin") {
			// Admin only needs their own signature
			fn(...args, 
				{ 
					name: `${user.firstname} ${user.lastname}`.trim() || user.username, 
					role: "Owner" // Using "Owner" for consistency with admin signer role requirement
				}, 
				null
			);
		} else {
			setPendingExport({ fn, args });
			setIsSignerModalOpen(true);
		}
	};

	const confirmSigner = (signer: { name: string; role: string }) => {
		if (pendingExport && user) {
			pendingExport.fn(...pendingExport.args, 
				{ 
					name: `${user.firstname} ${user.lastname}`.trim() || user.username, 
					role: formatRole(user.staff_type) 
				}, 
				signer
			);
		}
		setIsSignerModalOpen(false);
		setPendingExport(null);
	};

	return {
		isSignerModalOpen,
		setIsSignerModalOpen,
		startExport,
		confirmSigner,
		signerModalProps: {
			isOpen: isSignerModalOpen,
			onClose: () => setIsSignerModalOpen(false),
			onConfirm: confirmSigner,
		},
	};
}
