// src/screens/common/Beneficiary/WithdrawMethod/useWithdrawMethodViewModel.ts

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import PaymentService, { SecurityQuestion } from '@config/paymentService';
import AuthService from '@config/authService';
import { useSystemStore } from '@store/useSystemStore';
import { useUserStore } from '@store/useUserStore';
import { Toast } from '@utils/ToastManager';
import strings from '@constants/strings';
import { devDebugger } from '@utils/devDebugger';
import { WithdrawalMethodType, WithdrawMethodRouteParams } from './types';

export const useWithdrawMethodViewModel = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const params: WithdrawMethodRouteParams = route.params || {};
  const t = strings.beneficiaryWithdrawMethod;

  const [selectedMethod, setSelectedMethod] = useState<WithdrawalMethodType>('standard');
  const [availableBalance, setAvailableBalance] = useState<number>(params.availableBalance ?? 0);
  const [isLoadingBalance, setIsLoadingBalance] = useState<boolean>(false);

  // Security Questions State (for Instant method)
  const [securityQuestions, setSecurityQuestions] = useState<SecurityQuestion[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>('');
  const [loadingQuestions, setLoadingQuestions] = useState<boolean>(false);

  // Mobile Number State (for Instant method)
  const [mobile, setMobile] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('1');
  const [countryCodesList, setCountryCodesList] = useState<{ label: string; value: string }[]>([]);

  // Guards to prevent duplicate/repeated API calls
  const hasFetchedBalanceRef = useRef(false);
  const hasFetchedQuestionsRef = useRef(false);
  const hasFetchedCodesRef = useRef(false);
  const hasFetchedSettingsRef = useRef(false);

  const { settings, fetchSettings } = useSystemStore();

  // Fetch Available Balance (once)
  const fetchWalletBalance = useCallback(async () => {
    if (hasFetchedBalanceRef.current) return;
    hasFetchedBalanceRef.current = true;

    try {
      setIsLoadingBalance(true);
      const userState = useUserStore.getState();
      const isClient = !!userState.clientProfile;

      if (isClient) {
        const clientRes = await PaymentService.getWalletDashboard();
        if (clientRes?.success && clientRes?.data) {
          const bal =
            clientRes.data.availableBalance ??
            clientRes.data.balance ??
            clientRes.data.totalInEscrow;
          if (bal !== undefined && bal !== null) {
            setAvailableBalance(Number(bal));
            return;
          }
        }
      }

      const contractorRes = await PaymentService.getContractorWalletDashboard();
      if (contractorRes?.success && contractorRes?.data) {
        const bal =
          contractorRes.data.availableBalance ??
          contractorRes.data.balance;
        if (bal !== undefined && bal !== null) {
          setAvailableBalance(Number(bal));
          return;
        }
      }

      if (!isClient) {
        const clientRes = await PaymentService.getWalletDashboard();
        if (clientRes?.success && clientRes?.data) {
          const bal =
            clientRes.data.availableBalance ??
            clientRes.data.balance ??
            clientRes.data.totalInEscrow;
          if (bal !== undefined && bal !== null) {
            setAvailableBalance(Number(bal));
            return;
          }
        }
      }
    } catch (error) {
      devDebugger.error('Failed to fetch wallet balance in WithdrawMethod:', error);
    } finally {
      setIsLoadingBalance(false);
    }
  }, []);

  // Fetch DCBank Security Questions (only for Instant method)
  const fetchSecurityQuestions = useCallback(async () => {
    if (hasFetchedQuestionsRef.current) return;
    hasFetchedQuestionsRef.current = true;

    try {
      setLoadingQuestions(true);
      const res = await PaymentService.getSecurityQuestions();
      if (res.success && res.data?.questions) {
        const questions = res.data.questions;
        setSecurityQuestions(questions);
        if (questions.length > 0) {
          setSelectedQuestionId(questions[0]._id);
        }
      }
    } catch (error) {
      hasFetchedQuestionsRef.current = false;
      devDebugger.error('Failed to fetch security questions:', error);
    } finally {
      setLoadingQuestions(false);
    }
  }, []);

  // Fetch Country Codes (only for Instant method)
  const fetchCountryCodes = useCallback(async () => {
    if (hasFetchedCodesRef.current) return;
    hasFetchedCodesRef.current = true;

    try {
      const response: any = await AuthService.getCountryCodes();
      let resultsArray: any[] = [];
      if (Array.isArray(response.results)) {
        resultsArray = response.results;
      } else if (response.data && Array.isArray(response.data.results)) {
        resultsArray = response.data.results;
      } else if (response.data?.results && Array.isArray(response.data.results.results)) {
        resultsArray = response.data.results.results;
      } else if (Array.isArray(response.data)) {
        resultsArray = response.data;
      } else if (Array.isArray(response)) {
        resultsArray = response;
      }

      if (resultsArray.length > 0) {
        const formattedCodes = resultsArray
          .map((item: any) => {
            const codeVal = String(item.countryCode || item.code || '').replace(/^\+/, '');
            return {
              label: `+${codeVal}`,
              value: codeVal,
            };
          })
          .filter((item: any) => Boolean(item.value));
        const uniqueCodes = formattedCodes.filter(
          (v: any, i: number, a: any[]) => a.findIndex((item: any) => item.value === v.value) === i
        );
        setCountryCodesList(uniqueCodes);
      }
    } catch (error) {
      hasFetchedCodesRef.current = false;
      devDebugger.error('Failed to fetch country codes:', error);
    }
  }, []);

  // 1. Fetch balance & settings on initial mount
  useEffect(() => {
    fetchWalletBalance();
    fetchSettings();
  }, [fetchWalletBalance, fetchSettings]);

  // 2. Fetch security questions & country codes lazily only when Instant is selected
  useEffect(() => {
    if (selectedMethod === 'instant') {
      if (securityQuestions.length === 0) {
        fetchSecurityQuestions();
      }
      if (countryCodesList.length === 0) {
        fetchCountryCodes();
      }
    }
  }, [selectedMethod, securityQuestions.length, countryCodesList.length, fetchSecurityQuestions, fetchCountryCodes]);

  // Selected Security Question details
  const selectedQuestion = useMemo(() => {
    return securityQuestions.find((q) => q._id === selectedQuestionId);
  }, [securityQuestions, selectedQuestionId]);

  const handleSelectMethod = useCallback((method: WithdrawalMethodType) => {
    setSelectedMethod(method);
  }, []);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleSubmit = useCallback(() => {
    if (selectedMethod === 'standard') {
      navigation.navigate('BankTransferAccounts', {
        withdrawalMethod: 'standard',
        fromWithdrawMethod: true,
      });
      return;
    }

    if (!selectedQuestionId) {
      Toast.show({
        type: 'error',
        text2: t.selectQuestionError,
      });
      return;
    }
    const cleanMobile = mobile.replace(/\D/g, '');
    if (!cleanMobile || cleanMobile.length !== 10) {
      Toast.show({
        type: 'error',
        text2: t.invalidMobileNumberError,
      });
      return;
    }

    const cleanCountryCode = String(parseInt(countryCode.replace(/\D/g, '') || '1', 10));

    const updatedRecipient = {
      ...(params.recipient || {}),
      id: 'bank_transfer',
      isBankTransfer: true,
      name: (params.recipient as any)?.name || 'Bank Transfer',
      withdrawalMethod: 'instant' as const,
      securityQuestionId: selectedQuestionId,
      securityQuestion: selectedQuestion?.securityQuestion,
      securityQuestionAnswer: selectedQuestion?.securityQuestionAnswer,
      phoneNumber: cleanMobile,
      mobileNumber: cleanMobile,
      phoneCountryCode: cleanCountryCode,
    };

    navigation.navigate('SendMoneyAmount', {
      recipient: updatedRecipient,
      availableBalance,
      fromBeneficiary: true,
      fromAddBeneficiary: params.fromAddBeneficiary,
    });
  }, [
    selectedMethod,
    selectedQuestionId,
    selectedQuestion,
    mobile,
    countryCode,
    params,
    navigation,
    availableBalance,
    t,
  ]);

  return {
    t,
    selectedMethod,
    availableBalance,
    isLoadingBalance,
    securityQuestions,
    selectedQuestionId,
    selectedQuestion,
    loadingQuestions,
    mobile,
    countryCode,
    countryCodesList,
    settings,
    setSelectedMethod: handleSelectMethod,
    setSelectedQuestionId,
    setMobile,
    setCountryCode,
    handleBack,
    handleSubmit,
  };
};
