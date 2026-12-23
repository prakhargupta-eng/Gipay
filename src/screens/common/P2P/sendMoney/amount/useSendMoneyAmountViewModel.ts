// src/screens/common/QRCode/sendMoney/amount/useSendMoneyAmountViewModel.ts

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { TextInput, BackHandler } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import p2pService, { P2PUser, P2PTransferResult } from '@config/p2pService';
import PaymentService from '@config/paymentService';
import BeneficiaryService, { WithdrawBeneficiaryPayload } from '@config/beneficiaryService';
import { Toast } from '@utils/ToastManager';
import strings, { CURRENCY } from '@constants/strings';
import { useUserStore } from '@store/useUserStore';
import { SystemSettings, useSystemStore } from '@store/useSystemStore';
import ContractorService from '@config/contractorService';
import AuthService from '@config/authService';
import { encryptPin } from '@utils/cryptoUtils';
import eventBus from '@utils/eventBus';
import { SOCKET_EVENTS, WalletTransactionStatusPayload } from '@utils/SocketProvider';
import { safeGoBack } from '../../navigationHelper';

export interface UseSendMoneyAmountViewModelProps {
  recipient?: P2PUser;
  initialAmount?: number | string;
  availableBalance?: number;
  onBack?: () => void;
  onSuccess?: (receipt: P2PTransferResult) => void;
  onUpdateBalance?: (newBalance: number) => void;
}

export const formatAmountWithCommas = (text: string): string => {
  const cleaned = text.replace(/,/g, '').replace(/[^0-9.]/g, '');
  if (!cleaned) return '';

  const parts = cleaned.split('.');
  if (parts.length > 2) return '';

  const integerPart = parts[0];
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (parts.length === 2) {
    const decimalPart = parts[1].slice(0, 2);
    return `${formattedInteger || '0'}.${decimalPart}`;
  }

  return formattedInteger;
};

export const getInitials = (name?: string) => {
  if (!name) return 'GP';
  const parts = name.trim().split(' ');
  if (parts.length > 1) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

export const useSendMoneyAmountViewModel = ({
  recipient: propRecipient,
  initialAmount: propInitialAmount,
  availableBalance: propAvailableBalance,
  onBack,
  onSuccess,
  onUpdateBalance,
}: UseSendMoneyAmountViewModelProps) => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const p2pStrings = strings.p2p;

  const recipient: P2PUser = useMemo(() => {
    return (
      propRecipient ||
      route.params?.recipient|| {
        id: 'unknown',
        name: 'Recipient',
        tag: '@recipient',
      }
    );
  }, [propRecipient, route.params?.recipient]);

  const { settings, fetchSettings } = useSystemStore();

  const [currentSettings, setCurrentSettings] = useState<SystemSettings | null>(
    () => useSystemStore.getState().settings
  );
  const [isSettingsLoading, setIsSettingsLoading] = useState(!useSystemStore.getState().settings);

  // Always fetch fresh system settings on mount and screen focus
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      setIsSettingsLoading(true);
      fetchSettings()
        .then((fresh) => {
          if (isMounted && fresh) {
            setCurrentSettings(fresh);
          }
        })
        .finally(() => {
          if (isMounted) {
            setIsSettingsLoading(false);
          }
        });

      return () => {
        isMounted = false;
      };
    }, [fetchSettings])
  );

  const activeSettings = currentSettings || settings || useSystemStore.getState().settings;

  const isBankTransfer = Boolean(
    (recipient as any)?.isBankTransfer ||
    recipient?.id === 'bank_transfer' ||
    (recipient as any)?.bankDetails ||
    (recipient as any)?.bankName
  );

  const rawMin = isBankTransfer ? activeSettings?.beneficiaryMin : activeSettings?.sendMoneyMin;
  const rawMax = isBankTransfer ? activeSettings?.beneficiaryMax : activeSettings?.sendMoneyMax;


  const sendMoneyMin = rawMin !== undefined && rawMin > 0 ? rawMin : 0;
  const sendMoneyMax = rawMax !== undefined && rawMax > 0 ? rawMax : 0;

  const sendMoneyMaxRef = useRef(sendMoneyMax);
  sendMoneyMaxRef.current = sendMoneyMax;

  const initialAmount = propInitialAmount ?? route.params?.initialAmount;
  const initialBalance = propAvailableBalance ?? route.params?.availableBalance;

  const [currentBalance, setCurrentBalance] = useState<number>(initialBalance ?? 0);
  const [amountStr, setAmountStr] = useState<string>(
    initialAmount ? formatAmountWithCommas(String(initialAmount)) : ''
  );
  const [note, setNote] = useState('');
  const noteInputRef = useRef<TextInput>(null);

  // PIN & Transfer states
  const [showPinModal, setShowPinModal] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [pinError, setPinError] = useState<string | undefined>(undefined);
  const [successReceipt, setSuccessReceipt] = useState<P2PTransferResult | null>(null);

  useEffect(() => {
    const subscription = eventBus.addListener(
      SOCKET_EVENTS.WALLET_TRANSACTION_STATUS,
      (payload: WalletTransactionStatusPayload) => {
        if (!payload) return;
        const normalizedStatus = String(payload.status || '').toLowerCase();
        if (normalizedStatus !== 'success' && normalizedStatus !== 'completed') return;

        setSuccessReceipt((prev) => {
          if (!prev) return prev;
          const raw = prev.rawTransfer as any;
          const currentMongoId = raw?._id || raw?.id;
          const currentTxId = prev.transactionId || raw?.transactionId;
          const matchesId =
            (currentMongoId && payload._id && currentMongoId === payload._id) ||
            (currentTxId && payload.transactionId && currentTxId === payload.transactionId);
          const matchesTypeWithoutId =
            !currentMongoId &&
            !currentTxId &&
            (payload.transactionType === 'withdrawal' ||
              payload.transactionType === 'eftWithdrawal' ||
              payload.transactionType === 'beneficiaryWithdrawal');

          if (!matchesId && !matchesTypeWithoutId) return prev;

          return {
            ...prev,
            status: 'SUCCESS',
            ...(payload.netAmount != null
              ? { netAmount: Number(payload.netAmount), amount: Number(payload.netAmount) }
              : payload.amount != null
              ? { amount: Number(payload.amount) }
              : {}),
          };
        });
      }
    );

    return () => {
      subscription.remove();
    };
  }, []);

  // Fetch available balance if not supplied as prop or route params
  useEffect(() => {
    if (propAvailableBalance !== undefined || route.params?.availableBalance !== undefined) {
      const bal = propAvailableBalance ?? route.params?.availableBalance;
      if (bal !== undefined && bal !== null) {
        setCurrentBalance(Number(bal));
      }
      return;
    }

    const fetchWalletBalance = async () => {
      try {
        const userState = useUserStore.getState();
        const isClient = !!userState.clientProfile;

        // If client, fetch client wallet dashboard first
        if (isClient) {
          const clientRes = await PaymentService.getWalletDashboard();
          if (clientRes?.success && clientRes?.data) {
            const bal =
              clientRes.data.availableBalance ??
              clientRes.data.balance ??
              clientRes.data.totalInEscrow;
            if (bal !== undefined && bal !== null) {
              setCurrentBalance(Number(bal));
              return;
            }
          }
        }

        // Try contractor wallet dashboard
        const contractorRes = await PaymentService.getContractorWalletDashboard();
        if (contractorRes?.success && contractorRes?.data) {
          const bal =
            contractorRes.data.availableBalance ??
            contractorRes.data.balance;
          if (bal !== undefined && bal !== null) {
            setCurrentBalance(Number(bal));
            return;
          }
        }

        // Fallback to client wallet dashboard if contractor failed or profile wasn't client
        if (!isClient) {
          const clientRes = await PaymentService.getWalletDashboard();
          if (clientRes?.success && clientRes?.data) {
            const bal =
              clientRes.data.availableBalance ??
              clientRes.data.balance ??
              clientRes.data.totalInEscrow;
            if (bal !== undefined && bal !== null) {
              setCurrentBalance(Number(bal));
              return;
            }
          }
        }
      } catch {
        // Keep initial balance
      }
    };

    fetchWalletBalance();
  }, [propAvailableBalance]);

  const amountStrRef = useRef(amountStr);
  amountStrRef.current = amountStr;

  const isDismissingReceiptRef = useRef(false);
  const successReceiptRef = useRef(successReceipt);
  successReceiptRef.current = successReceipt;

  const handleDismissReceipt = useCallback(() => {
    if (isDismissingReceiptRef.current) {
      return;
    }
    isDismissingReceiptRef.current = true;
    setSuccessReceipt(null);

    const state = navigation.getState?.();
    const routes = state?.routes || [];
    const currentIndex = typeof state?.index === 'number' ? state.index : routes.length - 1;
    const previousRoute = currentIndex > 0 ? routes[currentIndex - 1] : null;

    // Case: User came from QR code scanner -> dismiss all views back to root screen
    const isFromQrCode = routes.some((r: any) => r.name === 'ScanQRCode');
    if (isFromQrCode) {
      if (typeof navigation.popToTop === 'function') {
        try {
          navigation.popToTop();
          return;
        } catch {
          // Fallback below
        }
      }
      if (typeof navigation.pop === 'function' && currentIndex > 0) {
        try {
          navigation.pop(Math.min(3, currentIndex));
          return;
        } catch {
          // Fallback below
        }
      }
      safeGoBack(navigation);
      return;
    }

    // Check if user came from repayments mode or details screen
    const isFromRepayment = Boolean(
      route.params?.fromRepayment ||
      route.params?.fromReceiptDetails ||
      route.params?.fromDetails ||
      previousRoute?.name === 'TransferReceiptDetails'
    );

    // Case: User came from repayments / details screen -> pop views to land on Send Money page
    if (isFromRepayment) {
      if (typeof navigation.pop === 'function') {
        try {
          const sendMoneyRouteIndex = routes.findIndex((r: any) => r.name === 'SendMoneyP2P');
          if (sendMoneyRouteIndex !== -1 && currentIndex > sendMoneyRouteIndex) {
            navigation.pop(currentIndex - sendMoneyRouteIndex);
            return;
          }
          if (previousRoute?.name === 'TransferReceiptDetails' && currentIndex >= 2) {
            navigation.pop(2);
            return;
          }
          if (currentIndex > 0) {
            navigation.pop();
            return;
          }
        } catch {
          // Fallback below
        }
      }
      if (navigation && typeof navigation.goBack === 'function' && navigation.canGoBack()) {
        navigation.goBack();
        return;
      }
      safeGoBack(navigation);
      return;
    }

    // Case: Beneficiary withdrawal flow -> ALWAYS pop back to Wallet/root, never push
    if (route.params?.fromBeneficiary || route.params?.fromAddBeneficiary) {
      if (typeof navigation.popToTop === 'function') {
        try {
          navigation.popToTop();
          return;
        } catch {
          // Fallback below
        }
      }
      if (typeof navigation.pop === 'function') {
        try {
          const rootIndex = routes.findIndex(
            (r: any) =>
              r.name === 'ContractorTabs' ||
              r.name === 'ClientTabBar' ||
              r.name === 'Wallet' ||
              r.name === 'WalletScreen'
          );
          if (rootIndex !== -1 && currentIndex > rootIndex) {
            navigation.pop(currentIndex - rootIndex);
            return;
          }
          if (currentIndex > 0) {
            navigation.pop(currentIndex);
            return;
          }
        } catch {
          // Fallback below
        }
      }
      if (navigation && typeof navigation.goBack === 'function' && navigation.canGoBack()) {
        navigation.goBack();
        return;
      }
      safeGoBack(navigation);
      return;
    }

    // Default flow: Return to SendMoneyP2P or previous screen (ALWAYS pop)
    if (typeof navigation.pop === 'function') {
      try {
        const sendMoneyRouteIndex = routes.findIndex((r: any) => r.name === 'SendMoneyP2P');
        if (sendMoneyRouteIndex !== -1 && currentIndex > sendMoneyRouteIndex) {
          navigation.pop(currentIndex - sendMoneyRouteIndex);
          return;
        }
        if (currentIndex > 0) {
          navigation.pop();
          return;
        }
      } catch {
        // Fallback below
      }
    }

    if (navigation && typeof navigation.goBack === 'function' && navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    safeGoBack(navigation);
  }, [navigation, route.params]);

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
      return;
    }

    if (navigation && typeof navigation.goBack === 'function' && navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    safeGoBack(navigation);
  }, [onBack, navigation]);

  // Handle swipe-back gesture or navigation back action when success receipt is active
  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      if (isDismissingReceiptRef.current) {
        // Dismissal already handled, allow navigation
        return;
      }

      if (successReceiptRef.current) {
        e.preventDefault();
        handleDismissReceipt();
      }
    });

    return unsubscribe;
  }, [navigation, handleDismissReceipt]);

  // Handle physical/hardware back button on Android
  useEffect(() => {
    const onHardwareBack = () => {
      if (successReceiptRef.current) {
        handleDismissReceipt();
        return true;
      }
      if (showPinModal) {
        setShowPinModal(false);
        setPinError(undefined);
        return true;
      }
      handleBack();
      return true;
    };

    const backSubscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onHardwareBack
    );

    return () => {
      backSubscription.remove();
    };
  }, [handleBack, handleDismissReceipt, showPinModal]);

  const maxDigits = useMemo(() => {
    return String(Math.floor(sendMoneyMax || 1000000)).length;
  }, [sendMoneyMax]);

  const maxAmountLength = useMemo(() => {
    const commas = Math.max(0, Math.floor((maxDigits - 1) / 3));
    return maxDigits + commas + 3; // e.g. for 2000 (4 digits): 4 + 1 + 3 = 8 ('2,000.00')
  }, [maxDigits]);

  const handleAmountChange = useCallback((text: string) => {
    let cleaned = text.replace(/[^0-9.]/g, '');
    if (!cleaned) {
      setAmountStr('');
      return;
    }
    const parts = cleaned.split('.');
    let integerPart = parts[0];
    let decimalPart = parts.length > 1 ? parts.slice(1).join('') : null;

    // Handle leading zeros: "0" is allowed; multiple zeros collapse to "0"; "05" becomes "5"
    if (integerPart.length > 1 && integerPart.startsWith('0')) {
      integerPart = integerPart.replace(/^0+/, '') || '0';
    }

    // Limit maximum integer digits to the digit count of sendMoneyMax (e.g. 2000 -> 4 digits max)
    const maxIntDigits = String(Math.floor(sendMoneyMaxRef.current || 1000000)).length;
    if (integerPart.length > maxIntDigits) {
      integerPart = integerPart.slice(0, maxIntDigits);
    }

    if (decimalPart !== null) {
      decimalPart = decimalPart.slice(0, 2);
    }

    let formatted = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (decimalPart !== null) {
      formatted += '.' + decimalPart;
    }
    setAmountStr(formatted);
  }, []);

  const rawAmount = amountStr.replace(/,/g, '');
  const parsedAmount = Number.parseFloat(rawAmount);
  const isValidAmount = !Number.isNaN(parsedAmount) && parsedAmount > 0;
  const isOutOfRange =
    amountStr.length > 0 &&
    !Number.isNaN(parsedAmount) &&
    (parsedAmount < sendMoneyMin || parsedAmount > sendMoneyMax);
  const isInsufficient = isValidAmount && parsedAmount > currentBalance;

  const limitText = useMemo(() => {
    return p2pStrings.limitText(sendMoneyMin, sendMoneyMax, CURRENCY);
  }, [sendMoneyMin, sendMoneyMax, p2pStrings]);

  const isBeneficiary = Boolean(
    isBankTransfer ||
    (recipient as any)?.beneficiaryId ||
    (recipient as any)?.bankAccountId ||
    (recipient as any)?.withdrawalMethod ||
    route.params?.fromBeneficiary ||
    route.params?.fromAddBeneficiary
  );

  const isInstant = Boolean(
    (recipient as any)?.withdrawalMethod === 'instant' ||
    (route.params as any)?.withdrawalMethod === 'instant'
  );

  const withdrawalFeePercent = useMemo(() => {
    const feeSettings = activeSettings || settings || useSystemStore.getState().settings;
    if (isInstant) {
      if (feeSettings?.instantPayoutFeePercent != null) {
        return Number(feeSettings.instantPayoutFeePercent);
      }
      if ((recipient as any)?.instantPayoutFeePercent != null) {
        return Number((recipient as any).instantPayoutFeePercent);
      }
      return 4;
    }
    if (feeSettings?.withdrawalFee != null) {
      return Number(feeSettings.withdrawalFee);
    }
    const rawFee =
      (recipient as any)?.withdrawalFee ??
      (recipient as any)?.fee ??
      route.params?.fee;
    return Number.isFinite(Number(rawFee)) ? Number(rawFee) : 2;
  }, [isInstant, activeSettings, settings, recipient, route.params]);

  const earningFee = withdrawalFeePercent;

  const feeAmount = useMemo(() => {
    if (!isValidAmount || !withdrawalFeePercent || withdrawalFeePercent <= 0) {
      return 0;
    }
    return Number(((parsedAmount * withdrawalFeePercent) / 100).toFixed(2));
  }, [isValidAmount, parsedAmount, withdrawalFeePercent]);

  const netReceivedAmount = useMemo(() => {
    if (!isValidAmount) return 0;
    if (!withdrawalFeePercent || withdrawalFeePercent <= 0) return parsedAmount;
    return Number(Math.max(0, parsedAmount - feeAmount).toFixed(2));
  }, [isValidAmount, parsedAmount, feeAmount, withdrawalFeePercent]);

  const handleContinue = useCallback(() => {
    // Re-verify against the absolute latest settings from store
    const latestSettings = useSystemStore.getState().settings || activeSettings;
    const latestRawMin = isBankTransfer ? latestSettings?.beneficiaryMin : latestSettings?.sendMoneyMin;
    const latestRawMax = isBankTransfer ? latestSettings?.beneficiaryMax : latestSettings?.sendMoneyMax;
    const effectiveMin =
      latestRawMin !== undefined && latestRawMin > 0
        ? latestRawMin
        : sendMoneyMin;
    const effectiveMax =
      latestRawMax !== undefined && latestRawMax > 0
        ? latestRawMax
        : sendMoneyMax;

    if (!isValidAmount) {
      Toast.show({ type: 'error', text2: p2pStrings.enterValidAmount });
      return;
    }
    if (parsedAmount < effectiveMin || parsedAmount > effectiveMax) {
      Toast.show({
        type: 'error',
        text2: p2pStrings.amountRangeError(effectiveMin, effectiveMax, CURRENCY),
      });
      return;
    }
    if (parsedAmount > currentBalance) {
      Toast.show({
        type: 'error',
        text2: p2pStrings.insufficientBalance,
      });
      return;
    }

    // Check self-transfer before opening PIN modal
    const userState = useUserStore.getState();
    const currentUser = userState.clientProfile?.user || userState.profile?.user;
    const myId = currentUser?._id || (currentUser as any)?.id || (userState.clientProfile?.profile as any)?._id;
    const myGigpayId = currentUser?.gigpayId || userState.profile?.gigpayId || userState.clientProfile?.gigpayId;
    const myEmail = currentUser?.email?.toLowerCase();
    const myPhone = currentUser?.mobile || (userState.profile?.user as any)?.phone;

    const isSelfTransfer =
      (myId && (recipient.id === myId || (recipient as any)?._id === myId)) ||
      (myGigpayId && (recipient.gigpayId === myGigpayId || recipient.tag?.replace(/^@/, '') === myGigpayId)) ||
      (myEmail && recipient.email && recipient.email.toLowerCase() === myEmail) ||
      (myPhone && recipient.phone && recipient.phone === myPhone);

    if (isSelfTransfer) {
      Toast.show({ type: 'error', text2: 'You cannot transfer funds to yourself.' });
      return;
    }

    setPinError(undefined);
    setShowPinModal(true);
  }, [isValidAmount, parsedAmount, currentBalance, activeSettings, p2pStrings, sendMoneyMin, sendMoneyMax, recipient, isBankTransfer]);

  const handlePinComplete = useCallback(
    async (pin: string, encryptedPin?: string) => {
      if (parsedAmount > currentBalance) {
        setShowPinModal(false);
        Toast.show({
          type: 'error',
          text2: p2pStrings.insufficientBalance,
        });
        return;
      }

      setIsTransferring(true);
      setPinError(undefined);

      try {
        const userState = useUserStore.getState();
        const currentUser = userState.clientProfile?.user || userState.profile?.user;
        const myId = currentUser?._id || (currentUser as any)?.id || (userState.clientProfile?.profile as any)?._id;
        const myGigpayId = currentUser?.gigpayId || userState.profile?.gigpayId || userState.clientProfile?.gigpayId;
        const myEmail = currentUser?.email?.toLowerCase();
        const myPhone = currentUser?.mobile || (userState.profile?.user as any)?.phone;

        // 1. First verify transaction PIN
        const encPin = encryptedPin || encryptPin(pin).encryptedPin;
        const isClient = !!userState.clientProfile;
        const verifyRes = isClient
          ? await AuthService.verifyTransactionPin({ transactionPin: encPin })
          : await ContractorService.verifyTransactionPin({ transactionPin: encPin });

        if (!verifyRes?.success) {
          const errorMsg = verifyRes?.message || strings.transactionPin?.incorrectPin || 'Incorrect PIN. Please try again.';
          setPinError(errorMsg);
          Toast.show({ type: 'error', text2: errorMsg });
          return;
        }

        // 2. Check if this is a Bank Transfer / Withdrawal flow
        const isWithdrawalFlow = Boolean(
          (recipient as any)?.withdrawalMethod ||
          (recipient as any)?.isBankTransfer ||
          (recipient as any)?.beneficiaryId ||
          (recipient as any)?.bankAccountId ||
          route.params?.fromBeneficiary ||
          route.params?.fromAddBeneficiary
        );

        if (isWithdrawalFlow) {
          const beneficiaryId =
            (recipient as any)?.beneficiaryId ||
            (recipient as any)?.bankAccountId ||
            ((recipient as any)?.id !== 'bank_transfer' ? (recipient as any)?.id : '') ||
            (recipient as any)?._id ||
            '';

          const withdrawMethod: 'standard' | 'instant' =
            (recipient as any)?.withdrawalMethod === 'instant' ? 'instant' : 'standard';

          const withdrawPayload: WithdrawBeneficiaryPayload = {
            amount: parsedAmount,
            method: withdrawMethod,
            ...(withdrawMethod === 'standard' && beneficiaryId ? { beneficiaryId } : {}),
            ...(note.trim() ? { note: note.trim() } : {}),
          };

          if (withdrawMethod === 'instant') {
            if ((recipient as any)?.securityQuestionId) {
              withdrawPayload.securityQuestionId = (recipient as any).securityQuestionId;
            }
            const rawPhone = String(
              (recipient as any)?.phoneNumber ||
              (recipient as any)?.mobileNumber ||
              (recipient as any)?.phone ||
              (recipient as any)?.mobile ||
              ''
            ).replace(/\D/g, '');
            if (rawPhone) {
              withdrawPayload.phoneNumber = rawPhone;
            }
            const rawCountry = String(
              (recipient as any)?.phoneCountryCode ||
              (recipient as any)?.countryCode ||
              '1'
            ).replace(/\D/g, '');
            withdrawPayload.phoneCountryCode = rawCountry || '1';
          }

          const withdrawRes = await BeneficiaryService.withdraw(withdrawPayload);

          if (!withdrawRes?.success) {
            const errorMsg =
              withdrawRes?.message ||
              strings.auth?.contractor?.wallet?.withdrawFailed ||
              'Withdrawal failed. Please try again.';
            setPinError(errorMsg);
            Toast.show({ type: 'error', text2: errorMsg });
            return;
          }

          setShowPinModal(false);

          const rawData = withdrawRes?.data as any;
          const tx = withdrawRes?.data?.transaction || rawData || {};
          const txStatus = String(tx?.status || '').toUpperCase();
          const status: 'COMPLETED' | 'PENDING' | 'FAILED' | 'SUCCESS' =
            txStatus === 'PENDING'
              ? 'PENDING'
              : txStatus === 'FAILED'
              ? 'FAILED'
              : 'COMPLETED';

          const newBal =
            typeof withdrawRes?.data?.availableBalance === 'number'
              ? withdrawRes.data.availableBalance
              : Math.max(0, currentBalance - parsedAmount);

          const backendNetAmount = withdrawRes?.data?.netAmount ?? tx.netAmount;
          const calculatedNetAmount = Number(Math.max(0, parsedAmount - feeAmount).toFixed(2));
          const netAmount =
            backendNetAmount !== undefined && backendNetAmount !== null
              ? Number(backendNetAmount)
              : calculatedNetAmount;
          const backendFee = withdrawRes?.data?.fee ?? tx.fee;
          const appliedFee =
            backendFee !== undefined && backendFee !== null
              ? Number(backendFee)
              : feeAmount;

          const result: P2PTransferResult = {
            transactionId:
              tx.transactionId ||
              rawData?.transactionId ||
              rawData?.id ||
              rawData?._id ||
              `TX-${Date.now()}`,
            amount: isWithdrawalFlow && (appliedFee > 0 || netAmount !== parsedAmount)
              ? netAmount
              : Number(tx.amount ?? parsedAmount),
            netAmount,
            grossAmount: Number(tx.amount ?? parsedAmount),
            fee: appliedFee,
            recipient,
            date: new Date().toISOString(),
            note: note.trim() || undefined,
            status,
            balanceAfter: newBal,
            rawTransfer: {
              ...tx,
              amount: Number(tx.amount ?? parsedAmount),
              fee: appliedFee,
              netAmount,
            } as any,
          };

          setSuccessReceipt(result);

          setCurrentBalance(newBal);
          if (onUpdateBalance) {
            onUpdateBalance(newBal);
          }
          if (onSuccess) {
            onSuccess(result);
          }
          return;
        }

        // 3. Regular P2P Transfer: Resolve recipient identifier using receiver details
        let recipientIdentifier = '';
        if (recipient.id && recipient.id !== 'unknown' && recipient.id !== myId) {
          recipientIdentifier = recipient.id;
        } else if (recipient.gigpayId && recipient.gigpayId !== myGigpayId) {
          recipientIdentifier = recipient.gigpayId;
        } else if (recipient.email && (!myEmail || recipient.email.toLowerCase() !== myEmail)) {
          recipientIdentifier = recipient.email;
        } else if (recipient.phone && (!myPhone || recipient.phone !== myPhone)) {
          recipientIdentifier = recipient.phone;
        } else if (recipient.tag && recipient.tag.replace(/^@/, '') !== myGigpayId) {
          recipientIdentifier = recipient.tag.replace(/^@/, '');
        } else {
          recipientIdentifier = recipient.id || recipient.gigpayId || '';
        }

        if (
          (myId && recipientIdentifier === myId) ||
          (myGigpayId && recipientIdentifier === myGigpayId) ||
          (myEmail && recipientIdentifier.toLowerCase() === myEmail) ||
          (myPhone && recipientIdentifier === myPhone)
        ) {
          const errorMsg = 'You cannot transfer funds to yourself.';
          setPinError(errorMsg);
          Toast.show({ type: 'error', text2: errorMsg });
          return;
        }

        // 4. Execute P2P transfer without sending pin
        const result = await p2pService.executeTransfer(
          {
            recipientIdentifier,
            amount: parsedAmount,
            note: note.trim() || undefined,
          },
          recipient
        );

        setShowPinModal(false);
        setSuccessReceipt(result);

        const newBal =
          result.balanceAfter !== undefined
            ? result.balanceAfter
            : Math.max(0, currentBalance - parsedAmount);

        setCurrentBalance(newBal);
        if (onUpdateBalance) {
          onUpdateBalance(newBal);
        }
        if (onSuccess) {
          onSuccess(result);
        }
      } catch (err: any) {
        const errorMsg = err?.message || 'Transfer failed. Please check your PIN and balance.';
        setPinError(errorMsg);
        Toast.show({ type: 'error', text2: errorMsg });
      } finally {
        setIsTransferring(false);
      }
    },
    [recipient, parsedAmount, note, currentBalance, onUpdateBalance, onSuccess]
  );

  const handleClosePinModal = useCallback(() => {
    setShowPinModal(false);
    setPinError(undefined);
  }, []);

  const bankName =
    (recipient as any)?.bankName ||
    (recipient as any)?.bankDetails?.bankName ||
    'Bank Account';

  const displayName = (recipient as any)?.bankingName || recipient.name;

  const { profile, clientProfile } = useUserStore();
  const currentUser = clientProfile?.user || profile?.user;
  const currentUserName = useMemo(() => {
    return (
      currentUser?.fullname ||
      currentUser?.fullName ||
      clientProfile?.fullName ||
      clientProfile?.profile?.contactPersonName ||
      profile?.user?.fullname ||
      profile?.user?.fullName ||
      ''
    ).trim();
  }, [currentUser, clientProfile, profile]);

  const payingName = currentUserName || displayName;

  const displaySuccessAmount = useMemo(() => {
    if (!successReceipt) return undefined;
    const raw: any = successReceipt.rawTransfer;
    if (successReceipt.netAmount !== undefined && successReceipt.netAmount !== null) {
      return successReceipt.netAmount;
    }
    if (raw?.netAmount !== undefined && raw?.netAmount !== null) {
      return Number(raw.netAmount);
    }
    if (isBeneficiary && (feeAmount > 0 || withdrawalFeePercent > 0)) {
      return netReceivedAmount;
    }
    return successReceipt.amount;
  }, [successReceipt, isBeneficiary, feeAmount, withdrawalFeePercent, netReceivedAmount]);

  return {
    recipient,
    displayName,
    payingName,
    isBankTransfer,
    isBeneficiary,
    isInstant,
    earningFee,
    withdrawalFeePercent,
    feeAmount,
    netReceivedAmount,
    bankName,
    currentBalance,
    amountStr,
    note,
    setNote,
    noteInputRef,
    handleAmountChange,
    isValidAmount,
    isInsufficient,
    isOutOfRange,
    sendMoneyMin,
    sendMoneyMax,
    maxDigits,
    maxAmountLength,
    limitText,
    isSettingsLoading,
    parsedAmount,
    handleContinue,
    handleBack,
    showPinModal,
    isTransferring,
    pinError,
    handlePinComplete,
    handleClosePinModal,
    successReceipt,
    displaySuccessAmount,
    handleDismissReceipt,
    p2pStrings,
  };
};
