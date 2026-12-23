// src/screens/common/QRCode/sendMoney/index.tsx

import React, { useEffect, useCallback } from 'react';
import { useRoute, useNavigation, RouteProp, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContractorAppStackParamList } from '@navigation/contractor/ContractorAppStack';
import { P2PUser } from '@config/p2pService';
import { useSystemStore } from '@store/useSystemStore';
import SendMoneyRecipientListScreen from './recipientList';
import { safeGoBack } from '../navigationHelper';

type SendMoneyRouteProp = RouteProp<ContractorAppStackParamList, 'SendMoneyP2P'>;
type NavigationProp = NativeStackNavigationProp<ContractorAppStackParamList>;

export const SendMoneyP2PScreen = () => {
  const route = useRoute<SendMoneyRouteProp>();
  const navigation = useNavigation<NavigationProp>();

  // Fetch fresh system settings whenever entering the Send Money flow
  useFocusEffect(
    useCallback(() => {
      useSystemStore.getState().fetchSettings();
    }, [])
  );

  // If recipient is passed directly to SendMoneyP2P route, navigate directly to SendMoneyAmount screen
  useEffect(() => {
    if (route.params?.recipient) {
      navigation.replace('SendMoneyAmount' as any, {
        recipient: route.params.recipient,
        initialAmount: route.params.initialAmount,
      });
    }
  }, [route.params?.recipient, route.params?.initialAmount, navigation]);

  const handleSelectUser = (user: P2PUser) => {
    navigation.navigate('SendMoneyAmount' as any, { recipient: user });
  };

  return (
    <SendMoneyRecipientListScreen
      onSelectUser={handleSelectUser}
      onBack={() => safeGoBack(navigation)}
    />
  );
};

export default SendMoneyP2PScreen;
