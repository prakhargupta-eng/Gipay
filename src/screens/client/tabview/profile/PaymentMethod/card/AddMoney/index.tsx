import { CURRENCY } from '@constants/strings';
import React, { useState } from 'react';
import { View , Image, StatusBar, TextInput, TouchableWithoutFeedback, Keyboard, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import TopHeader from '@components/TopHeader';
import CustomButton from '@components/CustomButton';
import styles from './styles';
import colors from '@styles/colors';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import PaymentService from '@config/paymentService';
import { Toast } from '@utils/ToastManager';
import AddMoneySuccessModal from '../components/AddMoneySuccessModal';
import usePopOnBack from '@hooks/usePopOnBack';
import { useUserStore } from '@store/useUserStore';

const AddMoneyScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const paymentMethod = route.params?.paymentMethod || {};

  const [amount, setAmount] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const t = strings.client.profile.wallet;

  // Intercept back actions (hardware back/swipe back) when success modal is open to pop 2 screens
  usePopOnBack(showSuccess ? 2 : 1);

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

    if (useUserStore.getState().isClientRestricted()) {
      Toast.show({
        type: 'info',
        text2: strings.client.home.accountVerificationInProgress,
        duration: 4500
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await PaymentService.addMoney({
        amount: Number(amount),
        paymentMethodId: paymentMethod._id || paymentMethod.id || paymentMethod.paymentMethodId,
      });

      if (response.success) {
        setShowSuccess(true);
      } else {
        Toast.show({ type: 'error', text2: response.message || 'Failed to add money' });
      }
    } catch (error: any) {
      Toast.show({ type: 'error', text2: error?.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDone = () => {
    setShowSuccess(false);
    navigation.pop(2); // Go back to Payment Method or Wallet
  };

  return (
    <TouchableWithoutFeedback onPress={Platform.OS === 'web' ? undefined : Keyboard.dismiss} disabled={Platform.OS === 'web'}>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <TopHeader title={t.screenTitle} onBack={handleBack} />

        <View style={styles.content}>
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

          <View style={styles.amountContainer}>
            <AppText style={styles.amountLabel}>{t.enterAmount}</AppText>
            <View style={styles.amountInputRow}>
              <TextInput allowFontScaling={false} style={[styles.amountInput, amount.length > 0 && styles.activeAmountInput]}
                placeholder="0.00"
                placeholderTextColor="#E5E7EB"
                keyboardType="numeric"
                value={amount ? `${CURRENCY} ${amount}` : ''}
                onChangeText={(text) => setAmount(text.replace(/[^0-9]/g, ''))}
                editable={!isLoading}
                maxLength={8}
              />
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <CustomButton
            title={t.addBtn}
            onPress={handleAdd}
            loading={isLoading}
            disabled={!amount}
          />
        </View>

        <AddMoneySuccessModal
          visible={showSuccess}
          amount={amount}
          onDone={handleDone}
        />
      </View>
    </TouchableWithoutFeedback>
  );
};

export default AddMoneyScreen;
