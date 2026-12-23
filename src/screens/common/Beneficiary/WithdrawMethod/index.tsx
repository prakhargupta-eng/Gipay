import React, { useState, useEffect } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from '@components/LinearGradient';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import DropdownField from '@components/DropdownField';
import MobileInput from '@components/MobileInput';
import { formatCurrency } from '@utils/currencyUtils';
import colors from '@styles/colors';
import styles from './styles';
import { useWithdrawMethodViewModel } from './useWithdrawMethodViewModel';

const CHECK_ICON = require('@assets/images/common/check.png');
const STANDARD_ICON = require('@assets/images/client/wallets/standard.png');
const INSTANT_ICON = require('@assets/images/client/wallets/instant.png');

const WithdrawMethodScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const vm = useWithdrawMethodViewModel();
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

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

  const isInstant = vm.selectedMethod === 'instant';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <TopHeader title={vm.t.screenTitle} onBack={vm.handleBack} />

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
            {/* Available Balance Card */}
            <LinearGradient
              colors={colors.walletGradient}
              start={{ x: 1, y: 0 }}
              end={{ x: 0, y: 0 }}
              style={styles.earningsCardView}
            >
              <View style={styles.availableBalanceCard}>
                <AppText style={styles.balanceLabel}>
                  {vm.t.availableBalanceLabel}
                </AppText>
                <AppText style={styles.balanceValue}>
                  {formatCurrency(vm.availableBalance)}
                </AppText>
              </View>
            </LinearGradient>

            {/* Withdrawal Method Selection */}
            <AppText style={styles.sectionTitle}>{vm.t.withdrawalMethod}</AppText>
            <View style={styles.methodRow}>
              {/* Standard Method Card */}
              <TouchableOpacity
                style={[
                  styles.methodCard,
                  vm.selectedMethod === 'standard' && styles.selectedMethodCard,
                ]}
                onPress={() => vm.setSelectedMethod('standard')}
                activeOpacity={0.7}
              >
                {vm.selectedMethod === 'standard' && (
                  <View style={styles.checkIconWrapper}>
                    <Image source={CHECK_ICON} style={styles.checkIcon} />
                  </View>
                )}
                <View style={styles.methodIconWrapper}>
                  <Image source={STANDARD_ICON} style={styles.methodIcon} />
                </View>
                <AppText style={styles.methodName}>{vm.t.standard}</AppText>
                <AppText style={styles.methodTime}>{vm.t.standardTime}</AppText>
              </TouchableOpacity>

              {/* Instant Method Card */}
              <TouchableOpacity
                style={[
                  styles.methodCard,
                  isInstant && styles.selectedMethodCard,
                ]}
                onPress={() => vm.setSelectedMethod('instant')}
                activeOpacity={0.7}
              >
                {isInstant && (
                  <View style={styles.checkIconWrapper}>
                    <Image source={CHECK_ICON} style={styles.checkIcon} />
                  </View>
                )}
                <View style={styles.methodIconWrapper}>
                  <Image source={INSTANT_ICON} style={styles.methodIcon} />
                </View>
                <AppText style={styles.methodName}>{vm.t.instant}</AppText>
                <AppText style={styles.methodTime}>
                  {vm.settings?.instantPayoutFeePercent != null
                    ? vm.t.instantFeeWithPercent(vm.settings.instantPayoutFeePercent)
                    : vm.t.instantFee}
                </AppText>
              </TouchableOpacity>
            </View>

            {/* Instant Mode Fields (Security Question, Q&A preview, Mobile Number, Fee info) */}
            {isInstant && (
              <View style={styles.inputGroup}>
                <DropdownField
                  label={vm.t.securityQuestionLabel}
                  placeholder={
                    vm.loadingQuestions
                      ? vm.t.loadingSecurityQuestions
                      : vm.securityQuestions.length === 0
                      ? vm.t.noSecurityQuestions
                      : vm.t.selectSecurityQuestion
                  }
                  data={
                    vm.securityQuestions.length > 0
                      ? vm.securityQuestions.map((q) => ({
                          label: q.securityQuestion,
                          value: q._id,
                        }))
                      : [{ label: vm.t.noSecurityQuestions, value: 'empty' }]
                  }
                  value={vm.selectedQuestionId}
                  onChange={(questionId) => {
                    if (questionId === 'empty') return;
                    vm.setSelectedQuestionId(questionId);
                  }}
                  disabled={vm.loadingQuestions}
                />

                {vm.selectedQuestion && (
                  <View style={styles.questionDisplayContainer}>
                    <AppText style={styles.questionDisplayText}>
                      {vm.t.questionPrefix}
                      {vm.selectedQuestion.securityQuestion}
                    </AppText>
                    <AppText style={styles.answerDisplayText}>
                      {vm.t.answerPrefix}
                      {vm.selectedQuestion.securityQuestionAnswer}
                    </AppText>
                  </View>
                )}

                {/* Mobile Number Input */}
                <AppText style={[styles.inputLabel, { marginTop: 16 }]}>
                  {vm.t.mobileNumberLabel}
                </AppText>
                <MobileInput
                  mobile={vm.mobile}
                  countryCode={String(vm.countryCode).trim()}
                  countryCodesList={vm.countryCodesList}
                  onChangeMobile={vm.setMobile}
                  onChangeCountryCode={vm.setCountryCode}
                  mobilePlaceholder={vm.t.enterMobileNumberPlaceholder}
                  codePlaceholder={vm.t.countryCodePlaceholder}
                  hideCheck={true}
                  containerStyle={{ marginTop: 0 }}
                />
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Bottom Fixed Action Button - hidden when keyboard is open */}
        {!isKeyboardVisible && (
          <View
            style={[
              styles.bottomButtonContainer,
              { paddingBottom: Math.max(insets.bottom, 16) },
            ]}
          >
            <TouchableOpacity
              style={styles.submitBtn}
              onPress={vm.handleSubmit}
              activeOpacity={0.8}
            >
              <AppText style={styles.submitBtnText}>{vm.t.submit}</AppText>
            </TouchableOpacity>
          </View>
        )}
    </View>
  );
};

export default WithdrawMethodScreen;
