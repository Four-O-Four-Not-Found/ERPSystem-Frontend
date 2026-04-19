import React from 'react';
import { Pause, Trash2, CreditCard, Banknote, History } from 'lucide-react';
import * as S from '../pages/POSTerminalV3.styles';

interface ActionPanelV3Props {
  onCheckout: (method: 'cash' | 'card') => void;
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
  cartEmpty
}) => {
  return (
    <S.ActionFooter>
      <S.PrimaryAction variant="danger" onClick={onClear} disabled={cartEmpty}>
        <Trash2 size={20} />
        Void Order
      </S.PrimaryAction>
      
      <S.PrimaryAction variant="warning" onClick={onSuspend} disabled={cartEmpty}>
        <Pause size={20} />
        Suspend
      </S.PrimaryAction>

      <S.PrimaryAction onClick={onOpenHistory}>
        <History size={20} />
        History
      </S.PrimaryAction>

      <S.CheckoutButton onClick={() => onCheckout('cash')} disabled={cartEmpty}>
        <Banknote size={24} />
        Pay Cash
      </S.CheckoutButton>

      <S.CheckoutButton onClick={() => onCheckout('card')} disabled={cartEmpty}>
        <CreditCard size={24} />
        Pay Card
      </S.CheckoutButton>
    </S.ActionFooter>
  );
};
