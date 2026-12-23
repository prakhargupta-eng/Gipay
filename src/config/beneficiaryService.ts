// src/config/beneficiaryService.ts

import ApiService, { ApiResponse } from './apiService';
import { API_ENDPOINTS } from './apiConfig';
import { getUserType, getPersistedRole } from '@store/storage';

const isContractorUser = (): boolean => {
  const role = getUserType() || getPersistedRole();
  return role === 'contractor';
};

export interface Beneficiary {
  id: string;
  _id?: string;
  beneficiaryName: string;
  accountHolderName?: string;
  nickname?: string;
  email?: string;
  phoneNumber?: string;
  bankName: string;
  bankId?: string;
  financialInstitutionId?: string;
  branchName?: string;
  branchId?: string;
  financialInstitutionBranchId?: string;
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
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBeneficiaryPayload {
  accountNumber: string;
  routingNumber: string;
  bankName?: string;
  branchName?: string;
  financialInstitutionId?: string;
  financialInstitutionBranchId?: string;
  transitNumber?: string;
  accountHolderName?: string;
  beneficiaryName?: string;
  nickname?: string;
  email?: string;
  phoneNumber?: string;
  isDefault?: boolean;
  status?: string;
}

export interface UpdateBeneficiaryPayload {
  accountHolderName?: string;
  beneficiaryName?: string;
  bankName?: string;
  financialInstitutionId?: string;
  branchName?: string;
  financialInstitutionBranchId?: string;
  transitNumber?: string;
  accountNumber?: string;
  routingNumber?: string;
  nickname?: string;
  email?: string;
  phoneNumber?: string;
  isDefault?: boolean;
  status?: string;
}

export interface WithdrawBeneficiaryPayload {
  beneficiaryId?: string;
  amount: number;
  method: 'standard' | 'instant';
  securityQuestionId?: string;
  phoneNumber?: string;
  phoneCountryCode?: string;
}

export interface WithdrawBeneficiaryResponseData {
  transaction?: {
    transactionId: string;
    transactionType: string;
    type: string;
    status: string;
    amount: number;
    fee: number;
    netAmount: number;
    walletType?: string;
    clientId?: string;
    contractorId?: string;
    beneficiaryId: string;
  };
  availableBalance?: number;
  netAmount?: number;
  fee?: number;
}

class BeneficiaryService {
  /**
   * Withdraw funds to a beneficiary bank account (Client & Contractor)
   * POST /api/v1/wallet/beneficiaries/withdraw
   */
  static async withdraw(
    payload: WithdrawBeneficiaryPayload
  ): Promise<ApiResponse<WithdrawBeneficiaryResponseData>> {
    return ApiService.post<WithdrawBeneficiaryResponseData>(
      API_ENDPOINTS.BENEFICIARY.WITHDRAW,
      payload
    );
  }
  /**
   * Add a new beneficiary bank account (Client & Contractor)
   */
  static async addBeneficiary(payload: CreateBeneficiaryPayload): Promise<ApiResponse<Beneficiary>> {
    const isContractor = isContractorUser();
    const endpoint = isContractor
      ? API_ENDPOINTS.BENEFICIARY.CREATE_CONTRACTOR
      : API_ENDPOINTS.BENEFICIARY.CREATE;

    const res = await ApiService.post<any>(endpoint, payload);
    if (res?.data) {
      return {
        ...res,
        data: res.data?.data || res.data,
      };
    }
    return res;
  }

  /**
   * Get all active beneficiaries for authenticated user (client / contractor)
   */
  static async getBeneficiaries(params?: { page?: number; limit?: number }): Promise<ApiResponse<Beneficiary[]>> {
    const isContractor = isContractorUser();
    const endpoint = isContractor
      ? API_ENDPOINTS.BENEFICIARY.GET_CONTRACTOR_ALL
      : API_ENDPOINTS.BENEFICIARY.GET_ALL;

    const res = await ApiService.get<any>(endpoint, params);
    if (res?.data) {
      const list = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.results)
        ? res.data.results
        : Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data?.beneficiaries)
        ? res.data.beneficiaries
        : [];
      return {
        ...res,
        data: list,
      };
    }
    return res;
  }

  /**
   * Get beneficiary details by beneficiary ID
   */
  static async getBeneficiaryById(beneficiaryId: string): Promise<ApiResponse<Beneficiary>> {
    const isContractor = isContractorUser();
    const endpoint = isContractor
      ? API_ENDPOINTS.BENEFICIARY.GET_CONTRACTOR_BY_ID(beneficiaryId)
      : API_ENDPOINTS.BENEFICIARY.GET_BY_ID(beneficiaryId);

    const res = await ApiService.get<any>(endpoint);
    if (res?.data) {
      let item =
        res.data?.results ||
        res.data?.data ||
        res.data?.result ||
        res.data?.beneficiary ||
        res.data;

      if (Array.isArray(item)) {
        item = item[0] || {};
      }

      return {
        ...res,
        data: item,
      };
    }
    return res;
  }

  /**
   * Update or Partial-update beneficiary by ID (supports PUT and PATCH with Contractor alias)
   */
  static async updateBeneficiary(
    beneficiaryId: string,
    payload: UpdateBeneficiaryPayload,
    options?: { usePatch?: boolean }
  ): Promise<ApiResponse<Beneficiary>> {
    const isContractor = isContractorUser();
    const method = options?.usePatch ? 'patch' : 'put';
    const endpoint = isContractor
      ? API_ENDPOINTS.BENEFICIARY.UPDATE_CONTRACTOR(beneficiaryId)
      : API_ENDPOINTS.BENEFICIARY.UPDATE(beneficiaryId);

    const res = method === 'patch'
      ? await ApiService.patch<any>(endpoint, payload)
      : await ApiService.put<any>(endpoint, payload);

    if (res?.data) {
      return {
        ...res,
        data: res.data?.data || res.data,
      };
    }
    return res;
  }

  /**
   * Soft-delete a beneficiary by ID (with Contractor alias support)
   */
  static async deleteBeneficiary(beneficiaryId: string): Promise<ApiResponse<any>> {
    const isContractor = isContractorUser();
    const endpoint = isContractor
      ? API_ENDPOINTS.BENEFICIARY.DELETE_CONTRACTOR(beneficiaryId)
      : API_ENDPOINTS.BENEFICIARY.DELETE(beneficiaryId);

    return ApiService.delete(endpoint);
  }
}

export default BeneficiaryService;
