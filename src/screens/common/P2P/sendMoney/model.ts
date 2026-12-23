// src/screens/common/QRCode/sendMoney/model.ts

import { P2PUser } from '@config/p2pService';

export interface SendMoneyRecipientListProps {
  onSelectUser?: (user: P2PUser, amount?: number) => void;
  onBack?: () => void;
}

export interface SendMoneyAmountProps {
  recipient?: P2PUser;
  initialAmount?: number | string;
  availableBalance?: number;
  onBack?: () => void;
  onUpdateBalance?: (newBal: number) => void;
  onSuccess?: (receipt?: any) => void;
}

export type { P2PUser };
