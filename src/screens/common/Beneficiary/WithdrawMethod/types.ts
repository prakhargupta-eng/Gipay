// src/screens/common/Beneficiary/WithdrawMethod/types.ts

export type WithdrawalMethodType = 'standard' | 'instant';

export interface WithdrawMethodRouteParams {
  recipient?: any;
  fromBeneficiary?: boolean;
  fromAddBeneficiary?: boolean;
  availableBalance?: number;
}
