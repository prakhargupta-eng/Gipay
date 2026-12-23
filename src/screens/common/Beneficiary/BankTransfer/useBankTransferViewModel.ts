// src/screens/common/Beneficiary/BankTransfer/useBankTransferViewModel.ts

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import BeneficiaryService from '@config/beneficiaryService';
import PaymentService from '@config/paymentService';
import { Toast } from '@utils/ToastManager';
import strings from '@constants/strings';
import { devDebugger } from '@utils/devDebugger';
import { BankTransferRouteParams } from './types';

export const formatAccountNumber = (val: string): string => {
  const digits = val.replace(/\D/g, '').slice(0, 14);
  const parts: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    parts.push(digits.slice(i, i + 4));
  }
  return parts.join(' ');
};

export const getInitialBankingName = (paramsName?: string): string => {
  return paramsName?.trim() || '';
};

export const useBankTransferViewModel = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const params: BankTransferRouteParams = route.params || {};
  const t = strings.bankTransfer;

  const isUpdate = Boolean(params.isUpdate);
  const isReadOnly = Boolean(params.isReadOnly) && !isUpdate;
  const isFirstTime = !params.beneficiaryId && !isUpdate;

  const [isLoading, setIsLoading] = useState<boolean>(Boolean(params.beneficiaryId));
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Receiver's Bank Details
  const [accountNumber, setAccountNumber] = useState<string>(
    params.accountNumber ? formatAccountNumber(params.accountNumber) : ''
  );
  const [routingNumber, setRoutingNumber] = useState<string>(params.routingNumber || '');
  const [bankingName, setBankingName] = useState<string>(() =>
    getInitialBankingName(params.bankingName)
  );
  const [bankName, setBankName] = useState<string>(params.bankName || '');
  const [branchName, setBranchName] = useState<string>(params.branchName || '');
  const [transitNumber, setTransitNumber] = useState<string>('');

  // Financial Institution / Branch dropdown lists
  const [bankList, setBankList] = useState<any[]>([]);
  const [branchList, setBranchList] = useState<any[]>([]);
  const [selectedBankId, setSelectedBankId] = useState<string>(
    params.financialInstitutionId || ''
  );
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    params.branchId || params.financialInstitutionBranchId || ''
  );
  const [isBanksLoading, setIsBanksLoading] = useState<boolean>(false);
  const [isBranchesLoading, setIsBranchesLoading] = useState<boolean>(false);

  const [manuallyVerified, setManuallyVerified] = useState(false);
  const [isBeneficiaryVerified, setIsBeneficiaryVerified] = useState(false);

  // Initial values baseline to detect if user changed anything in update mode
  const initialValuesRef = useRef({
    accountNumber: params.accountNumber ? formatAccountNumber(params.accountNumber) : '',
    routingNumber: params.routingNumber || '',
    bankingName: getInitialBankingName(params.bankingName),
    bankName: params.bankName || '',
    branchName: params.branchName || '',
    selectedBankId: params.financialInstitutionId || '',
    selectedBranchId: params.branchId || params.financialInstitutionBranchId || '',
  });

  // Fetch branches by financial institution ID
  const getBranches = useCallback(async (financialInstitutionId: string) => {
    if (
      !financialInstitutionId ||
      financialInstitutionId === 'undefined' ||
      financialInstitutionId === 'null'
    ) {
      setBranchList([]);
      return [];
    }
    try {
      setIsBranchesLoading(true);
      const response = await PaymentService.getBranches(financialInstitutionId);
      if (response?.success) {
        const branchesRaw =
          response?.data?.branches ||
          response?.data?.results?.branches ||
          (response as any)?.results?.branches ||
          (Array.isArray(response?.data) ? response?.data : []);

        const formattedBranches =
          branchesRaw
            .map((item: any) => {
              let bId = '';
              if (item.id != null) {
                bId = String(item.id);
              } else if (item._id != null) {
                bId = String(item._id);
              } else if (item.branchId != null) {
                bId = String(item.branchId);
              }
              return {
                id: bId,
                branchId: bId,
                dcbankBranchId: item.branchId != null ? String(item.branchId) : '',
                value: `${item.cityName || ''}${item.cityName && item.address1 ? ' - ' : ''}${item.address1 || item.description || ''}`,
                routingNumber: String(item.routingNumber || ''),
                transitNumber: item.transitNumber,
                originalData: item,
              };
            })
            .filter((item: any) => Boolean(item.id)) || [];

        setBranchList(formattedBranches);

        if (formattedBranches.length === 0) {
          Toast.show({
            type: 'info',
            text2:
              strings.common?.addBankAccount?.noBranchesAvailable ||
              'Selected bank has no valid transit number. Please select another bank.',
          });
        }

        return formattedBranches;
      }
    } catch (error) {
      devDebugger.log('[BankTransfer] Get Branches Error =>', error);
    } finally {
      setIsBranchesLoading(false);
    }
    return [];
  }, []);

  // Fetch financial institutions (banks)
  const getBanks = useCallback(async () => {
    try {
      setIsBanksLoading(true);
      const response = await PaymentService.getFinancialInstitutions();
      if (response?.success) {
        const rawData = response?.data as any;
        const rawList =
          rawData?.results?.financialInstitutions ||
          rawData?.financialInstitutions ||
          (Array.isArray(rawData) ? rawData : []);

        const banks =
          rawList
            .map((item: any) => {
              let bankId = '';
              if (item.id != null) {
                bankId = String(item.id);
              } else if (item._id != null) {
                bankId = String(item._id);
              } else if (item.financialInstitutionId != null) {
                bankId = String(item.financialInstitutionId);
              }
              return {
                id: bankId,
                value: item.description || item.name || '',
                bankNumber: item.bankNumber,
                financialInstitutionId: bankId,
                dcbankInstitutionId: item.financialInstitutionId != null ? String(item.financialInstitutionId) : '',
                originalData: item,
              };
            })
            .filter((b: any) => Boolean(b.id)) || [];

        setBankList(banks);
        return banks;
      }
    } catch (error) {
      devDebugger.log('[BankTransfer] Get Banks Error =>', error);
    } finally {
      setIsBanksLoading(false);
    }
    return [];
  }, []);

  // Load banks on mount
  useEffect(() => {
    void getBanks();
  }, [getBanks]);

  // Match selected bank from bankList in update mode if selectedBankId not set yet
  useEffect(() => {
    if (!selectedBankId && (bankName || params.bankName) && bankList.length > 0) {
      const searchName = (bankName || params.bankName || '').toLowerCase().trim();
      const found = bankList.find(
        (b: any) =>
          b.value?.toLowerCase()?.trim() === searchName ||
          b.id === bankName ||
          b.id === params.bankName ||
          b.dcbankInstitutionId === bankName ||
          b.dcbankInstitutionId === params.bankName
      );
      if (found) {
        setSelectedBankId(found.id);
        if (!initialValuesRef.current.selectedBankId) {
          initialValuesRef.current.selectedBankId = found.id;
        }
        void getBranches(found.id);
      }
    }
  }, [bankList, bankName, params.bankName, selectedBankId, getBranches]);

  // Fetch beneficiary details if beneficiaryId is provided
  useEffect(() => {
    let isMounted = true;
    const fetchBeneficiary = async (id: string) => {
      setIsLoading(true);
      try {
        const [beneficiaryRes, banks] = await Promise.all([
          BeneficiaryService.getBeneficiaryById(id),
          getBanks(),
        ]);
        if (!isMounted) return;

        if (beneficiaryRes && (beneficiaryRes.success || beneficiaryRes.data)) {
          let data = beneficiaryRes.data as any;
          if (data && typeof data === 'object') {
            if (Array.isArray(data.results)) {
              data = data.results[0] || data;
            } else if (data.results && typeof data.results === 'object') {
              data = data.results;
            } else if (Array.isArray(data.data)) {
              data = data.data[0] || data;
            } else if (data.data && typeof data.data === 'object') {
              data = data.data;
            }
          }

          if (data) {
            const rawAccount = data.accountNumber || data.maskedAccountNumber || data.lastFourDigits || params.accountNumber || '';
            const rawRouting = data.routingNumber || data.routingNumberMasked || (data.transitNumber != null ? String(data.transitNumber) : '') || params.routingNumber || '';
            const rawBankingName = data.beneficiaryName || data.accountHolderName || data.nickname || params.bankingName || '';
            const rawBankName = data.bankName || params.bankName || '';
            const rawBranchName = data.branchName || params.branchName || '';
            const targetBankId = String(data.bankId || data.financialInstitutionId || params.financialInstitutionId || '');
            const targetBranchId = String(data.branchId || data.financialInstitutionBranchId || params.branchId || '');
            const rawTransit = data.transitNumber != null ? String(data.transitNumber) : '';

            if (rawAccount) setAccountNumber(formatAccountNumber(rawAccount));
            if (rawRouting) setRoutingNumber(String(rawRouting));
            if (rawBankingName) setBankingName(rawBankingName);
            if (rawBankName) setBankName(rawBankName);
            if (rawBranchName) setBranchName(rawBranchName);
            if (rawTransit) setTransitNumber(rawTransit);
            setIsBeneficiaryVerified(data.verificationStatus === 'verified' || true);

            // Match Bank in dropdown data
            const norm = (s: string) => (s || '').toLowerCase().trim();
            const foundBank = banks.find(
              (b: any) =>
                (targetBankId && (
                  String(b.id) === targetBankId ||
                  String(b.financialInstitutionId) === targetBankId ||
                  String(b.dcbankInstitutionId) === targetBankId
                )) ||
                (rawBankName && (
                  norm(b.value) === norm(rawBankName) ||
                  norm(b.value).includes(norm(rawBankName)) ||
                  norm(rawBankName).includes(norm(b.value))
                ))
            );

            let fiId = targetBankId;
            if (foundBank) {
              fiId = String(foundBank.id || foundBank.financialInstitutionId);
              setSelectedBankId(fiId);
              setBankName(foundBank.value || rawBankName);
            } else if (rawBankName) {
              const fallbackId = targetBankId || 'current-bank';
              fiId = fallbackId;
              setSelectedBankId(fallbackId);
              setBankName(rawBankName);
              setBankList((prev) => {
                if (prev.some((b: any) => String(b.id) === fallbackId || norm(b.value) === norm(rawBankName))) {
                  return prev;
                }
                return [{ id: fallbackId, value: rawBankName, financialInstitutionId: fallbackId }, ...prev];
              });
            }

            let matchedBranchId = targetBranchId;
            if (fiId) {
              const branches = await getBranches(fiId);
              if (isMounted) {
                const foundBranch = (branches || []).find(
                  (br: any) =>
                    (targetBranchId && (
                      String(br.id) === targetBranchId ||
                      String(br.branchId) === targetBranchId ||
                      String(br.dcbankBranchId) === targetBranchId
                    )) ||
                    (rawRouting && String(br.routingNumber) === String(rawRouting)) ||
                    (rawTransit && String(br.transitNumber) === rawTransit) ||
                    (rawBranchName && (
                      norm(br.value) === norm(rawBranchName) ||
                      norm(br.originalData?.description) === norm(rawBranchName) ||
                      norm(br.originalData?.cityName) === norm(rawBranchName) ||
                      norm(br.value).includes(norm(rawBranchName)) ||
                      norm(rawBranchName).includes(norm(br.value))
                    ))
                );

                if (foundBranch) {
                  matchedBranchId = String(foundBranch.id);
                  setSelectedBranchId(matchedBranchId);
                  setBranchName(foundBranch.value || rawBranchName);
                  if (foundBranch.transitNumber) {
                    setTransitNumber(String(foundBranch.transitNumber));
                  }
                  if (foundBranch.routingNumber) {
                    setRoutingNumber(String(foundBranch.routingNumber));
                  }
                } else if (rawBranchName) {
                  const fallbackBranchId = targetBranchId || 'current-branch';
                  matchedBranchId = fallbackBranchId;
                  setSelectedBranchId(fallbackBranchId);
                  setBranchName(rawBranchName);
                  if (rawRouting) setRoutingNumber(String(rawRouting));
                  if (rawTransit) setTransitNumber(rawTransit);
                  setBranchList((prev) => {
                    if (prev.some((br: any) => String(br.id) === fallbackBranchId || norm(br.value) === norm(rawBranchName))) {
                      return prev;
                    }
                    return [{ id: fallbackBranchId, value: rawBranchName, routingNumber: rawRouting, transitNumber: rawTransit }, ...prev];
                  });
                }
              }
            }

            initialValuesRef.current = {
              accountNumber: rawAccount ? formatAccountNumber(rawAccount) : '',
              routingNumber: rawRouting,
              bankingName: rawBankingName,
              bankName: rawBankName,
              branchName: rawBranchName,
              selectedBankId: fiId,
              selectedBranchId: matchedBranchId,
            };
          }
        } else {
          Toast.showError(beneficiaryRes?.message || t.failedFetchBeneficiary || '');
        }
      } catch (err: any) {
        devDebugger.log('[BankTransfer] fetchBeneficiary error', err);
        if (isMounted) {
          Toast.showError(err?.message || t.failedFetchBeneficiary || '');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (params.beneficiaryId) {
      void fetchBeneficiary(params.beneficiaryId);
    } else {
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [params.beneficiaryId, getBanks, getBranches]);

  // Sync state if route params change without beneficiaryId
  useEffect(() => {
    if (!params.beneficiaryId) {
      setAccountNumber(params.accountNumber ? formatAccountNumber(params.accountNumber) : '');
      setRoutingNumber(params.routingNumber || '');
      setBankingName(getInitialBankingName(params.bankingName));
      setBankName(params.bankName || '');
      setBranchName(params.branchName || '');
    }
  }, [
    params?.beneficiaryId,
    params?.accountNumber,
    params?.routingNumber,
    params?.bankingName,
    params?.bankName,
    params?.branchName,
  ]);

  // Handle bank dropdown selection
  const handleBankChange = useCallback(
    (bankId: string) => {
      setSelectedBankId(bankId);
      const selected = bankList.find(
        (item: any) =>
          item.id === bankId ||
          item.financialInstitutionId === bankId ||
          item.dcbankInstitutionId === bankId
      );
      setBankName(selected?.value || '');
      setSelectedBranchId('');
      setBranchName('');
      setBranchList([]);
      setRoutingNumber('');
      const targetFiId = selected?.id || selected?.financialInstitutionId || bankId;
      if (targetFiId && targetFiId !== 'undefined' && targetFiId !== 'null') {
        void getBranches(targetFiId);
      }
    },
    [bankList, getBranches]
  );

  // Handle branch dropdown selection
  const handleBranchChange = useCallback(
    (branchId: string) => {
      setSelectedBranchId(branchId);
      const selected = branchList.find(
        (item: any) => item.id === branchId || item.branchId === branchId
      );
      if (selected) {
        setBranchName(selected.value);
        if (selected.transitNumber) {
          setTransitNumber(String(selected.transitNumber));
        }
        if (selected.routingNumber) {
          setRoutingNumber(String(selected.routingNumber));
        }
      }
    },
    [branchList]
  );

  // Form validation errors matching AddBankAccount
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onlyDigits = (value: string) => value.replace(/\D/g, '');
  const cleanAccount = onlyDigits(accountNumber);
  const cleanRouting = onlyDigits(routingNumber);
  const isAutoVerified =
    cleanAccount.length === 14 && (cleanRouting.length === 8 || cleanRouting.length === 9);

  const isVerified = isAutoVerified || manuallyVerified || isBeneficiaryVerified;

  // Format account number with 4-digit chunks smoothly
  const handleAccountNumberChange = useCallback((text: string) => {
    setAccountNumber((prev) => {
      if (text.length < prev.length && prev.endsWith(' ')) {
        return formatAccountNumber(text.trim());
      }
      return formatAccountNumber(text);
    });
    const digits = text.replace(/\D/g, '');
    if (digits.length === 14) {
      setErrors((prev) => (prev.accountNumber ? { ...prev, accountNumber: '' } : prev));
    }
  }, []);

  const handleAccountNumberBlur = useCallback(() => {
    const clean = onlyDigits(accountNumber);
    if (!clean) {
      setErrors((prev) => ({
        ...prev,
        accountNumber: strings.bankTransfer.accountNumberRequired || 'Please enter account number',
      }));
    } else if (clean.length !== 14) {
      setErrors((prev) => ({
        ...prev,
        accountNumber: strings.common?.addBankAccount?.accountNumberLength || 'Account number must be 14 digits',
      }));
    } else {
      setErrors((prev) => ({ ...prev, accountNumber: '' }));
    }
  }, [accountNumber]);

  const handleRoutingNumberChange = useCallback((text: string) => {
    const digitsOnly = text.replace(/\D/g, '').slice(0, 9);
    setRoutingNumber(digitsOnly);
    if (digitsOnly.trim()) {
      setErrors((prev) => (prev.routingNumber ? { ...prev, routingNumber: '' } : prev));
    }
  }, []);

  const handleBankingNameChange = useCallback((text: string) => {
    // Only accept characters/alphabets and spaces, do not enter numbers. Limit to 100 chars.
    const filteredText = text.replace(/[^a-zA-Z\s]/g, '').slice(0, 100);
    setBankingName(filteredText);
    if (filteredText.trim()) {
      setErrors((prev) => (prev.bankingName ? { ...prev, bankingName: '' } : prev));
    }
  }, []);

  // Check if user changed any field in update mode
  const hasChanges = useMemo(() => {
    if (!isUpdate) return true;

    const initial = initialValuesRef.current;
    const isBankingNameChanged =
      (bankingName || '').trim() !== (initial.bankingName || '').trim();
    const isAccountChanged =
      onlyDigits(accountNumber) !== onlyDigits(initial.accountNumber || '');
    const isRoutingChanged =
      (routingNumber || '').trim() !== (initial.routingNumber || '').trim();
    const isBankChanged = Boolean(
      selectedBankId &&
      initial.selectedBankId &&
      selectedBankId !== initial.selectedBankId
    );
    const isBranchChanged = Boolean(
      selectedBranchId &&
      initial.selectedBranchId &&
      selectedBranchId !== initial.selectedBranchId
    );

    return (
      isBankingNameChanged ||
      isAccountChanged ||
      isRoutingChanged ||
      isBankChanged ||
      isBranchChanged
    );
  }, [
    isUpdate,
    bankingName,
    accountNumber,
    routingNumber,
    selectedBankId,
    selectedBranchId,
  ]);

  // Validation matching AddBankAccount Screen with proper field-specific messages
  const validate = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!isReadOnly) {
      const name = (bankingName || '').trim();
      if (!name) {
        newErrors.bankingName = strings.bankTransfer.accountHolderNameRequired || 'Please enter account holder name';
      } else if (/\d/.test(bankingName)) {
        newErrors.bankingName = strings.validation.numbersNotAllowed || 'Numbers are not allowed';
      } else if (!/^[a-zA-Z\s]+$/.test(name)) {
        newErrors.bankingName = strings.validation.alphabetsOnly;
      } else if (name.length > 100) {
        newErrors.bankingName = strings.validation.max100Chars || 'Maximum 100 characters allowed';
      }

      if (!selectedBankId || !bankName.trim()) {
        newErrors.bankName = strings.bankTransfer.bankNameRequired || 'Please select a bank';
      }

      if (selectedBankId && branchList.length > 0 && !selectedBranchId) {
        newErrors.branchName = strings.bankTransfer.branchNameRequired || 'Please select a branch';
      }

      const cleanAccountNumber = cleanAccount;
      if (!cleanAccountNumber) {
        newErrors.accountNumber = strings.bankTransfer.accountNumberRequired || 'Please enter account number';
      } else if (cleanAccountNumber.length !== 14) {
        newErrors.accountNumber = strings.common.addBankAccount.accountNumberLength;
      }

      if (!cleanRouting) {
        newErrors.routingNumber = strings.bankTransfer.routingNumberRequired || 'Please enter routing number';
      } else if (!/^\d{8,9}$/.test(cleanRouting)) {
        newErrors.routingNumber = strings.common.addBankAccount.routingNumberLength;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [
    isReadOnly,
    bankingName,
    selectedBankId,
    bankName,
    branchList.length,
    selectedBranchId,
    cleanAccount,
    cleanRouting,
  ]);

  const isDetailsFilled = useMemo(() => {
    if (isReadOnly) return true;

    const name = (bankingName || '').trim();
    const hasValidName = Boolean(
      name &&
      name.length <= 100 &&
      /^[a-zA-Z\s]+$/.test(name) &&
      !/\d/.test(name)
    );

    if (isUpdate) {
      return hasChanges && hasValidName;
    }

    return (
      cleanAccount.length === 14 &&
      /^\d{8,9}$/.test(cleanRouting) &&
      hasValidName &&
      Boolean(selectedBankId && bankName.trim() && selectedBankId !== 'undefined' && selectedBankId !== 'null')
    );
  }, [
    isReadOnly,
    isUpdate,
    hasChanges,
    bankingName,
    selectedBankId,
    bankName,
    cleanAccount,
    cleanRouting,
  ]);

  // Navigate to SendMoneyAmount screen on Confirm, or save/update bank
  const handleDetailsContinue = useCallback(async () => {
    if (!validate()) return;

    if (!isVerified && !isReadOnly && !isUpdate) {
      setManuallyVerified(true);
      return;
    }

    const effectiveBankingName = bankingName.trim() || getInitialBankingName(params.bankingName);

    const selectedBank = bankList.find(
      (b: any) =>
        b.id === selectedBankId ||
        b.financialInstitutionId === selectedBankId ||
        b.dcbankInstitutionId === selectedBankId
    );
    let targetFiId: string | undefined;
    if (selectedBank?.id != null) {
      targetFiId = String(selectedBank.id);
    } else if (selectedBankId && selectedBankId !== 'undefined' && selectedBankId !== 'null') {
      targetFiId = selectedBankId;
    }

    const selectedBranch = branchList.find(
      (br: any) =>
        br.id === selectedBranchId ||
        br.branchId === selectedBranchId ||
        br.dcbankBranchId === selectedBranchId
    );
    let targetBranchId: string | undefined;
    if (selectedBranch?.id != null) {
      targetBranchId = String(selectedBranch.id);
    } else if (selectedBranchId && selectedBranchId !== 'undefined' && selectedBranchId !== 'null') {
      targetBranchId = selectedBranchId;
    }

    if (!isReadOnly && !targetFiId) {
      Toast.show({
        type: 'error',
        text2: strings.common?.addBankAccount?.selectBankFirst || 'Please select a bank first',
      });
      return;
    }

    // FLOW 3: Update existing bank account
    if (isUpdate && params.beneficiaryId) {
      setIsSaving(true);
      try {
        const res = await BeneficiaryService.updateBeneficiary(params.beneficiaryId, {
          accountNumber: cleanAccount,
          routingNumber: cleanRouting,
          bankName: targetFiId || bankName || undefined,
          branchName: targetBranchId || branchName || undefined,
          financialInstitutionId: targetFiId,
          financialInstitutionBranchId: targetBranchId,
          transitNumber: transitNumber || undefined,
          accountHolderName: effectiveBankingName,
          beneficiaryName: effectiveBankingName,
        });

        if (res && (res.success || res.statusCode === 200 || res.data)) {
          Toast.showSuccess(res.message || strings.common?.addBankAccount?.bankUpdatedSuccess || 'Bank account updated successfully');
          if (typeof navigation.pop === 'function') {
            navigation.pop();
          } else {
            navigation.goBack();
          }
          return;
        }

        Toast.showError(res?.message || t.failedUpdateBankAccount || 'Failed to update bank account');
      } catch (err: any) {
        devDebugger.log('[BankTransfer] updateBeneficiary error', err);
        Toast.showError(err?.message || t.failedUpdateBankAccount || 'Failed to update bank account');
      } finally {
        setIsSaving(false);
      }
      return;
    }

    // FLOW 1: Save bank first time and continue to send money
    if (isFirstTime) {
      setIsSaving(true);
      try {
        const res = await BeneficiaryService.addBeneficiary({
          accountNumber: cleanAccount,
          routingNumber: cleanRouting,
          bankName: targetFiId || bankName || undefined,
          branchName: targetBranchId || branchName || undefined,
          financialInstitutionId: targetFiId,
          financialInstitutionBranchId: targetBranchId,
          transitNumber: transitNumber || undefined,
          accountHolderName: effectiveBankingName,
          beneficiaryName: effectiveBankingName,
        });

        if (res && (res.success || res.statusCode === 201 || res.data)) {
          Toast.showSuccess(res.message || strings.common?.addBankAccount?.bankAddedSuccess || 'Beneficiary added successfully');
          if (typeof navigation.pop === 'function') {
            navigation.pop();
          } else {
            navigation.goBack();
          }
          return;
        }

        Toast.showError(res?.message || t.failedAddBeneficiary);
      } catch (err: any) {
        devDebugger.log('[BankTransfer] addBeneficiary error', err);
        Toast.showError(err?.message || t.failedAddBeneficiary);
      } finally {
        setIsSaving(false);
      }
      return;
    }

    // FLOW 2: Saved bank tapped (read-only view) -> move to Withdraw Method screen before Send Money
    let tag = '';
    if (bankName) {
      tag = `${bankName} • ${cleanAccount.slice(-4)}`;
    } else if (cleanAccount.length >= 4) {
      tag = `•••• ${cleanAccount.slice(-4)}`;
    }

    navigation.navigate('SendMoneyAmount', {
      recipient: {
        id: params.beneficiaryId || 'bank_transfer',
        beneficiaryId: params.beneficiaryId,
        bankAccountId: params.beneficiaryId,
        name: effectiveBankingName || bankName || t.screenTitle || 'Bank Transfer',
        bankingName: effectiveBankingName,
        tag,
        verified: isVerified,
        isBankTransfer: true,
        withdrawalMethod: 'standard',
        accountNumber,
        routingNumber: cleanRouting,
        bankName,
      },
      fromBeneficiary: true,
    });
  }, [
    isDetailsFilled,
    isVerified,
    isReadOnly,
    isUpdate,
    isFirstTime,
    params.beneficiaryId,
    cleanAccount,
    cleanRouting,
    bankName,
    branchName,
    selectedBankId,
    selectedBranchId,
    bankList,
    branchList,
    transitNumber,
    navigation,
    bankingName,
    t.screenTitle,
    accountNumber,
  ]);

  // Back button handler
  const handleGoBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Wallet' as any);
    }
  }, [navigation]);

  return {
    accountNumber,
    routingNumber,
    bankingName,
    bankName,
    branchName,
    bankList,
    branchList,
    selectedBankId,
    selectedBranchId,
    isBanksLoading,
    isBranchesLoading,
    isVerified,
    isDetailsFilled,
    hasChanges,
    isLoading,
    isSaving,
    isFirstTime,
    isUpdate,
    isReadOnly,
    errors,
    validate,
    handleBankChange,
    handleBranchChange,
    handleAccountNumberChange,
    handleAccountNumberBlur,
    handleRoutingNumberChange,
    handleBankingNameChange,
    handleDetailsContinue,
    handleGoBack,
    t,
  };
};

export default useBankTransferViewModel;
