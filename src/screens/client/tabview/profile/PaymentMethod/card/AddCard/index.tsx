import React, { useState } from 'react';
import { 
  View, 
  StatusBar, 
  ScrollView, 
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import PaymentService from '@config/paymentService';
import TopHeader from '@components/TopHeader';
import InputField from '@components/InputField';
import styles from './styles';
import strings from '@constants/strings';
import AuthService from '@config/authService';
import { Toast } from '@utils/ToastManager';
import CustomButton from '@components/CustomButton';

const onlyDigits = (value: string) => value.replace(/\D/g, '');

const formatCardNumber = (value: string) => {
  const digits = onlyDigits(value).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
};

const formatExpiryDate = (value: string) => {
  const digits = onlyDigits(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
};

const AddCardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const isUpdate = route.params?.isUpdate || false;
  const updateItem = route.params?.item;

  const [cardName, setCardName] = useState(updateItem?.cardholderName || '');
  const [cardNumber, setCardNumber] = useState(updateItem?.cardNumber ? formatCardNumber(updateItem.cardNumber) : '');
  const [expiry, setExpiry] = useState(() => {
    if (updateItem?.expiryDate) return updateItem.expiryDate;
    if (updateItem?.expiryMonth && updateItem?.expiryYear) {
      const mm = updateItem.expiryMonth.toString().padStart(2, '0');
      const yy = updateItem.expiryYear.toString().slice(-2);
      return `${mm}/${yy}`;
    }
    return '';
  });
  const [cvv, setCvv] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleBack = () => navigation.goBack();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const cleanCard = onlyDigits(cardNumber);
    const cleanCvv = onlyDigits(cvv);

    if (!cardName.trim()) {
      newErrors.cardName = strings.validation.fieldEmpty;
    } else if (cardName.length < 3 || cardName.length > 40) {
      newErrors.cardName = strings.validation.charRange(3, 40);
    } else if (!/^[a-zA-Z\s]+$/.test(cardName)) {
      newErrors.cardName = strings.validation.alphabetsOnly;
    }

    if (!cleanCard) {
      newErrors.cardNumber = strings.validation.fieldEmpty;
    } else if (cleanCard.length !== 16) {
      newErrors.cardNumber = strings.validation.invalidCardNumber ;
    }

    if (!expiry) {
      newErrors.expiry = strings.validation.fieldEmpty;
    } else if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      newErrors.expiry = strings.validation.invalidFormat('MM/YY');
    } else {
      const [mm, yy] = expiry.split('/').map(Number);
      const now = new Date();
      const currentYear = now.getFullYear() % 100;
      const currentMonth = now.getMonth() + 1;

      if (mm < 1 || mm > 12) {
        newErrors.expiry = strings.validation.invalidMonth;
      } else if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
        newErrors.expiry = strings.validation.pastExpiry;
      }
    }

    if (!cleanCvv) {
      newErrors.cvv = strings.validation.fieldEmpty;
    } else if (cleanCvv.length !== 3) {
      newErrors.cvv = strings.validation.invalidCvv ;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddCard = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      const payload = {
        cardholderName: cardName,
        cardNumber: onlyDigits(cardNumber),
        expiryDate: expiry,
        cvv: onlyDigits(cvv),
        cardBrand: 'visa', // Default or detect from number
      };

      let response;
      if (isUpdate) {
        const id = updateItem.id || updateItem.paymentMethodId;
        response = await PaymentService.updateClientCard(id, payload);
      } else {
        response = await AuthService.addClientCard(payload);
      }

      if (response.success) {
        Toast.show({
          type: 'success',
          text1: strings.common.success || 'Success',
          text2: isUpdate 
            ? strings.client.profile.cardDetails.cardUpdatedSuccess 
            : strings.client.profile.cardDetails.cardAddedSuccess 
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: strings.common.error ,
          text2: response.message || `Failed to ${isUpdate ? 'update' : 'add'} card`
        });
      }
    } catch (error) {
      console.error(`Error ${isUpdate ? 'updating' : 'adding'} card:`, error);
      Toast.show({
        type: 'error',
        text1: strings.common.error,
        text2: strings.common.unexpectedError 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <TopHeader title={isUpdate ? (strings.client.profile.cardDetails.updateCardTitle || "Update Card") : strings.client.profile.cardDetails.addCreditCardTitle} onBack={handleBack} />

      <TouchableWithoutFeedback onPress={Platform.OS === 'web' ? undefined : Keyboard.dismiss} disabled={Platform.OS === 'web'}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView 
            style={styles.content} 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <InputField
              label={strings.client.profile.cardDetails.cardHolderLabel}
              placeholder={strings.client.profile.cardDetails.cardHolderPlaceholder}
              value={cardName}
              onChangeText={(text) => {
                setCardName(text);
                if (errors.cardName) setErrors(prev => ({ ...prev, cardName: '' }));
              }}
              error={errors.cardName}
              wrapperStyle={styles.fieldWrapper}
            />

            <InputField
              label={strings.client.profile.cardDetails.cardNumberLabel}
              placeholder={strings.client.profile.cardDetails.cardNumberPlaceholder}
              value={cardNumber}
              onChangeText={(text) => {
                setCardNumber(formatCardNumber(text));
                if (errors.cardNumber) setErrors(prev => ({ ...prev, cardNumber: '' }));
              }}
              keyboardType="numeric"
              maxLength={19}
              error={errors.cardNumber}
              wrapperStyle={styles.fieldWrapper}
            />

            <View style={styles.rowFields}>
              <View style={styles.halfField}>
                <InputField
                  label={strings.client.profile.cardDetails.expiryDateLabel}
                  placeholder={strings.client.profile.cardDetails.expiryDatePlaceholder}
                  value={expiry}
                  onChangeText={(text) => {
                    setExpiry(formatExpiryDate(text));
                    if (errors.expiry) setErrors(prev => ({ ...prev, expiry: '' }));
                  }}
                  keyboardType="numeric"
                  maxLength={5}
                  error={errors.expiry}
                  wrapperStyle={styles.fieldWrapper}
                />
              </View>
              <View style={styles.halfField}>
                <InputField
                  label={strings.client.profile.cardDetails.cvvLabel}
                  placeholder={strings.client.profile.cardDetails.cvvPlaceholder}
                  value={cvv}
                  onChangeText={(text) => {
                    setCvv(onlyDigits(text).slice(0, 3));
                    if (errors.cvv) setErrors(prev => ({ ...prev, cvv: '' }));
                  }}
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={3}
                  error={errors.cvv}
                  wrapperStyle={styles.fieldWrapper}
                />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
      <View style={styles.footer}>
        <CustomButton 
          title={isUpdate ? (strings.client.profile.cardDetails.updateCardBtn || "Update Card") : strings.client.profile.cardDetails.addCardBtn} 
          onPress={handleAddCard}
          loading={isLoading}
        />
      </View>
    </View>
  );
};

export default AddCardScreen;
