import React, { useState, useEffect } from 'react';
import { formatCurrency } from '@utils/currencyUtils';
import { View, ScrollView, Image, StatusBar } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import TopHeader from '@components/TopHeader';
import colors from '@styles/colors';
import { horizontalScale, verticalScale } from '@styles/mixins';
import PaymentService from '@config/paymentService';
import { getLocalDateTime } from '@utils/dateUtils';
import { getStatusStyles, formatTransactionType } from '@utils/statusUtils';
import strings from '@constants/strings';
import { Toast } from '@utils/ToastManager';
import styles from './styles';
import AppText from '@components/AppText';
import SkeletonFrame from '@components/SkeletonFrame';
import EmptyState from '@components/EmptyState';
import CopyableTransactionId from '@components/CopyableTransactionId';
import { devDebugger } from '@utils/devDebugger';
import eventBus from '@utils/eventBus';
import { SOCKET_EVENTS, WalletTransactionStatusPayload } from '@utils/SocketProvider';

const ContractorTransactionDetails = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { txnId } = route.params || {};
    const walletStrings = strings.auth.contractor.wallet;

    const [loading, setLoading] = useState(!!txnId);
    const [hasError, setHasError] = useState(false);
    const [transactionData, setTransactionData] = useState<any>(null);

    useEffect(() => {
        if (txnId) {
            fetchDetails();
        }
    }, [txnId]);

    useEffect(() => {
        const subscription = eventBus.addListener(
            SOCKET_EVENTS.WALLET_TRANSACTION_STATUS,
            (payload: WalletTransactionStatusPayload) => {
                if (!payload) return;
                const currentTxId = transactionData?.transactionId || txnId;
                const currentMongoId = transactionData?._id;
                const matches =
                    (payload.transactionId && currentTxId && payload.transactionId === currentTxId) ||
                    (payload._id && currentMongoId && payload._id === currentMongoId);

                if (!matches) return;

                setTransactionData((prev: any) =>
                    prev
                        ? {
                              ...prev,
                              status: payload.status ?? prev.status,
                              paymentStatus: payload.status ?? prev.paymentStatus,
                              ...(payload.providerStatus
                                  ? { providerStatus: payload.providerStatus }
                                  : {}),
                          }
                        : prev
                );
            }
        );

        return () => {
            subscription.remove();
        };
    }, [txnId, transactionData?.transactionId, transactionData?._id]);

    const fetchDetails = async () => {
        try {
            setLoading(true);
            setHasError(false);
            const response = await PaymentService.getContractorTransactionDetails(txnId);
            if (response.success) {
                const resAny = response as any;
                const data = resAny.data?.results || resAny.data?.data || resAny.data || resAny.results || resAny;
                setTransactionData(data);
            } else {
                setHasError(true);
                Toast.show({ type: 'error', text2: response.message || walletStrings.failedToLoadDetails });
            }
        } catch (error: any) {
            devDebugger.error('Error fetching contractor transaction details:', error);
            setHasError(true);
            Toast.show({ type: 'error', text2: error.message || walletStrings.anErrorOccurred });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
                <TopHeader title={walletStrings.transactionDetailsTitle} onBack={() => navigation.goBack()} />
                <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                    <View style={{ marginBottom: verticalScale(24) }}>
                        <SkeletonFrame width={horizontalScale(150)} height={verticalScale(24)} borderRadius={horizontalScale(4)} style={{ marginBottom: verticalScale(8) }} />
                        <SkeletonFrame width={horizontalScale(100)} height={verticalScale(16)} borderRadius={horizontalScale(4)} />
                    </View>
                    <SkeletonFrame width={horizontalScale(80)} height={verticalScale(20)} borderRadius={horizontalScale(4)} style={{ marginBottom: verticalScale(12) }} />
                    <View style={styles.skeletonRowContainer}>
                        <SkeletonFrame width={horizontalScale(44)} height={horizontalScale(44)} borderRadius={horizontalScale(22)} />
                        <View style={styles.skeletonMarginLeft}>
                            <SkeletonFrame width={horizontalScale(120)} height={verticalScale(20)} borderRadius={horizontalScale(4)} style={{ marginBottom: verticalScale(6) }} />
                            <SkeletonFrame width={horizontalScale(90)} height={verticalScale(16)} borderRadius={horizontalScale(4)} />
                        </View>
                    </View>
                    <View style={styles.divider} />
                    <SkeletonFrame width={horizontalScale(140)} height={verticalScale(24)} borderRadius={horizontalScale(4)} style={{ marginBottom: verticalScale(12) }} />
                    <SkeletonFrame width={'100%'} height={verticalScale(120)} borderRadius={horizontalScale(12)} style={{ marginBottom: verticalScale(24) }} />
                    <SkeletonFrame width={horizontalScale(140)} height={verticalScale(24)} borderRadius={horizontalScale(4)} style={{ marginBottom: verticalScale(12) }} />
                    <SkeletonFrame width={'100%'} height={verticalScale(120)} borderRadius={horizontalScale(12)} />
                </ScrollView>
            </View>
        );
    }

    if (hasError || !transactionData || Object.keys(transactionData).length === 0) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
                <TopHeader title={walletStrings.transactionDetailsTitle} onBack={() => navigation.goBack()} />
                <View style={styles.centered}>
                    <EmptyState
                        title={walletStrings.noTransactionsTitle}
                        description={walletStrings.noTransactionDetailsDesc}
                        imageSource={require('@assets/images/common/noData.png')}
                    />
                </View>
            </View>
        );
    }

    const {
        transactionId: apiTxnId,
        invoiceNumber,
        paymentStatus,
        jobDetails,
        clientDetails,
        contractorDetails,
        costBreakdown,
        totalPayableAmount,
        transactionType,
        type
    } = transactionData;

    const statusStyle = getStatusStyles(paymentStatus || transactionData?.status || 'Pending');

    const txTypeRaw = transactionData?.transactionType || transactionType;
    const txSource = transactionData?.source || txTypeRaw;
    const isP2P = txSource === 'p2pTransfer' 
        || txTypeRaw === 'p2pTransfer' 
        || txTypeRaw === 'p2pTransferSent' 
        || txTypeRaw === 'p2pTransferReceived' 
        || transactionData?.source === 'p2pTransfer';

    const isP2PReceived = txTypeRaw === 'p2pTransferReceived'
        || type === 'credit'
        || transactionData?.direction?.toLowerCase() === 'received'
        || transactionData?.flow?.toLowerCase() === 'credit';

    const isP2PSent = txTypeRaw === 'p2pTransferSent'
        || type === 'debit'
        || transactionData?.direction?.toLowerCase() === 'sent'
        || transactionData?.flow?.toLowerCase() === 'debit';

    const isCredit = isP2P ? isP2PReceived : (type === 'credit' || transactionData?.direction?.toLowerCase() === 'received');
    const isDebit = isP2P ? isP2PSent : (type === 'debit' || transactionData?.direction?.toLowerCase() === 'sent');

    // Safely parse dates in local time
    let displayDate = '-';
    let displayTime = '-';
    if (jobDetails?.startDate) {
        displayDate = `${getLocalDateTime(jobDetails.startDate).date} - ${getLocalDateTime(jobDetails.endDate || jobDetails.startDate).date}`;
        displayTime = `${jobDetails.startTime || '-'} - ${jobDetails.endTime || '-'}`;
    }

    const rawPaymentDate = transactionData?.dateOfPayment || transactionData?.paymentDate || transactionData?.createdAt || transactionData?.timestamp || transactionData?.dateTime;
    const { date: localPaymentDate, time: localPaymentTime } = getLocalDateTime(rawPaymentDate);
    const paymentDateTimeFormatted = (localPaymentDate && localPaymentDate !== 'N/A')
        ? (localPaymentTime && localPaymentTime !== 'N/A' ? `${localPaymentDate}, ${localPaymentTime}` : localPaymentDate)
        : '-';

    const isNoShow = transactionData?.transactionType === 'noShowPenalty';
    const isBankTransfer = transactionData?.transactionType === 'bankTransfer';
    const isWithdrawal = transactionData?.transactionType === 'withdrawal' || transactionData?.transactionType === 'eftWithdrawal';

    const p2pCounterparty = isP2PReceived
        ? (transactionData?.sender || transactionData?.counterparty)
        : (transactionData?.receiver || transactionData?.recipient || transactionData?.counterparty);

    const rawGigpayId = p2pCounterparty?.gigpayId 
        || (isP2PReceived 
            ? (transactionData?.senderGigpayId || transactionData?.sender?.gigpayId) 
            : (transactionData?.recipientGigpayId || transactionData?.recipient?.gigpayId || transactionData?.receiver?.gigpayId)
        )
        || transactionData?.gigpayId
        || (p2pCounterparty?.tag ? String(p2pCounterparty.tag).replace(/^@/, '') : undefined)
        || (transactionData?.tag ? String(transactionData.tag).replace(/^@/, '') : undefined);

    const counterpartyGigpayId = rawGigpayId !== undefined && rawGigpayId !== null ? String(rawGigpayId).trim() : '';
    const counterpartyTag = counterpartyGigpayId 
        ? `@${counterpartyGigpayId.replace(/^@/, '')}` 
        : (p2pCounterparty?.email || '');

    const counterpartyEmail = p2pCounterparty?.email
        || (isP2PReceived ? transactionData?.sender?.email : transactionData?.recipient?.email)
        || transactionData?.email
        || '';

    const p2pSectionTitle = isP2PReceived
        ? (walletStrings.sentBy || 'Sent By')
        : (walletStrings.receivedBy || 'Received By');

    const activeDetails = isNoShow ? contractorDetails : clientDetails;
    
    let displayAvatar = require('@assets/images/common/dummyUser.png');
    if (isWithdrawal) {
        displayAvatar = require('@assets/images/common/dummyUser.png');
    } else if (isP2P && p2pCounterparty?.profileImage) {
        displayAvatar = { uri: p2pCounterparty.profileImage };
    } else if (activeDetails?.profileImage) {
        displayAvatar = { uri: activeDetails.profileImage };
    } else if (transactionData?.profileImage) {
        displayAvatar = { uri: transactionData.profileImage };
    }

    let displayName = '';
    if (isP2P) {
        displayName = isP2PReceived
            ? (transactionData?.senderName || p2pCounterparty?.name || p2pCounterparty?.fullName || transactionData?.name || 'Sender')
            : (transactionData?.receiverName || transactionData?.recipientName || p2pCounterparty?.name || p2pCounterparty?.fullName || transactionData?.name || 'Recipient');
    } else if (isBankTransfer) {
        displayName = transactionData?.receiver?.name || transactionData?.holderName || transactionData?.name || 'Bank Account';
    } else if (activeDetails?.name) {
        displayName = activeDetails.name;
    } else if (transactionData?.name) {
        displayName = transactionData.name;
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
            <TopHeader title={walletStrings.transactionDetailsTitle} onBack={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {/* Invoice / Transaction Header */}
                <View style={styles.headerRow}>
                    <View style={styles.invoiceHeaderLeft}>
                        <AppText style={styles.invoiceLabel}>
                            {isP2P ? (walletStrings.transactionIdTitle || 'Transaction ID') : (walletStrings.invoiceNumberTitle || 'Invoice Number')}
                        </AppText>
                        <CopyableTransactionId
                            transactionId={isP2P ? (apiTxnId || txnId || transactionData?.receiptId || '') : (invoiceNumber || `#${apiTxnId?.substring(0, 8) || txnId?.substring(0, 8)}`)}
                            textStyle={styles.invoiceValue}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        />
                    </View>
                    <View style={styles.invoiceHeaderRight}>
                        {jobDetails?.reference && (
                            <AppText style={styles.jobRefLabel} numberOfLines={1} ellipsizeMode="tail">
                                {walletStrings.jobRefTitle || 'Job Ref'}: {jobDetails.reference}
                            </AppText>
                        )}
                        <View style={[styles.statusBadge, statusStyle.badge]}>
                            <AppText style={[styles.statusText, statusStyle.text]}>
                                {statusStyle.label}
                            </AppText>
                        </View>
                    </View>
                </View>

                {/* Paid By / Sent By / Received By / Self Section */}
                <AppText style={styles.sectionTitle}>
                    {isP2P
                        ? p2pSectionTitle
                        : isBankTransfer
                        ? 'Paid To'
                        : (isWithdrawal ? (walletStrings.self || 'Self') : (walletStrings.paidByTitle || 'Paid By'))}
                </AppText>
                <View style={styles.paidToCard}>
                    <Image
                        source={isWithdrawal ? require('@assets/images/common/bca.png') : displayAvatar}
                        style={styles.avatar}
                    />
                    <View style={styles.paidToNameWidth}>
                        <AppText style={styles.paidToName} numberOfLines={isWithdrawal ? 2 : 1} ellipsizeMode="tail">
                            {displayName}
                        </AppText>

                        {isP2P && !!counterpartyTag && (
                            <AppText style={styles.paidToRate}>{counterpartyTag}</AppText>
                        )}
                        {!isP2P && !isWithdrawal && contractorDetails?.hourlyRate && (
                            <AppText style={styles.paidToRate}>{walletStrings.hourlyRateTitle}: {formatCurrency(contractorDetails.hourlyRate)}/h</AppText>
                        )}
                    </View>
                </View>
                <View style={styles.divider} />

                {/* Details Section */}
                {isP2P ? (
                    <View style={styles.jobDetailsCard}>
                        <View style={styles.p2pDetailRow}>
                            <AppText style={styles.p2pDetailLabel}>{walletStrings.transactionTypeLabel || 'Transaction Type:'}</AppText>
                            <AppText style={styles.p2pDetailValue}>
                                {formatTransactionType('p2pTransfer')}
                            </AppText>
                        </View>
                        <View style={styles.p2pDetailRow}>
                            <AppText style={styles.p2pDetailLabel}>{walletStrings.typeLabel || 'Type'}:</AppText>
                            <AppText style={[styles.p2pDetailValue, { color: isP2PReceived ? colors.green : colors.textDark, textTransform: 'capitalize' }]}>
                                {isP2PReceived ? 'Received' : 'Sent'}
                            </AppText>
                        </View>
                        <View style={styles.p2pDetailRow}>
                            <AppText style={styles.p2pDetailLabel}>{p2pSectionTitle}:</AppText>
                            <AppText style={styles.p2pDetailValue} numberOfLines={1}>
                                {displayName}
                            </AppText>
                        </View>
                        {!!counterpartyGigpayId && (
                            <View style={styles.p2pDetailRow}>
                                <AppText style={styles.p2pDetailLabel}>{walletStrings.gigpayId || 'GigPay ID'}:</AppText>
                                <CopyableTransactionId
                                    transactionId={counterpartyGigpayId}
                                    style={{ flex: 1.5, justifyContent: 'flex-end' }}
                                    textStyle={[styles.p2pDetailValue, { color: colors.primary }]}
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                />
                            </View>
                        )}
                        {!!counterpartyEmail && (
                            <View style={styles.p2pDetailRow}>
                                <AppText style={styles.p2pDetailLabel}>{strings.common?.emailAddress || 'Email Address'}:</AppText>
                                <AppText style={styles.p2pDetailValue} numberOfLines={1} ellipsizeMode="middle">
                                    {counterpartyEmail}
                                </AppText>
                            </View>
                        )}
                        <View style={styles.p2pDetailRow}>
                            <AppText style={styles.p2pDetailLabel}>{walletStrings.paymentDate || 'Payment Date'}:</AppText>
                            <AppText style={styles.p2pDetailValue}>
                                {paymentDateTimeFormatted}
                            </AppText>
                        </View>
                        {!!transactionData?.note && (
                            <View style={styles.p2pDetailRow}>
                                <AppText style={styles.p2pDetailLabel}>{strings.p2p?.notePrefix || 'Note'}</AppText>
                                <AppText style={styles.p2pDetailValue} numberOfLines={2}>
                                    {transactionData.note}
                                </AppText>
                            </View>
                        )}
                    </View>
                ) : jobDetails ? (
                    <View style={styles.jobDetailsCard}>
                        <View style={styles.jobTitleRow}>
                            <AppText style={styles.jobTitle}>{jobDetails.title}</AppText>
                        </View>

                        <View style={styles.jobRateRow}>
                            <Image source={require('@assets/images/common/doller.png')} style={styles.iconSmall} />
                            <AppText style={styles.jobRateText}>{walletStrings.jobRateTitle}: {formatCurrency(jobDetails.jobRate || 0)}/h</AppText>
                        </View>

                        <View style={styles.dateTimeRow}>
                            <View style={styles.dateItem}>
                                <Image source={require('@assets/images/common/calanderGray.png')} style={styles.iconSmall} />
                                <AppText style={styles.dateText}>{displayDate}</AppText>
                            </View>
                            <View style={styles.dateItem}>
                                <Image source={require('@assets/images/common/clockGray.png')} style={styles.iconSmall} />
                                <AppText style={styles.dateText}>{displayTime}</AppText>
                            </View>
                        </View>

                        {transactionType && (
                            <View style={styles.transactionTypeDetailRow}>
                                <AppText style={styles.transactionTypeLabel}>{walletStrings.transactionTypeLabel} </AppText>
                                <AppText style={styles.transactionTypeValue}>
                                    {formatTransactionType(transactionType)}
                                </AppText>
                            </View>
                        )}
                        {transactionData?.dateOfPayment && (
                            <View style={styles.transactionTypeDetailRow}>
                                <AppText style={styles.transactionTypeLabel}>{walletStrings.payoutDate} </AppText>
                                <AppText style={styles.transactionTypeValue}>
                                    {getLocalDateTime(transactionData?.dateOfPayment).date}
                                </AppText>
                            </View>
                        )}
                    </View>
                ) : (
                    (transactionType || transactionData?.dateOfPayment) && (
                        <View style={styles.jobDetailsCard}>
                            {transactionType && (
                                <View style={styles.transactionTypeDetailRow}>
                                    <AppText style={styles.transactionTypeLabel}>{walletStrings.transactionTypeLabel} </AppText>
                                    <AppText style={styles.transactionTypeValue}>
                                        {formatTransactionType(transactionType)}
                                    </AppText>
                                </View>
                            )}
                            {isBankTransfer && Boolean(transactionData?.method && String(transactionData.method).trim()) && (
                                <View style={styles.transactionTypeDetailRow}>
                                    <AppText style={styles.transactionTypeLabel}>{walletStrings.methodLabel} </AppText>
                                    <AppText style={[styles.transactionTypeValue, { textTransform: 'capitalize' }]}>
                                        {transactionData.method}
                                    </AppText>
                                </View>
                            )}
                            {isBankTransfer &&
                                Boolean(transactionData?.bankDetail && String(transactionData.bankDetail).trim() && String(transactionData.bankDetail).trim() !== 'N/A') && (
                                <View style={styles.transactionTypeDetailRow}>
                                    <AppText style={styles.transactionTypeLabel}>{walletStrings.bankDetailsLabel} </AppText>
                                    <AppText
                                        style={[
                                            styles.transactionTypeValue,
                                            { flex: 1, textAlign: 'left', paddingRight: horizontalScale(10) },
                                        ]}
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {transactionData.bankDetail}
                                    </AppText>
                                </View>
                            )}
                            {transactionData?.dateOfPayment && (
                                <View style={styles.transactionTypeDetailRow}>
                                    <AppText style={styles.transactionTypeLabel}>{walletStrings.payoutDate} </AppText>
                                    <AppText style={styles.transactionTypeValue}>
                                        {getLocalDateTime(transactionData?.dateOfPayment).date}
                                    </AppText>
                                </View>
                            )}
                        </View>
                    )
                )}

                {/* Cost Breakdown / Payment Summary Section */}
                <AppText style={styles.sectionTitle}>
                    {isP2P ? (walletStrings.paymentSummary || 'Payment Summary') : walletStrings.costBreakdownTitle}
                </AppText>
                <View style={styles.costBreakdownCard}>
                    <View style={styles.costRow}>
                        <AppText style={styles.costLabel}>
                            {isP2P ? (walletStrings.transferAmount || 'Transfer Amount') : walletStrings.totalCostTitle}
                        </AppText>
                        <AppText style={styles.costValue}>
                            {formatCurrency(isP2P ? (transactionData?.amount || 0) : (transactionData?.jobCost || costBreakdown?.totalCost || 0))}
                        </AppText>
                    </View>

                    {isP2P && Number(transactionData?.fee || 0) > 0 && (
                        <View style={styles.costRow}>
                            <AppText style={styles.costLabel}>{walletStrings.fee || 'Fee'}</AppText>
                            <AppText style={styles.costValue}>{formatCurrency(transactionData?.fee || 0)}</AppText>
                        </View>
                    )}

                    {!isP2P && transactionType === 'paidToContractor' && Number(transactionData?.transactionFee || costBreakdown?.transactionFee || 0) > 0 && (
                        <View style={styles.costRow}>
                            <AppText style={styles.costLabel}>{walletStrings.transactionFee || 'Transaction Fee'}</AppText>
                            <AppText style={styles.costValue}>{formatCurrency(transactionData?.transactionFee || costBreakdown?.transactionFee || 0)}</AppText>
                        </View>
                    )}

                    {!isP2P && transactionType !== 'paidToContractor' && Number(transactionData?.bookingFee || costBreakdown?.bookingFee || 0) > 0 && (
                        <View style={styles.costRow}>
                            <AppText style={styles.costLabel}>{walletStrings.bookingFeeTitle}</AppText>
                            <AppText style={styles.costValue}> {formatCurrency(transactionData?.bookingFee || costBreakdown?.bookingFee || 0)}</AppText>
                        </View>
                    )}

                    {!isP2P && transactionData?.isPenaltyDeduction && Number(transactionData?.penaltyDeduction || costBreakdown?.penaltyDeduction || 0) > 0 && (
                        <View style={styles.costRow}>
                            <AppText style={styles.costLabel}>{walletStrings.penaltyDeduction}</AppText>
                            <AppText style={[styles.costValue]}> {formatCurrency(transactionData?.penaltyDeduction || costBreakdown?.penaltyDeduction || 0)}</AppText>
                        </View>
                    )}
                    {!isP2P && (transactionData?.disputeFee || 0) > 0 && (
                        <View style={styles.costRow}>
                            <AppText style={styles.costLabel}>{walletStrings.disbutFee}</AppText>
                            <AppText style={[styles.costValue]}> {formatCurrency(transactionData?.disputeFee || costBreakdown?.disputeFee || 0)}</AppText>
                        </View>
                    )}
                    <View style={styles.dashedDivider} />

                    <View style={styles.netPayableRow}>
                        <AppText style={styles.netPayableLabel}>
                            {isP2P ? (walletStrings.totalAmount || 'Total Amount') : walletStrings.netPayableTitle}
                        </AppText>
                        <View style={styles.netPayableValueRow}>
                            {isCredit && (
                                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={styles.arrowIcon}>
                                    <Path d="M12 5V19M12 19L5 12M12 19L19 12" stroke={colors.green} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                </Svg>
                            )}
                            {isDebit && (
                                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={styles.arrowIcon}>
                                    <Path d="M12 19V5M12 5L5 12M12 5L19 12" stroke={colors.red} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                </Svg>
                            )}
                            <AppText style={[styles.netPayableValue, isP2P && isCredit ? { color: colors.green } : null]}>
                                {formatCurrency(
                                    isP2P
                                        ? (transactionData?.totalDebited || transactionData?.totalCredited || transactionData?.amount || totalPayableAmount || 0)
                                        : (totalPayableAmount || costBreakdown?.netPayable || 0)
                                )}
                            </AppText>
                        </View>
                    </View>
                </View>

            </ScrollView>
        </View>
    );
};

export default ContractorTransactionDetails;
