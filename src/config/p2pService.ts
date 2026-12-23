// src/config/p2pService.ts

import ApiService, { ApiResponse } from './apiService';
import { API_ENDPOINTS } from './apiConfig';
import { getTimeAgo } from '@utils/dateUtils';

export interface P2PRecipientLookupResult {
  recipientId: string;
  gigpayId: string;
  fullName: string;
  profileImageUrl?: string;
  email?: string;
  mobile?: string;
  role?: string;
  status?: string;
}

export interface P2PRecipientLookupPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  currentPage: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface P2PRecipientLookupData {
  recipients: P2PRecipientLookupResult[];
  pagination: P2PRecipientLookupPagination;
}

export interface P2PUser {
  id: string;
  name: string;
  tag: string;
  email: string;
  phone: string;
  avatar?: string;
  verified: boolean;
  role?: string;
  gigpayId?: string;
  timeAgo?: string;
  amount?: number;
  status?: 'Paid' | 'Pending' | 'Sent' | 'Received';
  transactionId?: string;
  receiptId?: string;
  rawTransaction?: any;
  latestTransaction?: P2PLatestTransaction;
}

export interface P2PRecentCounterparty {
  id: string;
  gigpayId: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  profileImageUrl?: string | null;
  role?: string;
  companyName?: string;
}

export interface P2PLatestTransaction {
  id?: string;
  transactionId?: string;
  direction?: 'sent' | 'received' | string;
  flow?: 'credit' | 'debit' | string;
  amount?: number;
  status?: string;
  createdAt?: string;
  timestamp?: string;
}

export interface P2PRecentTransferItem {
  counterparty: P2PRecentCounterparty;
  latestTransaction?: P2PLatestTransaction;
}

export interface P2PMyQRCodeResult {
  userId: string;
  gigpayId: string;
  fullName: string;
  profileImageUrl?: string;
  role?: string;
  qrPayload: string;
  qrUri: string;
  qrCodeDataUrl: string;
}

export interface P2PVerifyQRResult {
  recipientId: string;
  gigpayId: string;
  fullName: string;
  profileImageUrl?: string | null;
  email?: string;
  mobile?: string;
  role?: string;
  status?: string;
  isVerifiedQr?: boolean;
}

export interface P2PRecentTransfersResult {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  recentTransfers: P2PRecentTransferItem[];
}

export const mapRecentTransferToUser = (item: P2PRecentTransferItem): P2PUser => {
  const cp = item.counterparty || (item as any);
  const tx = item.latestTransaction;

  const isReceived =
    tx?.direction?.toLowerCase() === 'received' ||
    tx?.flow?.toLowerCase() === 'credit';

  const status: 'Sent' | 'Received' = isReceived ? 'Received' : 'Sent';

  const createdAt = tx?.createdAt || tx?.timestamp;

  return {
    id: cp.id || (cp as any)._id || cp.gigpayId || '',
    name: cp.name || (cp as any).fullName || 'Unknown',
    tag: cp.gigpayId
      ? cp.gigpayId.startsWith('@')
        ? cp.gigpayId
        : `@${cp.gigpayId}`
      : '',
    gigpayId: cp.gigpayId || '',
    email: cp.email || '',
    phone: cp.phoneNumber || (cp as any).phone || (cp as any).mobile || '',
    avatar: cp.profileImageUrl || (cp as any).avatar || undefined,
    verified: true,
    role: cp.role
      ? cp.role.charAt(0).toUpperCase() + cp.role.slice(1)
      : cp.companyName || 'Contractor',
    timeAgo: createdAt ? getTimeAgo(createdAt) : undefined,
    amount: tx?.amount !== undefined ? Number(tx.amount) : undefined,
    status,
    transactionId: tx?.transactionId || tx?.id,
    receiptId: (tx as any)?.receiptId || tx?.transactionId || tx?.id,
    rawTransaction: tx,
    latestTransaction: tx,
  };
};

export interface P2PTransferPayload {
  recipientIdentifier?: string;
  recipientId?: string;
  amount: number;
  pin?: string;
  transactionPin?: string;
  note?: string;
  idempotencyKey?: string;
}

export interface P2PTransferBackendResponse {
  transfer: {
    receiptId: string;
    transferId: string;
    transactionId: string;
    senderTransactionId?: string;
    recipientTransactionId?: string;
    amount: number;
    currency: string;
    fee: number;
    totalDebited: number;
    status: string;
    timestamp: string;
    sender?: {
      id: string;
      gigpayId: string;
      name: string;
      email: string;
      role: string;
      balanceAfter: number;
    };
  };
}

export interface P2PTransferResult {
  receiptId?: string;
  transferId?: string;
  transactionId: string;
  amount: number;
  netAmount?: number;
  grossAmount?: number;
  fee?: number;
  recipient: P2PUser;
  date: string;
  note?: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'SUCCESS';
  balanceAfter?: number;
  rawTransfer?: P2PTransferBackendResponse['transfer'];
}

class P2PService {
  /**
   * Lookup Recipient by Phone, Email, or GigPay ID (Query Parameter)
   * GET /api/v1/wallet/p2p/lookup?identifier=...&page=1&limit=10
   */
  async lookupRecipient(
    identifier: string,
    params?: { page?: number; limit?: number }
  ): Promise<ApiResponse<P2PRecipientLookupData>> {
    return ApiService.get<P2PRecipientLookupData>(
      API_ENDPOINTS.WALLET.LOOKUP_RECIPIENT,
      {
        identifier,
        page: params?.page ?? 1,
        limit: params?.limit ?? 10,
      }
    );
  }

  /**
   * List Recent Transfer Counterparties
   * GET /api/v1/wallet/p2p/recent?page=1&limit=10&search=...
   */
  async getRecentCounterparties(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ApiResponse<P2PRecentTransfersResult>> {
    return ApiService.get<P2PRecentTransfersResult>(
      API_ENDPOINTS.WALLET.P2P_RECENT,
      params
    );
  }

  /**
   * Get P2P Digital Receipt by Receipt ID or Transaction ID
   * GET /api/v1/wallet/p2p/receipt/{receiptId}
   */
  async getDigitalReceipt(receiptId: string): Promise<ApiResponse<any>> {
    return ApiService.get<any>(
      API_ENDPOINTS.WALLET.P2P_RECEIPT(receiptId)
    );
  }

  /**
   * Get Personal QR Code data and Base64 image
   * GET /api/v1/wallet/qr/my-code
   */
  async getMyQRCode(): Promise<ApiResponse<P2PMyQRCodeResult>> {
    return ApiService.get<P2PMyQRCodeResult>(
      API_ENDPOINTS.WALLET.GET_MY_QR_CODE
    );
  }

  /**
   * Scan to Pay / Cryptographically verify scanned QR code recipient
   * POST /api/v1/wallet/qr/scan
   */
  async verifyQRScan(qrData: string): Promise<ApiResponse<P2PVerifyQRResult>> {
    return ApiService.post<P2PVerifyQRResult>(
      API_ENDPOINTS.WALLET.SCAN_QR,
      { qrData }
    );
  }


  /**
   * Execute P2P Wallet Transfer via POST /api/v1/wallet/p2p/transfer
   */
  async executeTransfer(
    payload: P2PTransferPayload,
    recipientObj?: P2PUser
  ): Promise<P2PTransferResult> {
    const recipientIdentifier =
      payload.recipientIdentifier ||
      payload.recipientId ||
      recipientObj?.gigpayId ||
      recipientObj?.email ||
      recipientObj?.phone ||
      (recipientObj?.tag ? recipientObj.tag.replace(/^@/, '') : '') ||
      recipientObj?.id ||
      '';

    const idempotencyKey =
      payload.idempotencyKey ||
      `p2p_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const transferBody: any = {
      recipientIdentifier,
      amount: payload.amount,
      idempotencyKey,
    };
    if (payload.note) {
      transferBody.note = payload.note;
    }

    const response = await ApiService.post<P2PTransferBackendResponse>(
      API_ENDPOINTS.WALLET.P2P_TRANSFER,
      transferBody,
      {
        headers: {
          'X-Idempotency-Key': idempotencyKey,
        },
      }
    );

    if (!response.success) {
      throw new Error(response.message || 'Transfer failed. Please try again.');
    }

    const transferData = response.data?.transfer || (response.data as any);
    const dateFormatted = transferData?.timestamp
      ? new Date(transferData.timestamp).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
      : new Date().toLocaleString();

    const finalRecipient: P2PUser = recipientObj || {
      id: recipientIdentifier,
      name: 'Recipient',
      tag: `@${recipientIdentifier}`,
      email: '',
      phone: '',
      verified: true,
    };

    return {
      receiptId: transferData?.receiptId,
      transferId: transferData?.transferId,
      transactionId:
        transferData?.senderTransactionId ||
        transferData?.receiptId ||
        transferData?.transactionId ||
        `TXN-${Date.now()}`,
      amount: transferData?.amount ?? payload.amount,
      recipient: finalRecipient,
      date: dateFormatted,
      note: payload.note,
      status: transferData?.status === 'SUCCESS' ? 'COMPLETED' : (transferData?.status || 'COMPLETED'),
      balanceAfter: transferData?.sender?.balanceAfter,
      rawTransfer: transferData,
    };
  }

}

export default new P2PService();
