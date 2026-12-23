import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import CustomButton from '@components/CustomButton';
import DropdownField from '@components/DropdownField';
import MobileInput from '@components/MobileInput';
import PaymentService, { SecurityQuestion } from '@config/paymentService';
import AuthService from '@config/authService';
import { Toast } from '@utils/ToastManager';
import { devDebugger } from '@utils/devDebugger';
import strings from '@constants/strings';
import colors from '@styles/colors';
import { verticalScale } from '@styles/mixins';
import useScreenProtection from '@hooks/useScreenProtection';
import ScreenCaptureBlockedModal from '@components/ScreenCaptureBlockedModal';
import styles from './styles';

export type AddAmountMethodType = 'standard' | 'instant';

interface AddAmountMethodRouteParams {
  paymentMethod?: any;
}

const CHECK_ICON = require('@assets/images/common/check.png');
const STANDARD_ICON = require('@assets/images/client/wallets/standard.png');
const INSTANT_ICON = require('@assets/images/client/wallets/instant.png');

const AddAmountMethodScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const { paymentMethod } = (route.params as AddAmountMethodRouteParams) || {};

  const { isRecording, isBlockedVisible, dismissBlockedModal } = useScreenProtection({
    screenName: 'Add Amount Method',
  });

  const [selectedMethod, setSelectedMethod] = useState<AddAmountMethodType>('standard');
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Security Questions State (for Instant method)
  const [securityQuestions, setSecurityQuestions] = useState<SecurityQuestion[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>('');
  const [loadingQuestions, setLoadingQuestions] = useState<boolean>(false);

  // Mobile Number State (for Instant method)
  const [mobile, setMobile] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('1');
  const [countryCodesList, setCountryCodesList] = useState<{ label: string; value: string }[]>([]);

  const hasFetchedQuestionsRef = useRef(false);
  const hasFetchedCodesRef = useRef(false);

  const t = strings.client.profile.wallet;
  const securityStrings = strings.beneficiaryWithdrawMethod;

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setIsKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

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

  useEffect(() => {
    if (selectedMethod === 'instant') {
      if (securityQuestions.length === 0) {
        fetchSecurityQuestions();
      }
      if (countryCodesList.length === 0) {
        fetchCountryCodes();
      }
    }
  }, [
    selectedMethod,
    securityQuestions.length,
    countryCodesList.length,
    fetchSecurityQuestions,
    fetchCountryCodes,
  ]);

  const selectedQuestion = useMemo(() => {
    return securityQuestions.find((q) => q._id === selectedQuestionId);
  }, [securityQuestions, selectedQuestionId]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSubmit = () => {
    if (selectedMethod === 'standard') {
      navigation.navigate('PaymentMethod', {
        method: 'standard',
        fromAddAmountMethod: true,
      });
      return;
    }

    if (!selectedQuestionId) {
      Toast.show({
        type: 'error',
        text2: securityStrings.selectQuestionError,
      });
      return;
    }
    const cleanMobile = mobile.replace(/\D/g, '');
    if (!cleanMobile || cleanMobile.length !== 10) {
      Toast.show({
        type: 'error',
        text2: securityStrings.invalidMobileNumberError,
      });
      return;
    }

    const cleanCountryCode = String(parseInt(countryCode.replace(/\D/g, '') || '1', 10));

    navigation.navigate('AddMoney', {
      method: 'instant',
      popCount: 2,
      securityQuestionId: selectedQuestionId,
      securityQuestion: selectedQuestion?.securityQuestion,
      securityQuestionAnswer: selectedQuestion?.securityQuestionAnswer,
      phoneNumber: cleanMobile,
      mobileNumber: cleanMobile,
      phoneCountryCode: cleanCountryCode,
    });
  };

  const isStandard = selectedMethod === 'standard';
  const isInstant = selectedMethod === 'instant';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <TopHeader title={t.addAmountMethodTitle} onBack={handleBack} />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <AppText style={styles.sectionTitle}>{t.addAmountMethodTitle}</AppText>

          <View style={styles.methodRow}>
            {/* Standard Method Card */}
            <TouchableOpacity
              style={[styles.methodCard, isStandard && styles.selectedMethodCard]}
              onPress={() => setSelectedMethod('standard')}
              activeOpacity={0.7}
            >
              {isStandard && (
                <View style={styles.checkIconWrapper}>
                  <Image source={CHECK_ICON} style={styles.checkIcon} />
                </View>
              )}
              <View
                style={[
                  styles.methodIconWrapper,
                  isStandard && styles.selectedMethodIconWrapper,
                ]}
              >
                <Image source={STANDARD_ICON} style={styles.methodIcon} />
              </View>
              <AppText style={styles.methodName}>{t.standard}</AppText>
              <AppText style={styles.methodTime}>{t.standardTime}</AppText>
            </TouchableOpacity>

            {/* Instant Method Card (no fee shown in add bank case) */}
            <TouchableOpacity
              style={[styles.methodCard, isInstant && styles.selectedMethodCard]}
              onPress={() => setSelectedMethod('instant')}
              activeOpacity={0.7}
            >
              {isInstant && (
                <View style={styles.checkIconWrapper}>
                  <Image source={CHECK_ICON} style={styles.checkIcon} />
                </View>
              )}
              <View
                style={[
                  styles.methodIconWrapper,
                  isInstant && styles.selectedMethodIconWrapper,
                ]}
              >
                <Image source={INSTANT_ICON} style={styles.methodIcon} />
              </View>
              <AppText style={styles.methodName}>{t.instant}</AppText>
              <AppText style={styles.methodTime}>{t.instantTime}</AppText>
            </TouchableOpacity>
          </View>

          {/* Instant Mode Fields (Security Question, Q&A Preview, Mobile Number) */}
          {isInstant && (
            <View style={styles.inputGroup}>
              <DropdownField
                label={securityStrings.securityQuestionLabel}
                placeholder={
                  loadingQuestions
                    ? securityStrings.loadingSecurityQuestions
                    : securityQuestions.length === 0
                    ? securityStrings.noSecurityQuestions
                    : securityStrings.selectSecurityQuestion
                }
                data={
                  securityQuestions.length > 0
                    ? securityQuestions.map((q) => ({
                        label: q.securityQuestion,
                        value: q._id,
                      }))
                    : [{ label: securityStrings.noSecurityQuestions, value: 'empty' }]
                }
                value={selectedQuestionId}
                onChange={(questionId) => {
                  if (questionId === 'empty') return;
                  setSelectedQuestionId(questionId);
                }}
                disabled={loadingQuestions}
              />

              {selectedQuestion && (
                <View style={styles.questionDisplayContainer}>
                  <AppText style={styles.questionDisplayText}>
                    {securityStrings.questionPrefix}
                    {selectedQuestion.securityQuestion}
                  </AppText>
                  <AppText style={styles.answerDisplayText}>
                    {securityStrings.answerPrefix}
                    {selectedQuestion.securityQuestionAnswer}
                  </AppText>
                </View>
              )}

              <AppText style={[styles.inputLabel, styles.mobileLabel]}>
                {securityStrings.mobileNumberLabel}
              </AppText>
              <MobileInput
                mobile={mobile}
                countryCode={String(countryCode).trim()}
                countryCodesList={countryCodesList}
                onChangeMobile={setMobile}
                onChangeCountryCode={setCountryCode}
                mobilePlaceholder={securityStrings.enterMobileNumberPlaceholder}
                codePlaceholder={securityStrings.countryCodePlaceholder}
                hideCheck={true}
                containerStyle={styles.mobileInputContainer}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {!isKeyboardVisible && (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, verticalScale(20)) },
          ]}
        >
          <CustomButton title={t.submitBtn} onPress={handleSubmit} />
        </View>
      )}

      <ScreenCaptureBlockedModal
        visible={isBlockedVisible}
        onClose={dismissBlockedModal}
        isRecordingActive={isRecording}
        headerTitle={strings.common.screenCapture.bankingSecurity}
      />
    </View>
  );
};

export default AddAmountMethodScreen;
