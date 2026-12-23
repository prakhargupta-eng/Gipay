// src/screens/common/Beneficiary/BankTransferAccounts/types.ts

export interface BankAccountItem {
  id?: string;
  _id?: string;
  beneficiaryName?: string;
  accountHolderName?: string;
  nickname?: string;
  email?: string;
  phoneNumber?: string;
  bankName?: string;
  name?: string;
  bankId?: string;
  branchName?: string;
  branchId?: string;
  transitNumber?: string;
  accountNumber?: string;
  maskedAccountNumber?: string;
  lastFourDigits?: string;
  last4?: string;
  routingNumberMasked?: string;
  routingNumber?: string;
  verificationStatus?: string;
  status?: string;
  isDefault?: boolean;
  type?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}
