import React from "react";
import { Pause, Trash2, CreditCard, Banknote, History } from "lucide-react";
import * as S from "../pages/POSTerminalV3.styles";

interface ActionPanelV3Props {
	onCheckout: () => void;
	onSuspend: () => void;
	onClear: () => void;
	onOpenHistory: () => void;
	cartEmpty: boolean;
}

export const ActionPanelV3: React.FC<ActionPanelV3Props> = ({
	onCheckout,
	onSuspend,
	onClear,
	onOpenHistory,
	cartEmpty,
}) => {
	return (
		<S.ActionFooter>
			<S.PrimaryAction variant="danger" onClick={onClear} disabled={cartEmpty}>
				<Trash2 size={20} />
				Void Order
			</S.PrimaryAction>

			<S.PrimaryAction
				variant="warning"
				onClick={onSuspend}
				disabled={cartEmpty}
			>
				<Pause size={20} />
				Suspend
			</S.PrimaryAction>

			<S.PrimaryAction onClick={onOpenHistory}>
				<History size={20} />
				History
			</S.PrimaryAction>

			<S.CheckoutButton onClick={onCheckout} disabled={cartEmpty}>
				<CreditCard size={24} />
				Pay
			</S.CheckoutButton>
		</S.ActionFooter>
	);
};
