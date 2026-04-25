import React from "react";
import { faPause, faTrashCan, faCreditCard, faMoneyBill } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as S from "../pages/POSTerminalV3.styles";

interface ActionPanelV3Props {
	onCheckout: () => void;
	onSuspend: () => void;
	onClear: () => void;
	cartEmpty: boolean;
}

export const ActionPanelV3: React.FC<ActionPanelV3Props> = ({
	onCheckout,
	onSuspend,
	onClear,
	cartEmpty,
}) => {
	return (
		<S.ActionFooter>
			<S.PrimaryAction variant="danger" onClick={onClear} disabled={cartEmpty}>
				<FontAwesomeIcon icon={faTrashCan} style={{ fontSize: "20px" }} />
				Void Order
			</S.PrimaryAction>

			<S.PrimaryAction
				variant="warning"
				onClick={onSuspend}
				disabled={cartEmpty}
			>
				<FontAwesomeIcon icon={faPause} style={{ fontSize: "20px" }} />
				Suspend
			</S.PrimaryAction>


			<S.CheckoutButton onClick={onCheckout} disabled={cartEmpty}>
				<FontAwesomeIcon icon={faCreditCard} style={{ fontSize: "24px" }} />
				Pay
			</S.CheckoutButton>
		</S.ActionFooter>
	);
};
