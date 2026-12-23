// src/screens/common/Beneficiary/BankTransfer/types.ts

export interface BankRecipient {
  accountNumber: string;
  routingNumber: string;
  bankingName: string;
  bankName: string;
  initials: string;
}

export interface BankTransferRouteParams {
  beneficiaryId?: string;
  accountNumber?: string;
  routingNumber?: string;
  bankingName?: string;
  bankName?: string;
  branchName?: string;
  financialInstitutionId?: string;
  branchId?: string;
  financialInstitutionBranchId?: string;
  isUpdate?: boolean;
  isReadOnly?: boolean;
  initialStep?: 'details' | 'amount';
  initialAmount?: number | string;
}
