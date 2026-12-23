// src/screens/contractor/tabview/wallet/index.tsx

import React, { useState, useRef, useEffect } from 'react';
import { formatCurrency } from '@utils/currencyUtils';
import { View, TouchableOpacity, Image, StatusBar, ScrollView, ImageBackground, RefreshControl } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContractorAppStackParamList } from '@navigation/contractor/ContractorAppStack';
import strings from '@constants/strings';
import colors from '@styles/colors';
import RNLinearGradient from 'react-native-linear-gradient';
import styles from './styles';
import AppText from '@components/AppText';
import PaymentService from '@config/paymentService';
import SkeletonFrame from '@components/SkeletonFrame';
import { verticalScale, horizontalScale } from '@styles/mixins';
import { devDebugger } from '@utils/devDebugger';
import eventBus from '@utils/eventBus';
import { SOCKET_EVENTS, WalletTransactionStatusPayload } from '@utils/SocketProvider';
import { useUserStore, checkIsPinSet } from '@store/useUserStore';
import { useSystemStore } from '@store/useSystemStore';
import PinInput from '@components/PinInput';
import ContractorService from '@config/contractorService';
import { encryptPin } from '@utils/cryptoUtils';
import { Toast } from '@utils/ToastManager';

type NavigationProp = NativeStackNavigationProp<ContractorAppStackParamList, 'ContractorTabs'>;

const Wallet = () => {
    const navigation = useNavigation<NavigationProp>();
    const insets = useSafeAreaInsets();
    const walletStrings = strings.auth.contractor.wallet;
    const { profile, setProfile } = useUserStore();
    
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [showSetPinModal, setShowSetPinModal] = useState(false);
    const [isSettingPin, setIsSettingPin] = useState(false);
    const [setPinError, setSetPinError] = useState<string | undefined>(undefined);
    const [pendingRoute, setPendingRoute] = useState<'WithdrawAmount' | 'SendMoneyP2P' | 'ScanQRCode' | null>(null);
    const [isCheckingPin, setIsCheckingPin] = useState(false);

    // Concurrency guards to prevent duplicate/looping API calls during slow internet
    const isCheckingPinRef = useRef(false);
    const isFetchingDashboardRef = useRef(false);

    const fetchDashboard = async () => {
        if (isFetchingDashboardRef.current) return;
        isFetchingDashboardRef.current = true;
        try {
            const response = await PaymentService.getContractorWalletDashboard();
            if (response.success && response.data) {
                setDashboardData(response.data);
            }
        } catch (error) {
            devDebugger.error('Failed to fetch contractor wallet dashboard:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            isFetchingDashboardRef.current = false;
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchDashboard();
        }, [])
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
                fetchDashboard();
            }
        );

        return () => {
            subscription.remove();
        };
    }, []);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchDashboard();
    };

    const verifyPinAndNavigate = async (targetRoute: 'WithdrawAmount' | 'SendMoneyP2P' | 'ScanQRCode') => {
        // Concurrency guard: do not call next API if already calling
        if (isCheckingPinRef.current) {
            devDebugger.log('⏳ [Contractor Wallet] PIN check already calling, skipping duplicate request.');
            return;
        }
        isCheckingPinRef.current = true;
        setIsCheckingPin(true);

        try {
            const userState = useUserStore.getState();
            const currentProfile = userState.profile || profile;
            const userId = currentProfile?.user?._id || (currentProfile as any)?._id;
            let isPinConfigured = false;
            if (userId) {
                const profileRes = await ContractorService.getProfileInfo(userId);
                if (profileRes.success && profileRes.data) {
                    setProfile(profileRes.data);
                    isPinConfigured = checkIsPinSet(profileRes.data);
                } else {
                    isPinConfigured = checkIsPinSet(currentProfile);
                }
            } else {
                isPinConfigured = checkIsPinSet(currentProfile);
            }

            if (isPinConfigured) {
                useSystemStore.getState().fetchSettings();
                if (targetRoute === 'WithdrawAmount') {
                    navigation.navigate('WithdrawAmount', { availableBalance: dashboardData?.availableBalance || 0 });
                } else {
                    navigation.navigate(targetRoute as any);
                }
            } else {
                setPendingRoute(targetRoute);
                setSetPinError(undefined);
                setShowSetPinModal(true);
            }
        } catch (error) {
            devDebugger.error('Error checking contractor PIN status:', error);
            if (checkIsPinSet()) {
                useSystemStore.getState().fetchSettings();
                if (targetRoute === 'WithdrawAmount') {
                    navigation.navigate('WithdrawAmount', { availableBalance: dashboardData?.availableBalance || 0 });
                } else {
                    navigation.navigate(targetRoute as any);
                }
            } else {
                setPendingRoute(targetRoute);
                setSetPinError(undefined);
                setShowSetPinModal(true);
            }
        } finally {
            isCheckingPinRef.current = false;
            setIsCheckingPin(false);
        }
    };

    const handleWithdrawPress = () => {
        verifyPinAndNavigate('WithdrawAmount');
    };

    const handleSetPinComplete = async (pin: string, encryptedPin?: string) => {
        setIsSettingPin(true);
        setSetPinError(undefined);
        try {
            const encPin = encryptedPin || encryptPin(pin).encryptedPin;
            devDebugger.log('🔐 [Contractor Wallet] Setting transaction PIN:', { pin, encryptedPin: encPin });
            const response = await ContractorService.setTransactionPin({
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

                const current = useUserStore.getState().profile || profile;
                if (current) {
                    setProfile({
                        ...current,
                        isPIN: true,
                        isPINSet: true,
                        keyset: true,
                        user: { ...current.user, isPIN: true, isPINSet: true },
                        profile: { ...current.profile, isPIN: true, isPINSet: true },
                    } as any);
                }

                const target = pendingRoute;
                setPendingRoute(null);
                if (target === 'WithdrawAmount') {
                    navigation.navigate('WithdrawAmount', { availableBalance: dashboardData?.availableBalance || 0 });
                } else if (target === 'SendMoneyP2P') {
                    navigation.navigate('SendMoneyP2P' as any);
                } else if (target === 'ScanQRCode') {
                    navigation.navigate('ScanQRCode' as any);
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
            devDebugger.log('❌ [Contractor Wallet] Error setting PIN:', error);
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

    const menuItems = [
        {
            id: 'view',
            title: walletStrings.viewEarning,
            subTitle: walletStrings.viewEarningSub,
            icon: require('@assets/images/client/wallets/view.png'),
            bgColor: '#F0EDFF',
            iconColor: '#1B00A6',
            onPress: () => navigation.navigate('ViewEarning' as any)
        },
        {
            id: 'withdraw',
            title: walletStrings.withdrawAmount,
            subTitle: walletStrings.withdrawAmountSub,
            icon: require('@assets/images/client/wallets/withdraw.png'),
            bgColor: '#E1F9E2',
            iconColor: '#10C71A',
            onPress: handleWithdrawPress
        },
        {
            id: 'history',
            title: walletStrings.viewTransactionHistory,
            subTitle: walletStrings.viewTransactionHistorySub,
            icon: require('@assets/images/client/wallets/history.png'),
            bgColor: '#E1F1FF',
            iconColor: '#005FB2',
            onPress: () => navigation.navigate('TransactionHistory' as any)
        }
    ];

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <ScrollView 
                style={styles.scrollView} 
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
                }
            >
                {/* Purple Header */}
                <ImageBackground 
                    source={require('@assets/images/contractor/homeTopBg.png')}
                    style={[styles.header, { paddingTop: insets.top + 10 }]}
                    resizeMode="cover"
                >
                    <View style={styles.headerTop}>
                        <AppText style={styles.headerTitle} numberOfLines={1} ellipsizeMode="tail">{walletStrings.screenTitle}</AppText>
                       
                    </View>
                    {/* Total Earnings Card */}
                    <View style={styles.mainCard}>
                        <AppText style={styles.cardLabel} numberOfLines={1} ellipsizeMode="tail">{walletStrings.totalEarnings}</AppText>
                        {loading && !refreshing ? (
                            <SkeletonFrame width={160} height={verticalScale(80)} borderRadius={8} />
                        ) : (
                            <AppText style={styles.cardValue} numberOfLines={1} adjustsFontSizeToFit  ellipsizeMode="tail">
                                {formatCurrency(dashboardData?.totalEarnings || 0)}
                            </AppText>
                        )}
                    </View>

                    {/* Balance Row */}
                    <View style={styles.balanceRow}>
                        <View style={styles.subCard}>
                            <AppText style={[styles.subCardLabel, { color: colors.walletPending }]} numberOfLines={1} ellipsizeMode="tail">
                                {walletStrings.noPenalty}
                            </AppText>
                            {loading && !refreshing ? (
                                <SkeletonFrame width={90} height={verticalScale(50)} borderRadius={6} />
                            ) : (
                                <AppText style={styles.subCardValue} numberOfLines={1} adjustsFontSizeToFit  ellipsizeMode="tail">
                                    {formatCurrency(dashboardData?.outstandingPenaltyAmount || 0)}
                                </AppText>
                            )}
                        </View>
                        <View style={styles.subCard}>
                            <AppText style={[styles.subCardLabel, { color: colors.walletAvailable }]} numberOfLines={1} ellipsizeMode="tail">
                                {walletStrings.availableBalance}
                            </AppText>
                            {loading && !refreshing ? (
                                <SkeletonFrame width={90} height={verticalScale(50)} borderRadius={6} />
                            ) : (
                                    <AppText style={styles.subCardValue} numberOfLines={1} adjustsFontSizeToFit  ellipsizeMode="tail">
                                        {formatCurrency(dashboardData?.availableBalance || 0)}
                                    </AppText>
                            )}
                        </View>
                    </View>
                </ImageBackground>

                {/* Quick Actions Bar */}
                <RNLinearGradient
                    colors={colors.quickActionGradient}
                    locations={[0.2, 1.0]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={styles.quickActionsBar}
                >
                    <View style={styles.quickActionsContent}>
                        {loading && !refreshing ? (
                            <>
                                <SkeletonFrame
                                    width={horizontalScale(130)}
                                    height={verticalScale(18)}
                                    borderRadius={4}
                                    style={{ marginBottom: verticalScale(16) }}
                                />
                                <View style={styles.quickActionsRow}>
                                    {[1, 2, 3, 4].map((i) => (
                                        <View key={i} style={styles.quickActionBtn}>
                                            <SkeletonFrame
                                                width={horizontalScale(56)}
                                                height={horizontalScale(56)}
                                                borderRadius={horizontalScale(28)}
                                            />
                                            <SkeletonFrame
                                                width={horizontalScale(52)}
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
                                <AppText style={styles.quickActionsTitle}>
                                    {walletStrings.moneyTransfer }
                                </AppText>
                                <View style={styles.quickActionsRow}>
                                    <TouchableOpacity
                                        style={[styles.quickActionBtn, isCheckingPin && { opacity: 0.6 }]}
                                        disabled={isCheckingPin}
                                        onPress={() => verifyPinAndNavigate('SendMoneyP2P')}
                                        activeOpacity={0.7}
                                    >
                                        <View style={styles.quickActionIconWrap}>
                                            <Image
                                                source={require('@assets/images/common/sendMoney.png')}
                                                style={styles.quickActionImage}
                                                resizeMode="contain"
                                            />
                                        </View>
                                        <AppText style={styles.quickActionLabel}>
                                            {walletStrings.sendMoney }
                                        </AppText>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.quickActionBtn, isCheckingPin && { opacity: 0.6 }]}
                                        disabled={isCheckingPin}
                                        onPress={() => verifyPinAndNavigate('ScanQRCode')}
                                        activeOpacity={0.7}
                                    >
                                        <View style={styles.quickActionIconWrap}>
                                            <Image
                                                source={require('@assets/images/common/scannerIcon.png')}
                                                style={styles.quickActionImage}
                                                resizeMode="contain"
                                            />
                                        </View>
                                        <AppText style={styles.quickActionLabel}>
                                            {walletStrings.scanQr }
                                        </AppText>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.quickActionBtn, isCheckingPin && { opacity: 0.6 }]}
                                        disabled={isCheckingPin}
                                        onPress={() => navigation.navigate('ReceiveQRCode' as any)}
                                        activeOpacity={0.7}
                                    >
                                        <View style={styles.quickActionIconWrap}>
                                            <Image
                                                source={require('@assets/images/common/qrIcon.png')}
                                                style={styles.quickActionImage}
                                                resizeMode="contain"
                                            />
                                        </View>
                                        <AppText style={styles.quickActionLabel}>
                                            {walletStrings.qrCode || strings.p2p.qrCodeTitle}
                                        </AppText>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.quickActionBtn, isCheckingPin && { opacity: 0.6 }]}
                                        disabled={isCheckingPin}
                                        onPress={() => navigation.navigate('BeneficiaryWithdrawMethod' as any)}
                                        activeOpacity={0.7}
                                    >
                                        <View style={styles.quickActionIconWrap}>
                                            <Image
                                                source={require('@assets/images/common/bankIconBlue.png')}
                                                style={[styles.quickActionImage, { width: horizontalScale(24), height: horizontalScale(24), tintColor: undefined }]}
                                                resizeMode="contain"
                                            />
                                        </View>
                                        <AppText style={styles.quickActionLabel}>
                                            {walletStrings.bankAccount || strings.bankTransfer.bankAccount}
                                        </AppText>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </View>
                </RNLinearGradient>

                {/* Menu List */}
                <View style={styles.menuContainer}>
                    {menuItems.map((item) => (
                        <TouchableOpacity 
                            key={item.id} 
                            style={styles.menuItem} 
                            activeOpacity={0.8}
                            onPress={item.onPress}
                        >
                            <View style={[styles.menuIconWrapper, { backgroundColor: item.bgColor }]}>
                                <Image 
                                    source={item.icon} 
                                    style={[styles.menuIcon, { tintColor: item.iconColor }]} 
                                />
                            </View>
                            <View style={styles.menuContent}>
                                <AppText style={styles.menuTitle}>{item.title}</AppText>
                                <AppText style={styles.menuSubTitle}>{item.subTitle}</AppText>
                            </View>
                            <Image 
                                source={require('@assets/images/common/backIcon.png')} 
                                style={styles.arrowIcon} 
                            />
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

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

export default Wallet;
