import { formatCurrency } from '@utils/currencyUtils';
import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  FlatList,
  StatusBar,
  TouchableOpacity,
  RefreshControl,
  ImageBackground,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import colors from '@styles/colors';
import RNLinearGradient from 'react-native-linear-gradient';
import { Toast } from '@utils/ToastManager';
import AppText from '@components/AppText';
import PaymentService from '@config/paymentService';
import strings, { CURRENCY } from '@constants/strings';
import SkeletonFrame from '@components/SkeletonFrame';
import WalletTransactionItem from './components/WalletTransactionItem';
import { getTimeAgo } from '@utils/dateUtils';
import EmptyState from '@components/EmptyState';
import CustomButton from '@components/CustomButton';
import PinInput from '@components/PinInput';
import { verticalScale, horizontalScale } from '@styles/mixins';
import { useUserStore, checkIsPinSet } from '@store/useUserStore';
import { useSystemStore } from '@store/useSystemStore';
import AuthService from '@config/authService';
import { encryptPin } from '@utils/cryptoUtils';
import { devDebugger } from '@utils/devDebugger';
import eventBus from '@utils/eventBus';
import { SOCKET_EVENTS, WalletTransactionStatusPayload } from '@utils/SocketProvider';

interface PaymentItem {
  transactionId: string;
  type: string;
  contractorName: string;
  status: string;
  date: string;
  time: string;
  amount: number;
  transactionType?: string;
}

const PaymentSkeleton = () => (
  <View style={[styles.paymentCard, { marginBottom: verticalScale(12) }]}>
    <View style={[styles.avatar, { overflow: 'hidden' }]}>
      <SkeletonFrame width="100%" height="100%" borderRadius={12} />
    </View>
    <View style={[styles.paymentDetails, { justifyContent: 'center' }]}>
      <SkeletonFrame width={120} height={16} borderRadius={4} style={{ marginBottom: 8 }} />
      <SkeletonFrame width={100} height={14} borderRadius={4} />
    </View>
    <View style={[styles.amountContainer, { justifyContent: 'center', alignItems: 'flex-end' }]}>
      <SkeletonFrame width={60} height={18} borderRadius={4} style={{ marginBottom: 8 }} />
      <SkeletonFrame width={70} height={24} borderRadius={12} />
    </View>
  </View>
);

const WalletScreen = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { setClientProfile } = useUserStore();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [showSetPinModal, setShowSetPinModal] = useState(false);
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [setPinError, setSetPinError] = useState<string | undefined>(undefined);
  const [pendingRoute, setPendingRoute] = useState<'SendMoneyP2P' | 'ScanQRCode' | null>(null);

  // Concurrency guards to prevent duplicate/looping API calls during slow internet
  const isCheckingPinRef = useRef(false);
  const isFetchingDashboardRef = useRef(false);

  const t = strings.client.wallet;

  const fetchDashboardData = useCallback(async () => {
    if (isFetchingDashboardRef.current) return;
    isFetchingDashboardRef.current = true;
    try {
      const response = await PaymentService.getWalletDashboard();
      if (response.success) {
        setDashboardData(response.data);
      } else {
        Toast.show({ type: 'error', text2: response.message || 'Failed to load data' });
      }
    } catch (error) {
      Toast.show({ type: 'error', text2: 'An error occurred' });
    } finally {
      setLoading(false);
      setRefreshing(false);
      isFetchingDashboardRef.current = false;
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [fetchDashboardData])
  );

  useEffect(() => {
    const subscription = eventBus.addListener(
      SOCKET_EVENTS.WALLET_TRANSACTION_STATUS,
      (payload: WalletTransactionStatusPayload) => {
        if (!payload) return;
        setDashboardData((prev: any) => {
          if (!prev?.recentTransactions) return prev;
          const updatedTransactions = prev.recentTransactions.map((tx: any) => {
            const matches =
              (payload._id && tx._id === payload._id) ||
              (payload.transactionId && tx.transactionId === payload.transactionId);
            if (!matches) return tx;
            return {
              ...tx,
              status: payload.status ?? tx.status,
              paymentStatus: payload.status ?? tx.paymentStatus,
              ...(payload.providerStatus ? { providerStatus: payload.providerStatus } : {}),
            };
          });
          return { ...prev, recentTransactions: updatedTransactions };
        });
        fetchDashboardData();
      }
    );

    return () => {
      subscription.remove();
    };
  }, [fetchDashboardData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleAddMoney = () => {
    if (useUserStore.getState().isClientRestricted()) {
      Toast.show({
        type: 'info',
        text2: strings.client.home.accountVerificationInProgress,
        duration: 4500,
      });
      return;
    }
    navigation.navigate('AddAmountMethod');
  };

  const verifyPinAndNavigate = async (targetRoute: 'SendMoneyP2P' | 'ScanQRCode') => {
    if (useUserStore.getState().isClientRestricted()) {
      Toast.show({
        type: 'info',
        text2: strings.client.home.accountVerificationInProgress,
        duration: 4500,
      });
      return;
    }

    // Concurrency guard: do not call next API if already calling
    if (isCheckingPinRef.current) {
      devDebugger.log('⏳ [Client Wallet] PIN check already calling, skipping duplicate request.');
      return;
    }
    isCheckingPinRef.current = true;

    try {
      const profileRes = await AuthService.getClientProfile();
      let isPinConfigured = false;
      if (profileRes.success && profileRes.data) {
        setClientProfile(profileRes.data);
        isPinConfigured = checkIsPinSet(profileRes.data);
      } else {
        isPinConfigured = checkIsPinSet(useUserStore.getState().clientProfile);
      }

      if (isPinConfigured) {
        useSystemStore.getState().fetchSettings();
        navigation.navigate(targetRoute);
      } else {
        setPendingRoute(targetRoute);
        setSetPinError(undefined);
        setShowSetPinModal(true);
      }
    } catch (error) {
      devDebugger.error('Error checking client PIN status:', error);
      if (checkIsPinSet(useUserStore.getState().clientProfile)) {
        useSystemStore.getState().fetchSettings();
        navigation.navigate(targetRoute);
      } else {
        setPendingRoute(targetRoute);
        setSetPinError(undefined);
        setShowSetPinModal(true);
      }
    } finally {
      isCheckingPinRef.current = false;
    }
  };

  const handleSetPinComplete = async (pin: string, encryptedPin?: string) => {
    setIsSettingPin(true);
    setSetPinError(undefined);
    try {
      const encPin = encryptedPin || encryptPin(pin).encryptedPin;
      devDebugger.log('🔐 [Client Wallet] Setting transaction PIN:', { pin, encryptedPin: encPin });
      const response = await AuthService.setTransactionPin({
        transactionPin: encPin,
      });

      if (response.success) {
        setShowSetPinModal(false);
        setSetPinError(undefined);
        Toast.show({
          type: 'success',
          text2: response.message || strings.transactionPin.setSuccess,
        });
        useUserStore.getState().setHasDismissedPinPrompt(true);

        const current = useUserStore.getState().clientProfile;
        if (current) {
          setClientProfile({
            ...current,
            isPIN: true,
            isPINSet: true,
            user: { ...current.user, isPIN: true, isPINSet: true },
            profile: { ...current.profile, isPIN: true, isPINSet: true },
          } as any);
        }

        const target = pendingRoute;
        setPendingRoute(null);
        if (target) {
          navigation.navigate(target);
        }
      } else {
        const errorMsg = response.message || strings.transactionPin.setFailed;
        setSetPinError(errorMsg);
        Toast.show({
          type: 'error',
          text2: errorMsg,
        });
      }
    } catch (error: any) {
      devDebugger.log('❌ [Client Wallet] Error setting PIN:', error);
      const errorMsg = error?.message || strings.transactionPin.setFailed;
      setSetPinError(errorMsg);
      Toast.show({
        type: 'error',
        text2: errorMsg,
      });
    } finally {
      setIsSettingPin(false);
    }
  };

  const handleSendMoney = () => {
    verifyPinAndNavigate('SendMoneyP2P');
  };

  const handleScanQR = () => {
    verifyPinAndNavigate('ScanQRCode');
  };

  const handleMyQR = () => {
    if (useUserStore.getState().isClientRestricted()) {
      Toast.show({
        type: 'info',
        text2: strings.client.home.accountVerificationInProgress,
        duration: 4500,
      });
      return;
    }
    navigation.navigate('ReceiveQRCode');
  };

  const handleBankAccount = () => {
    if (useUserStore.getState().isClientRestricted()) {
      Toast.show({
        type: 'info',
        text2: strings.client.home.accountVerificationInProgress,
        duration: 4500,
      });
      return;
    }
    navigation.navigate('BeneficiaryWithdrawMethod');
  };

  const handleSeeAll = () => {
    navigation.navigate('TransactionHistory');
  };

  const isLoading = loading && !refreshing;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Top Banner Gradient Area */}
      <ImageBackground
        source={require('@assets/images/contractor/homeTopBg.png')}
        style={[styles.headerContainer, { paddingTop: insets.top }]}
        resizeMode="stretch"
      >
        {/* Header Title & Notification Button */}
        <View style={styles.headerTop}>
          <AppText style={styles.headerTitle}>{t.screenTitle}</AppText>
        </View>

        {/* Escrow Balance Card */}
        <View style={styles.escrowCard}>
          {isLoading ? (
            <SkeletonFrame
              width={horizontalScale(120)}
              height={verticalScale(16)}
              borderRadius={4}
              style={{ marginBottom: verticalScale(8) }}
            />
          ) : (
            <AppText style={styles.escrowLabel}>{t.availableBalance}</AppText>
          )}

          {isLoading ? (
            <View style={{ marginTop: verticalScale(4), marginBottom: verticalScale(16) }}>
              <SkeletonFrame width={horizontalScale(160)} height={verticalScale(38)} borderRadius={8} />
            </View>
          ) : (
            <AppText style={styles.escrowAmount} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>
              {dashboardData?.totalInEscrow != null
                ? `${formatCurrency(dashboardData.availableBalance)}`
                : `${CURRENCY}0.00`}
            </AppText>
          )}

          {/* Action Buttons Row */}
          {isLoading ? (
            <View style={styles.escrowButtonsRow}>
              <View style={{ flex: 1 }}>
                <SkeletonFrame width="100%" height={verticalScale(48)} borderRadius={horizontalScale(24)} />
              </View>
              <View style={{ flex: 1 }}>
                <SkeletonFrame width="100%" height={verticalScale(48)} borderRadius={horizontalScale(24)} />
              </View>
            </View>
          ) : (
            <View style={styles.escrowButtonsRow}>
              <CustomButton
                title={t.addMoney}
                onPress={handleAddMoney}
                style={styles.addMoneyButton}
                textStyle={styles.addMoneyText}
                gradientColors={[colors.addMoneyGreen, colors.addMoneyGreen]}
              />
              <CustomButton
                title={t.sendMoney}
                onPress={handleSendMoney}
                style={styles.sendMoneyButton}
                textStyle={styles.sendMoneyText}
                gradientColors={[colors.white, colors.white]}
              />
            </View>
          )}
        </View>
      </ImageBackground>

      {/* Money Transfer Card */}
      <RNLinearGradient
        colors={colors.quickActionGradient}
        locations={[0.2, 1.0]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.moneyTransferCard}
      >
        <View style={styles.moneyTransferContent}>
          {isLoading ? (
            <>
              <SkeletonFrame
                width={horizontalScale(130)}
                height={verticalScale(18)}
                borderRadius={4}
                style={{ marginBottom: verticalScale(14) }}
              />
              <View style={styles.moneyTransferRow}>
                {[1, 2, 3].map((i) => (
                  <View key={i} style={styles.actionCard}>
                    <SkeletonFrame
                      width={horizontalScale(52)}
                      height={horizontalScale(52)}
                      borderRadius={horizontalScale(26)}
                    />
                    <SkeletonFrame
                      width={horizontalScale(56)}
                      height={verticalScale(12)}
                      borderRadius={4}
                      style={{ marginTop: verticalScale(8) }}
                    />
                  </View>
                ))}
              </View>
            </>
          ) : (
            <>
              <AppText style={styles.moneyTransferTitle}>
                {t.moneyTransfer}
              </AppText>
              <View style={styles.moneyTransferRow}>
                <TouchableOpacity
                  style={styles.actionCard}
                  onPress={handleScanQR}
                  activeOpacity={0.7}
                >
                  <View style={styles.actionIconWrap}>
                    <Image
                      source={require('@assets/images/common/scannerIcon.png')}
                      style={styles.actionIcon}
                      resizeMode="contain"
                    />
                  </View>
                  <AppText style={styles.actionLabel}>{t.scanQr}</AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionCard}
                  onPress={handleMyQR}
                  activeOpacity={0.7}
                >
                  <View style={styles.actionIconWrap}>
                    <Image
                      source={require('@assets/images/common/qrIcon.png')}
                      style={styles.actionIcon}
                      resizeMode="contain"
                    />
                  </View>
                  <AppText style={styles.actionLabel}>{t.myQr}</AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionCard}
                  onPress={handleBankAccount}
                  activeOpacity={0.7}
                >
                  <View style={styles.actionIconWrap}>
                    <Image
                      source={require('@assets/images/common/bankIconBlue.png')}
                      style={styles.actionIcon}
                      resizeMode="contain"
                    />
                  </View>
                  <AppText style={styles.actionLabel}>{t.bankAccount}</AppText>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </RNLinearGradient>

      {/* Section Header */}
      {isLoading ? (
        <View style={styles.sectionHeader}>
          <SkeletonFrame width={horizontalScale(150)} height={verticalScale(18)} borderRadius={4} />
          <SkeletonFrame width={horizontalScale(48)} height={verticalScale(16)} borderRadius={4} />
        </View>
      ) : (
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>{t.recentPayments}</AppText>
          {dashboardData?.recentTransactions && dashboardData.recentTransactions.length > 0 ? (
            <TouchableOpacity onPress={handleSeeAll}>
              <AppText style={styles.seeAllText}>{t.seeAll}</AppText>
            </TouchableOpacity>
          ) : null}
        </View>
      )}

      {/* Recent Job Payments Section */}
      {isLoading ? (
        <View style={styles.scrollContent}>
          <PaymentSkeleton />
          <PaymentSkeleton />
          <PaymentSkeleton />
          <PaymentSkeleton />
          <PaymentSkeleton />
        </View>
      ) : (
        <FlatList
          data={dashboardData?.recentTransactions || []}
          keyExtractor={(item) => item.transactionId}
          renderItem={({ item }) => {

            return (
              <WalletTransactionItem
                jobTitle={item.jobTitle} // Maps to jobDetails/name
                transactionId={item.transactionId}
                timeAgo={getTimeAgo(item.dateTime)}
                amount={`${formatCurrency(item.amount)}`}
                status={item.status}
                transactionType={item.transactionType}
                type={item.type}
                onPress={() => navigation.navigate('WalletPaymentDetails', { transactionId: item.transactionId, invoiceData: item })}
              />
            );
          }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              imageSource={require('@assets/images/common/noData.png')}
              title={t.noTransactionsTitle}
            />
          }
          ListFooterComponent={<View style={styles.bottomSpacer} />}
        />
      )}

      {/* Transaction PIN Setup Modal with back button */}
      <PinInput
        visible={showSetPinModal}
        mode="setup"
        showBackButton={true}
        onClose={() => {
          setShowSetPinModal(false);
          setSetPinError(undefined);
          setPendingRoute(null);
        }}
        loading={isSettingPin}
        error={setPinError}
        onComplete={(pin, encryptedPin) => handleSetPinComplete(pin, encryptedPin)}
      />
    </View>
  );
};

export default WalletScreen;
