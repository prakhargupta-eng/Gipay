// src/screens/common/QRCode/sendMoney/amount/index.tsx

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  TextInput,
  Modal,
  StatusBar,
  Image,
  TouchableOpacity,
  Keyboard,
  TouchableWithoutFeedback,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import LottieView from 'lottie-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import CustomButton from '@components/CustomButton';
import PinInput from '@components/PinInput';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import strings, { CURRENCY } from '@constants/strings';
import { useUserStore } from '@store/useUserStore';
import { formatCurrency } from '@utils/currencyUtils';
import styles from './styles';
import {
  useSendMoneyAmountViewModel,
  UseSendMoneyAmountViewModelProps,
  getInitials,
} from './useSendMoneyAmountViewModel';

export type SendMoneyAmountScreenProps = UseSendMoneyAmountViewModelProps;

export const SendMoneyAmountScreen: React.FC<SendMoneyAmountScreenProps> = (props) => {
  const insets = useSafeAreaInsets();
  const amountInputRef = useRef<TextInput>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const isNoteFocusedRef = useRef(false);
  const blurTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [activeField, setActiveField] = useState<'amount' | 'note' | null>(null);
  const isAmountFocused = activeField === 'amount';
  const isNoteFocused = activeField === 'note';
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [showFeeTooltip, setShowFeeTooltip] = useState(false);

  const cursorAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const shouldBlink = isAmountFocused || (Platform.OS === 'ios' && isNoteFocused);
    if (shouldBlink) {
      cursorAnim.setValue(1);
      const blink = Animated.loop(
        Animated.sequence([
          Animated.timing(cursorAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(cursorAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      );
      blink.start();
      return () => {
        blink.stop();
      };
    } else {
      cursorAnim.setValue(0);
    }
  }, [isAmountFocused, isNoteFocused, cursorAnim]);

  const {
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
    displaySuccessAmount,
    parsedAmount,
    bankName,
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
    maxAmountLength,
    limitText,
    handleContinue,
    handleBack,
    showPinModal,
    isTransferring,
    pinError,
    handlePinComplete,
    handleClosePinModal,
    successReceipt,
    handleDismissReceipt,
    p2pStrings,
    currentBalance,
  } = useSendMoneyAmountViewModel(props);

  const scrollToBottom = useCallback(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, []);

  const handleAmountFocus = useCallback(() => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    isNoteFocusedRef.current = false;
    setActiveField('amount');
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const handleAmountBlur = useCallback(() => {
    blurTimeoutRef.current = setTimeout(() => {
      setActiveField((prev) => (prev === 'amount' ? null : prev));
    }, 100);
  }, []);

  const handleNoteFocus = useCallback(() => {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    isNoteFocusedRef.current = true;
    setActiveField('note');
    setTimeout(scrollToBottom, Platform.OS === 'ios' ? 120 : 180);
    setTimeout(scrollToBottom, 320);
  }, [scrollToBottom]);

  const handleNoteBlur = useCallback(() => {
    blurTimeoutRef.current = setTimeout(() => {
      isNoteFocusedRef.current = false;
      setActiveField((prev) => (prev === 'note' ? null : prev));
    }, 100);
  }, []);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setIsKeyboardVisible(true);
      if (isNoteFocusedRef.current) {
        setTimeout(scrollToBottom, 100);
        setTimeout(scrollToBottom, 280);
      }
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
        blurTimeoutRef.current = null;
      }
      setIsKeyboardVisible(false);
      setActiveField(null);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
    };
  }, [scrollToBottom]);

  const isContinueDisabled = !isValidAmount || isInsufficient || isOutOfRange;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

      {/* Top Header Component */}
      <TopHeader
        title={isBankTransfer ? '' : p2pStrings.sendMoneyTitle}
        onBack={handleBack}
      />

      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            isKeyboardVisible && styles.scrollContentKeyboard,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          bounces={false}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={[styles.scrollInner, isKeyboardVisible && styles.scrollInnerKeyboard]}>
              {isBankTransfer ? (
                <>
                  {/* Verified Bank Details Row */}
                  <View style={[styles.bankVerifiedRow, isKeyboardVisible && styles.bankVerifiedRowCompact]}>
                    <View style={styles.bankVerifyNameRow}>
                      <Image
                        source={require('@assets/images/common/verify.png')}
                        style={styles.bankVerifyIcon}
                        resizeMode="contain"
                      />
                      <AppText
                        style={styles.bankVerifyTitle}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {displayName?.startsWith('Banking Name:')
                          ? displayName
                          : (strings.bankTransfer?.bankingNamePrefix
                            ? strings.bankTransfer.bankingNamePrefix(displayName)
                            : `Banking Name: ${displayName}`)}
                      </AppText>
                    </View>
                    <AppText
                      style={styles.bankVerifySubtitle}
                      numberOfLines={2}
                      ellipsizeMode="tail"
                    >
                      {bankName}
                    </AppText>
                  </View>
                </>
              ) : (
                <>
                  {/* Default P2P Variant: Circular Avatar */}
                  <View style={[styles.avatarContainer, isKeyboardVisible && styles.avatarContainerCompact]}>
                    <AppText style={[styles.avatarText, isKeyboardVisible && styles.avatarTextCompact]}>
                      {getInitials(payingName || recipient.name)}
                    </AppText>
                  </View>

                  {/* Paying Subtitle */}
                  <AppText style={[styles.payingLabel, isKeyboardVisible && styles.payingLabelCompact]}>
                    {p2pStrings.paying(payingName || recipient.name)}
                  </AppText>
                </>
              )}

              {/* Large Editable Amount */}
              <TouchableOpacity
                style={styles.amountRow}
                activeOpacity={1}
                onPress={() => {
                  if (blurTimeoutRef.current) {
                    clearTimeout(blurTimeoutRef.current);
                    blurTimeoutRef.current = null;
                  }
                  isNoteFocusedRef.current = false;
                  setActiveField('amount');
                  amountInputRef.current?.focus();
                }}
              >
                <View style={styles.amountDisplayRow} pointerEvents="none">
                  <AppText style={styles.currencySymbol}>{CURRENCY}</AppText>
                  <AppText
                    style={[styles.amountText, !amountStr && styles.placeholderText]}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.6}
                  >
                    {amountStr || '0'}
                  </AppText>
                  {isAmountFocused && (
                    <Animated.View
                      style={[
                        styles.amountCursor,
                        { opacity: cursorAnim },
                      ]}
                    />
                  )}
                </View>
                <TextInput
                  ref={amountInputRef}
                  style={styles.hiddenAmountInput}
                  value={amountStr}
                  onChangeText={handleAmountChange}
                  onFocus={handleAmountFocus}
                  onBlur={handleAmountBlur}
                  keyboardType="decimal-pad"
                  selectTextOnFocus={false}
                  contextMenuHidden={true}
                  caretHidden={true}
                  maxLength={maxAmountLength}
                  underlineColorAndroid="transparent"
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />
              </TouchableOpacity>

              {/* Limit Information or Out of Range Error */}
              {isOutOfRange ? (
                <AppText style={styles.limitErrorText}>
                  {p2pStrings.amountRangeError(sendMoneyMin, sendMoneyMax, CURRENCY)}
                </AppText>
              ) : !!limitText ? (
                <AppText style={styles.limitText}>
                  {limitText}
                </AppText>
              ) : null}

              {/* Beneficiary Transfer Fee Info & Final Calculation */}
              {isBeneficiary ? (
                <View style={styles.feeContainerWrapper}>
                  <TouchableOpacity
                    style={styles.feeRow}
                    activeOpacity={0.7}
                    onPress={() => setShowFeeTooltip((prev) => !prev)}
                  >
                    <Image
                      source={require('@assets/images/common/info.png')}
                      style={styles.feeInfoIcon}
                      resizeMode="contain"
                    />
                    <AppText style={styles.feeText}>
                      {p2pStrings.transferFeePercent(withdrawalFeePercent)}
                    </AppText>
                  </TouchableOpacity>

                  {showFeeTooltip && (
                    <TouchableOpacity
                      activeOpacity={1}
                      onPress={() => setShowFeeTooltip(false)}
                      style={styles.feeTooltipContainer}
                    >
                      <View style={styles.feeTooltipArrow} />
                      <AppText style={styles.feeTooltipText}>
                        {strings.beneficiaryWithdrawMethod?.withdrawalFeeNote ||
                          'Total amount receive after the withdrawal fee deduction'}
                      </AppText>
                    </TouchableOpacity>
                  )}
                </View>
              ) : null}

              {/* Inline Add Note Input (Limit 100 Chars) - hidden for bank transfer */}
              {!(isBankTransfer || isBeneficiary) && (
              <TouchableOpacity
                style={[
                  styles.noteContainer,
                  isKeyboardVisible && styles.noteContainerCompact,
                  isNoteFocused && styles.noteContainerFocused,
                ]}
                activeOpacity={0.85}
                onPress={() => {
                  if (blurTimeoutRef.current) {
                    clearTimeout(blurTimeoutRef.current);
                    blurTimeoutRef.current = null;
                  }
                  noteInputRef.current?.focus();
                  handleNoteFocus();
                }}
              >
                {note.length > 0 ? (
                  <AppText style={styles.notePrefix}>{p2pStrings.notePrefix}</AppText>
                ) : null}
                <TextInput
                  ref={noteInputRef}
                  style={[styles.noteInput, note.length > 0 && styles.noteInputWithText]}
                  value={note}
                  onChangeText={(text) => {
                    setNote(text.slice(0, 100));
                  }}
                  onFocus={handleNoteFocus}
                  onBlur={handleNoteBlur}
                  placeholder={p2pStrings.addNote}
                  placeholderTextColor={colors.p2pAvatarText}
                  selectionColor={colors.primary}
                  cursorColor={colors.primary}
                  maxLength={100}
                  selectTextOnFocus={false}
                  returnKeyType="done"
                  onSubmitEditing={Keyboard.dismiss}
                />
                {Platform.OS === 'ios' && isNoteFocused && note.length === 0 && (
                  <Animated.View
                    style={[
                      styles.noteCursor,
                      { opacity: cursorAnim },
                    ]}
                  />
                )}
              </TouchableOpacity>
              )}

              {/* Available Balance Display */}
              <AppText style={[styles.balanceInfo, isKeyboardVisible && styles.balanceInfoCompact]}>
                {p2pStrings.availableBalance}{' '}
                <AppText style={styles.balanceHighlight}>
                  {formatCurrency(currentBalance)}
                </AppText>
              </AppText>

              {/* Error Indicator */}
              {isInsufficient ? (
                <View style={styles.errorRow}>
                  <Image
                    source={require('@assets/images/common/error.png')}
                    style={styles.errorIcon}
                    resizeMode="contain"
                  />
                  <AppText style={styles.errorText}>
                    {p2pStrings.insufficientBalance}
                  </AppText>
                </View>
              ) : null}
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom Continue Button - only shown when keyboard is not visible */}
      {!isKeyboardVisible && (
        <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <CustomButton
            title={p2pStrings.continueBtn}
            onPress={handleContinue}
            disabled={isContinueDisabled}
            style={[
              styles.continueButton,
              isContinueDisabled && styles.continueButtonDisabled,
            ]}
            textStyle={styles.continueButtonText}
            gradientColors={[colors.primary, colors.primary]}
          />
        </View>
      )}

      {/* Transaction PIN Modal */}
      <PinInput
        visible={showPinModal}
        mode="enter"
        onClose={handleClosePinModal}
        loading={isTransferring}
        error={pinError}
        onComplete={handlePinComplete}
      />

      {/* Success Modal */}
      <Modal
        visible={!!successReceipt}
        transparent
        animationType="fade"
        onRequestClose={handleDismissReceipt}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <LottieView
              key={(isBankTransfer || isBeneficiary) && successReceipt?.status === 'PENDING' ? 'pending' : 'completed'}
              source={
                (isBankTransfer || isBeneficiary) && successReceipt?.status === 'PENDING'
                  ? require('@assets/animation/pending.json')
                  : require('@assets/animation/SuccessCheck.json')
              }
              autoPlay
              loop={false}
              style={{ width: 100, height: 100, marginBottom: 20 }}
            />
            <AppText style={styles.successAmount}>
              {displaySuccessAmount !== undefined
                ? formatCurrency(displaySuccessAmount)
                : successReceipt?.amount !== undefined
                  ? formatCurrency(successReceipt.amount)
                  : ''}
            </AppText>
            <AppText style={styles.successTitle}>
              {p2pStrings.moneySentSuccess}
            </AppText>
            <AppText style={styles.successSubTitle}>
              {(isBankTransfer || isBeneficiary) && isInstant && successReceipt?.status === 'PENDING'
                ? (() => {
                  const userState = useUserStore.getState();
                  const userEmail =
                    userState.clientProfile?.user?.email ||
                    (userState.clientProfile as any)?.email ||
                    userState.profile?.user?.email ||
                    (userState.profile as any)?.email ||
                    '';
                  return userEmail ? (
                    <>
                      {strings.client.profile.wallet.instantSuccessSubtitlePrefix}
                      <AppText style={{ fontFamily: fonts.bold, color: colors.black }}>
                        {userEmail}
                      </AppText>
                      {strings.client.profile.wallet.instantSuccessSubtitleSuffix}
                    </>
                  ) : (
                    strings.client.profile.wallet.instantSuccessSubtitleFallback
                  );
                })()
                : p2pStrings.moneySentSuccessDesc}
            </AppText>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={handleDismissReceipt}
              activeOpacity={0.8}
            >
              <AppText style={[styles.modalBtnText, styles.modalBtnTextPrimary]}>
                {p2pStrings.doneBtn}
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default SendMoneyAmountScreen;
