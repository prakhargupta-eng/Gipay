import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Image,
  StatusBar,
  TextInput,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';

import { useNavigation, useRoute } from '@react-navigation/native';
import TopHeader from '@components/TopHeader';
import CustomButton from '@components/CustomButton';
import PinInput, { PinInputRef } from '@components/PinInput';
import styles from './styles';
import AppText from '@components/AppText';
import fonts from '@assets/Fonts';
import colors from '@styles/colors';
import strings, { CURRENCY } from '@constants/strings';
import PaymentService from '@config/paymentService';
import AuthService from '@config/authService';
import { Toast } from '@utils/ToastManager';
import AddMoneySuccessModal from './components/AddMoneySuccessModal';
import usePopOnBack from '@hooks/usePopOnBack';
import { useUserStore } from '@store/useUserStore';
import { useSystemStore } from '@store/useSystemStore';
import { encryptPin } from '@utils/cryptoUtils';
import { devDebugger } from '@utils/devDebugger';
import useScreenProtection from '@hooks/useScreenProtection';
import ScreenCaptureBlockedModal from '@components/ScreenCaptureBlockedModal';
import eventBus from '@utils/eventBus';
import { SOCKET_EVENTS, WalletTransactionStatusPayload } from '@utils/SocketProvider';

const AddMoneyScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const {
    paymentMethod = {},
    method = 'standard',
    popCount,
    securityQuestionId,
    phoneNumber,
    phoneCountryCode,
  } = route.params || {};

  const { isRecording, isBlockedVisible, dismissBlockedModal } = useScreenProtection({
    screenName: 'Add Money',
  });

  const [amount, setAmount] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isPaymentCompleted, setIsPaymentCompleted] = useState(false);
  const activeTxRef = useRef<{ _id?: string; transactionId?: string }>({});
  const [showPin, setShowPin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);
  const [pinError, setPinError] = useState<string | undefined>(undefined);
  const pinRef = useRef<PinInputRef>(null);
  const t = strings.client.profile.wallet;

  const { settings, fetchSettings } = useSystemStore();

  const minAmount = settings?.addMoneyMin ?? 1;
  const maxAmount = settings?.addMoneyMax ?? 10;
  const numericAmount = Number(amount);
  const isOutOfRange = amount ? (numericAmount < minAmount || numericAmount > maxAmount) : false;

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    const subscription = eventBus.addListener(
      SOCKET_EVENTS.WALLET_TRANSACTION_STATUS,
      (payload: WalletTransactionStatusPayload) => {
        if (!showSuccess || !payload) return;
        const normalizedStatus = String(payload.status || '').toLowerCase();
        if (normalizedStatus !== 'success' && normalizedStatus !== 'completed') return;

        const current = activeTxRef.current;
        const matchesId =
          (current._id && payload._id && current._id === payload._id) ||
          (current.transactionId && payload.transactionId && current.transactionId === payload.transactionId);
        const matchesTypeWithoutId =
          !current._id &&
          !current.transactionId &&
          (payload.transactionType === 'addMoney' || payload.transactionType === 'addMoneyEft');

        if (matchesId || matchesTypeWithoutId) {
          setIsPaymentCompleted(true);
          if (payload.netAmount != null || payload.amount != null) {
            setAmount(String(payload.netAmount ?? payload.amount));
          }
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [showSuccess]);

  const resolvedPopCount = popCount ?? (method === 'instant' ? 2 : 3);

  // Intercept back actions (hardware back/swipe back) when success modal is open
  usePopOnBack(showSuccess ? resolvedPopCount : 1);

  const isCard = paymentMethod.cardBrand || paymentMethod.lastFourDigits;
  const methodName = paymentMethod.bankName || paymentMethod.cardBrand || (isCard ? 'Visa' : 'BCA');
  const lastFour = paymentMethod.lastFourDigits || (paymentMethod.accountNumber ? String(paymentMethod.accountNumber).slice(-4) : '8907');
  const methodDetails = `**** **** **${lastFour.slice(0, 2)} ${lastFour.slice(2)}`;

  const iconSource = isCard
    ? require('@assets/images/common/card.png')
    : require('@assets/images/common/bca.png');

  const handleBack = () => navigation.goBack();

  const handleAdd = async () => {
    if (!amount) return;

    if (isOutOfRange) {
      Toast.show({
        type: 'error',
        text2: t.amountRangeError(minAmount, maxAmount, CURRENCY),
        duration: 3000,
      });
      return;
    }

    if (useUserStore.getState().isClientRestricted()) {
      Toast.show({
        type: 'info',
        text2: strings.client.home.accountVerificationInProgress,
        duration: 4500,
      });
      return;
    }

    Keyboard.dismiss();
    setShowPin(true);
  };

  const handlePayment = async (_pin: string, _encryptedPin?: string) => {
    const encPin = _encryptedPin || encryptPin(_pin).encryptedPin;
    setIsVerifyingPin(true);
    setPinError(undefined);

    try {
      devDebugger.log('🔐 [Add Money] Verifying transaction PIN...');
      const verifyRes = await AuthService.verifyTransactionPin({
        transactionPin: encPin,
      });

      if (!verifyRes.success) {
        const errorMsg = verifyRes.message || strings.client.wallet.incorrectPin;
        setPinError(errorMsg);
        pinRef.current?.clear();
        Toast.show({ type: 'error', text2: errorMsg });
        return;
      }

      // PIN is verified! Now proceed with adding money
      devDebugger.log('✅ [Add Money] PIN verified, proceeding to add money...');
      setIsLoading(true);
      const paymentMethodId =
        paymentMethod._id || paymentMethod.id || paymentMethod.paymentMethodId;

      const addMoneyPayload =
        method === 'instant'
          ? {
            amount: Number(amount),
            method: 'instant' as const,
            ...(paymentMethodId ? { paymentMethodId } : {}),
            securityQuestionId,
            phoneNumber,
            phoneCountryCode,
          }
          : {
            amount: Number(amount),
            method: 'standard' as const,
            ...(paymentMethodId ? { paymentMethodId } : {}),
          };

      const payResponse = await PaymentService.addMoney(addMoneyPayload);

      if (payResponse.success) {
        const resData = (payResponse as any)?.data?.results || (payResponse as any)?.data?.transaction || (payResponse as any)?.data || {};
        const txObj = resData?.transaction || resData;
        activeTxRef.current = {
          _id: txObj?._id || txObj?.id || resData?._id || resData?.id,
          transactionId: txObj?.transactionId || resData?.transactionId,
        };
        const initialStatus = String(txObj?.status || resData?.status || '').toLowerCase();
        setIsPaymentCompleted(initialStatus === 'success' || initialStatus === 'completed');
        setShowPin(false);
        setShowSuccess(true);
      } else {
        const errorMsg = payResponse.message || t.failedToAddMoney;
        setPinError(errorMsg);
        pinRef.current?.clear();
        Toast.show({ type: 'error', text2: errorMsg });
      }
    } catch (error: any) {
      devDebugger.log('❌ [Add Money] Error:', error);
      const errorMsg = error?.message || strings.client.wallet.verifyPinFailed;
      setPinError(errorMsg);
      pinRef.current?.clear();
      Toast.show({ type: 'error', text2: errorMsg });
    } finally {
      setIsVerifyingPin(false);
      setIsLoading(false);
    }
  };

  const handleDone = () => {
    setShowSuccess(false);
    navigation.pop(resolvedPopCount);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <TopHeader title={t.screenTitle} onBack={handleBack} />

        <View style={styles.content}>
          {Boolean(paymentMethod?._id || paymentMethod?.id || paymentMethod?.paymentMethodId) && (
            <View style={styles.selectedMethodCard}>
              <Image
                source={iconSource}
                style={styles.methodIcon}
              />
              <View style={styles.methodInfo}>
                <AppText style={styles.methodName}>{methodName}</AppText>
                <AppText style={styles.methodDetails}>{methodDetails}</AppText>
              </View>
            </View>
          )}

          <View style={[styles.amountContainer, isOutOfRange && styles.amountContainerError]}>
            <AppText style={styles.amountLabel}>{t.enterAmount}</AppText>
            <View style={styles.amountInputRow}>
              <TextInput allowFontScaling={false} style={[styles.amountInput, amount.length > 0 && styles.activeAmountInput]}
                returnKeyType="done"
                placeholder={`${CURRENCY}0.00`}
                placeholderTextColor="#E5E7EB"
                keyboardType="numeric"
                value={amount ? `${CURRENCY}${amount}` : ''}
                maxLength={11}
                onChangeText={(text) => {
                  const cleaned = text.replace(/[^0-9]/g, '');
                  setAmount(cleaned);
                }}
                editable={!isLoading}
              />
            </View>
          </View>
          {isOutOfRange ? (
            <AppText style={styles.errorText}>
              {t.amountRangeError(minAmount, maxAmount, CURRENCY)}
            </AppText>
          ) : (
            <AppText style={styles.limitText}>
              {t.limitText(minAmount, maxAmount, CURRENCY)}
            </AppText>
          )}
        </View>

        <View style={styles.footer}>
          <CustomButton
            title={t.addBtn}
            onPress={handleAdd}
            loading={isLoading}
            disabled={!amount || isOutOfRange}
          />
        </View>

        <AddMoneySuccessModal
          visible={showSuccess}
          amount={amount}
          isCompleted={isPaymentCompleted}
          title={isPaymentCompleted ? 'Payment Successful' : undefined}
          subtitle={
            isPaymentCompleted
              ? 'Your payment has been added to your wallet.'
              : method === 'instant'
              ? (() => {
                const clientProfile = useUserStore.getState().clientProfile;
                const userEmail =
                  clientProfile?.user?.email || (clientProfile as any)?.email || '';
                return userEmail ? (
                  <>
                    {t.instantSuccessSubtitlePrefix}
                    <AppText style={{ fontFamily: fonts.bold, color: colors.black }}>
                      {userEmail}
                    </AppText>
                    {t.instantSuccessSubtitleSuffix}
                  </>
                ) : (
                  t.instantSuccessSubtitleFallback
                );
              })()
              : undefined
          }
          onDone={handleDone}
        />

        {/* PIN Modal */}
        <PinInput
          ref={pinRef}
          visible={showPin}
          onClose={() => {
            setShowPin(false);
            setPinError(undefined);
          }}
          loading={isVerifyingPin || isLoading}
          isRandomOrder={true}
          error={pinError}
          title={strings.client.wallet.enterTransactionPin}
          onComplete={(pin, encryptedPin) => handlePayment(pin, encryptedPin)}
        />

        <ScreenCaptureBlockedModal
          visible={isBlockedVisible}
          onClose={dismissBlockedModal}
          isRecordingActive={isRecording}
          headerTitle={strings.common.screenCapture.bankingSecurity}
        />
      </View>
    </TouchableWithoutFeedback>
  );
};

export default AddMoneyScreen;
