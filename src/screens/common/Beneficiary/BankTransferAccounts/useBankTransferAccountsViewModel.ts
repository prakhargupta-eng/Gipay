// src/screens/common/Beneficiary/BankTransferAccounts/useBankTransferAccountsViewModel.ts

import { useState, useEffect, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import BeneficiaryService from '@config/beneficiaryService';
import AuthService from '@config/authService';
import ContractorService from '@config/contractorService';
import { useUserStore, checkIsPinSet } from '@store/useUserStore';
import { getUserType, getPersistedRole, getUserId } from '@store/storage';
import { encryptPin } from '@utils/cryptoUtils';
import { Toast } from '@utils/ToastManager';
import strings from '@constants/strings';
import { devDebugger } from '@utils/devDebugger';
import { BankAccountItem } from './types';

const PAGE_SIZE = 10;

export const useBankTransferAccountsViewModel = () => {
  const navigation = useNavigation<any>();
  const { setProfile, setClientProfile } = useUserStore();

  const [bankAccounts, setBankAccounts] = useState<BankAccountItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const t = strings.bankTransfer;

  // PIN Setup States
  const [showSetPinModal, setShowSetPinModal] = useState(false);
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [setPinError, setSetPinError] = useState<string | undefined>(undefined);
  const [pendingAccount, setPendingAccount] = useState<BankAccountItem | null>(null);

  const fetchBankAccounts = useCallback(async (refreshing = false, pageNum = 1) => {
    if (refreshing) {
      setIsRefreshing(true);
    } else if (pageNum > 1) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    try {
      const res = await BeneficiaryService.getBeneficiaries({ page: pageNum, limit: PAGE_SIZE });
      if (res && (res.success || res.data)) {
        const fetchedList: BankAccountItem[] = Array.isArray(res.data) ? res.data : [];

        if (pageNum === 1) {
          setBankAccounts(fetchedList);
        } else {
          setBankAccounts(prev => [...prev, ...fetchedList]);
        }

        setPage(pageNum);
        setHasMore(fetchedList.length >= PAGE_SIZE);
        return;
      }

      if (pageNum === 1) {
        setBankAccounts([]);
        setHasMore(false);
      }
      if (res && !res.success && res.message) {
        Toast.showError(res.message);
      }
    } catch (err: any) {
      devDebugger.log('[BankTransferAccounts] Fetch beneficiaries error', err);
      if (pageNum === 1) {
        setBankAccounts([]);
        setHasMore(false);
      }
      Toast.showError(err?.message || t.fetchBeneficiariesFailed || '');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
  }, [t.fetchBeneficiariesFailed]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      void fetchBankAccounts(false, 1);

      const isContractor = getUserType() === 'contractor' || getPersistedRole() === 'contractor';
      if (isContractor) {
        const currentUserId =
          getUserId() ||
          (useUserStore.getState().profile as any)?.user?.id ||
          (useUserStore.getState().profile as any)?._id ||
          (useUserStore.getState().profile as any)?.id;
        if (currentUserId) {
          ContractorService.getProfileInfo(currentUserId)
            .then((res: any) => {
              const data = res?.data || res?.results;
              if (res?.success && data) {
                setProfile(data);
              }
            })
            .catch((err: any) => {
              devDebugger.log('[BankTransferAccounts] Error fetching contractor profile:', err);
            });
        }
      } else {
        AuthService.getClientProfile()
          .then((res: any) => {
            const data = res?.data || res?.results;
            if (res?.success && data) {
              setClientProfile(data);
            }
          })
          .catch((err: any) => {
            devDebugger.log('[BankTransferAccounts] Error fetching client profile:', err);
          });
      }
    });
    return unsubscribe;
  }, [navigation, fetchBankAccounts, setProfile, setClientProfile]);

  const handleAddNewAccount = useCallback(() => {
    navigation.navigate('BankTransfer', { isFirstTime: true });
  }, [navigation]);

  const navigateToAccountDetails = useCallback((item: BankAccountItem) => {
    const beneficiaryId = item.id || item._id;
    navigation.navigate('BankTransfer', {
      beneficiaryId,
      isReadOnly: true,
      accountNumber: item.accountNumber || item.maskedAccountNumber || item.lastFourDigits || item.last4 || '',
      routingNumber: item.routingNumber || item.routingNumberMasked || item.transitNumber || '',
      bankingName: item.beneficiaryName || item.accountHolderName || item.bankingName || item.holderName || '',
      bankName: item.bankName || item.name || '',
      branchName: item.branchName || '',
    });
  }, [navigation]);

  const handleSelectAccount = useCallback((item: BankAccountItem) => {
    if (checkIsPinSet()) {
      navigateToAccountDetails(item);
    } else {
      setPendingAccount(item);
      setSetPinError(undefined);
      setShowSetPinModal(true);
    }
  }, [navigateToAccountDetails]);

  const handleSetPinComplete = async (pin: string, encryptedPin?: string) => {
    setIsSettingPin(true);
    setSetPinError(undefined);
    try {
      const encPin = encryptedPin || encryptPin(pin).encryptedPin;
      devDebugger.log('🔐 [BankTransferAccounts] Setting transaction PIN:', { pin, encryptedPin: encPin });

      const isContractor = getUserType() === 'contractor' || getPersistedRole() === 'contractor';
      const response = isContractor
        ? await ContractorService.setTransactionPin({ transactionPin: encPin })
        : await AuthService.setTransactionPin({ transactionPin: encPin });

      if (response.success) {
        setShowSetPinModal(false);
        setSetPinError(undefined);
        Toast.show({
          type: 'success',
          text2: response.message || strings.transactionPin.setSuccess,
        });
        useUserStore.getState().setHasDismissedPinPrompt(true);

        if (isContractor) {
          const current = useUserStore.getState().profile;
          if (current) {
            setProfile({
              ...current,
              isPIN: true,
              isPINSet: true,
              keyset: true,
              user: { ...current.user, isPIN: true, isPINSet: true },
              profile: { ...current.profile, isPIN: true, isPINSet: true },
            } as any);
          }
        } else {
          const current = useUserStore.getState().clientProfile;
          if (current) {
            setClientProfile({
              ...current,
              isPIN: true,
              isPINSet: true,
              user: { ...current.user, isPIN: true, isPINSet: true },
              profile: { ...current.profile, isPIN: true, isPINSet: true },
            } as any);
          }
        }

        const target = pendingAccount;
        setPendingAccount(null);
        if (target) {
          navigateToAccountDetails(target);
        }
      } else {
        const errorMsg = response.message || strings.transactionPin.setFailed;
        setSetPinError(errorMsg);
        Toast.show({
          type: 'error',
          text2: errorMsg,
        });
      }
    } catch (error: any) {
      devDebugger.log('❌ [BankTransferAccounts] Error setting PIN:', error);
      const errorMsg = error?.message || strings.transactionPin.setFailed;
      setSetPinError(errorMsg);
      Toast.show({
        type: 'error',
        text2: errorMsg,
      });
    } finally {
      setIsSettingPin(false);
    }
  };

  const handleCloseSetPinModal = useCallback(() => {
    setShowSetPinModal(false);
    setSetPinError(undefined);
    setPendingAccount(null);
  }, []);

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleRefresh = useCallback(() => {
    void fetchBankAccounts(true, 1);
  }, [fetchBankAccounts]);

  const handleLoadMore = useCallback(() => {
    if (!isLoading && !isLoadingMore && !isRefreshing && hasMore) {
      void fetchBankAccounts(false, page + 1);
    }
  }, [isLoading, isLoadingMore, isRefreshing, hasMore, page, fetchBankAccounts]);

  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [selectedBank, setSelectedBank] = useState<BankAccountItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleMenuAction = useCallback((actionId: string, item: BankAccountItem) => {
    if (actionId === 'update') {
      const beneficiaryId = item.id || item._id;
      navigation.navigate('BankTransfer', {
        beneficiaryId,
        isUpdate: true,
        accountNumber: item.accountNumber || item.maskedAccountNumber || item.lastFourDigits || item.last4 || '',
        routingNumber: item.routingNumber || item.routingNumberMasked || item.transitNumber || '',
        bankingName: item.beneficiaryName || item.accountHolderName || item.nickname || item.bankingName || item.holderName || '',
        bankName: item.bankName || item.name || '',
        branchName: item.branchName || '',
        financialInstitutionId: (item as any).financialInstitutionId || (item as any).bankId || '',
        branchId: (item as any).financialInstitutionBranchId || (item as any).branchId || '',
      });
    } else if (actionId === 'delete') {
      setSelectedBank(item);
      setIsDeleteModalVisible(true);
    }
  }, [navigation]);

  const handleCloseDeleteModal = useCallback(() => {
    setIsDeleteModalVisible(false);
    setSelectedBank(null);
  }, []);

  const handleDeleteBank = useCallback(async () => {
    if (!selectedBank) return;

    setIsDeleting(true);
    try {
      const bankId = selectedBank.id || selectedBank._id;
      if (bankId) {
        const res = await BeneficiaryService.deleteBeneficiary(bankId);
        if (res && (res.success || res.statusCode === 200)) {
          Toast.showSuccess(res.message || t.deleteBeneficiarySuccess || '');
          setIsDeleteModalVisible(false);
          setSelectedBank(null);
          await fetchBankAccounts(true, 1);
          return;
        }

        Toast.showError(res?.message || t.deleteBeneficiaryFailed );
      }
    } catch (err: any) {
      devDebugger.log('[BankTransferAccounts] Delete bank error', err);
      Toast.showError(err?.message || t.deleteBeneficiaryFailed);
    } finally {
      setIsDeleting(false);
    }
  }, [selectedBank, fetchBankAccounts]);

  return {
    t,
    bankAccounts,
    isLoading,
    isRefreshing,
    isLoadingMore,
    isDeleteModalVisible,
    selectedBank,
    isDeleting,
    showSetPinModal,
    isSettingPin,
    setPinError,
    handleCloseSetPinModal,
    handleSetPinComplete,
    handleAddNewAccount,
    handleSelectAccount,
    handleGoBack,
    handleRefresh,
    handleLoadMore,
    handleMenuAction,
    handleCloseDeleteModal,
    handleDeleteBank,
  };
};

export default useBankTransferAccountsViewModel;
