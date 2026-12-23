// src/screens/common/P2P/sendMoney/receiptDetails/index.tsx

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  StatusBar,
  Image,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import TopHeader from '@components/TopHeader';
import Svg, { Path } from 'react-native-svg';
import AppText from '@components/AppText';
import CustomButton from '@components/CustomButton';
import SkeletonFrame from '@components/SkeletonFrame';
import CopyableTransactionId from '@components/CopyableTransactionId';
import EmptyStateView from '@components/EmptyStateView';
import colors from '@styles/colors';
import strings from '@constants/strings';
import { horizontalScale, verticalScale } from '@styles/mixins';
import { formatCurrency } from '@utils/currencyUtils';
import { getLocalDateTime } from '@utils/dateUtils';
import { Toast } from '@utils/ToastManager';
import { useUserStore } from '@store/useUserStore';
import p2pService, { P2PUser } from '@config/p2pService';
import { safeGoBack } from '../../navigationHelper';
import styles from './styles';

export interface TransferReceiptDetailsParams {
  transactionId?: string;
  senderTransactionId?: string;
  recipientTransactionId?: string;
  receiptId?: string;
  initialData?: any;
}

export const TransferReceiptDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<{ params: TransferReceiptDetailsParams }, 'params'>>();
  const { transactionId, senderTransactionId, receiptId, initialData } = route.params || {};
  const p2pStrings = strings.p2p;
  const { profile, clientProfile } = useUserStore();
  const currentUser = clientProfile?.user || profile?.user;
  const currentUserId =
    currentUser?._id ||
    (currentUser as any)?.id ||
    (clientProfile?.profile as any)?._id;
  const currentGigpayId =
    currentUser?.gigpayId ||
    profile?.gigpayId ||
    clientProfile?.gigpayId;

  const activeId = senderTransactionId || receiptId || transactionId;
  const [loading, setLoading] = useState<boolean>(!initialData && !!activeId);
  const [receipt, setReceipt] = useState<any>(initialData || null);

  const fetchReceiptDetails = useCallback(async () => {
    if (!activeId) return;

    try {
      setLoading(true);
      const response = await p2pService.getDigitalReceipt(activeId);
      if (response?.success && response.data) {
        const raw = response.data as any;
        const data = raw.results || raw.data || raw.receipt || raw;
        setReceipt(data);
      } else {
        Toast.show({
          type: 'error',
          text2: response?.message || p2pStrings.failedLoadReceipt,
        });
      }
    } catch (err: any) {
      Toast.show({
        type: 'error',
        text2: err?.message || p2pStrings.errorLoadingReceipt,
      });
    } finally {
      setLoading(false);
    }
  }, [activeId, p2pStrings]);

  useEffect(() => {
    if (!initialData && activeId) {
      fetchReceiptDetails();
    }
  }, [activeId, initialData, fetchReceiptDetails]);

  const handleRepayment = () => {
    // In repayment flow, always send amount to the sender (unless current user was the sender)
    const isCurrentSender =
      (currentUserId && (receipt?.sender?.id === currentUserId || receipt?.sender?._id === currentUserId)) ||
      (currentGigpayId && receipt?.sender?.gigpayId === currentGigpayId);

    const target = (!isCurrentSender && receipt?.sender)
      ? receipt.sender
      : (receipt?.recipient || receipt?.sender);

    if (!target) {
      Toast.show({
        type: 'info',
        text2: p2pStrings.recipientUnavailable,
      });
      return;
    }

    const recipientUser: P2PUser = {
      id: target.id || target._id || '',
      name: target.name || p2pStrings.recipient,
      tag: target.gigpayId
        ? `@${target.gigpayId.replace(/^@/, '')}`
        : '',
      gigpayId: target.gigpayId || '',
      email: target.email || '',
      phone: target.phoneNumber || target.phone || '',
      avatar: target.profileImageUrl || undefined,
      verified: true,
      role: target.role,
    };

    navigation.navigate('SendMoneyAmount', {
      recipient: recipientUser,
      fromRepayment: true,
      fromReceiptDetails: true,
      fromDetails: true,
    });
  };

  // 1. Loading Skeleton
  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
        <TopHeader title={p2pStrings.receiptDetailsTitle} onBack={() => safeGoBack(navigation)} />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Summary Card Skeleton */}
          <View style={styles.summaryCard}>
            <SkeletonFrame
              width={horizontalScale(64)}
              height={horizontalScale(64)}
              borderRadius={horizontalScale(32)}
              style={{ marginBottom: verticalScale(14) }}
            />
            <SkeletonFrame
              width={horizontalScale(130)}
              height={verticalScale(18)}
              borderRadius={horizontalScale(4)}
              style={{ marginBottom: verticalScale(10) }}
            />
            <SkeletonFrame
              width={horizontalScale(110)}
              height={verticalScale(32)}
              borderRadius={horizontalScale(4)}
              style={{ marginBottom: verticalScale(12) }}
            />
            <SkeletonFrame
              width={horizontalScale(80)}
              height={verticalScale(22)}
              borderRadius={horizontalScale(11)}
            />
          </View>

          {/* Details Card Skeleton */}
          <View style={styles.detailsCard}>
            {[1, 2, 3, 4, 5, 6, 7].map((idx) => (
              <View
                key={idx}
                style={[styles.skeletonRow, idx === 7 && styles.detailRowLast]}
              >
                <SkeletonFrame
                  width={horizontalScale(90)}
                  height={verticalScale(16)}
                  borderRadius={horizontalScale(4)}
                />
                <SkeletonFrame
                  width={horizontalScale(130)}
                  height={verticalScale(16)}
                  borderRadius={horizontalScale(4)}
                />
              </View>
            ))}
          </View>

          {/* Payment Details Card Skeleton */}
          <View style={styles.costBreakdownCard}>
            {[1, 2, 3].map((idx) => (
              <View
                key={idx}
                style={[
                  styles.costRow,
                  idx === 3 && { marginBottom: 0 },
                ]}
              >
                <SkeletonFrame
                  width={horizontalScale(100)}
                  height={verticalScale(16)}
                  borderRadius={horizontalScale(4)}
                />
                <SkeletonFrame
                  width={horizontalScale(80)}
                  height={verticalScale(16)}
                  borderRadius={horizontalScale(4)}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  // 2. Empty/Error State
  if (!receipt) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
        <TopHeader title={p2pStrings.receiptDetailsTitle} onBack={() => safeGoBack(navigation)} />
        <View style={styles.centered}>
          <EmptyStateView
            title={p2pStrings.receiptNotFoundTitle}
            description={p2pStrings.receiptNotFoundDesc}
          />
        </View>
      </View>
    );
  }

  // 3. Receipt Details
  const rawDate = receipt.timestamp || receipt.createdAt || receipt.date;
  const { date: displayDate, time: displayTime } = getLocalDateTime(rawDate);
  const formattedDateTime = rawDate && displayDate !== 'N/A' ? `${displayDate}, ${displayTime}` : '';

  const recipientName = receipt.recipient?.name || '';
  const recipientGigpayId = receipt.recipient?.gigpayId || '';
  const recipientEmail = receipt.recipient?.email || receipt.recipientEmail || '';

  const senderName = receipt.sender?.name || '';
  const senderGigpayId = receipt.sender?.gigpayId || '';
  const senderEmail = receipt.sender?.email || receipt.senderEmail || '';

  const isReceived = Boolean(
    receipt.type === 'credit' ||
    receipt.type?.toLowerCase() === 'received' ||
    receipt.direction?.toLowerCase() === 'received' ||
    receipt.flow?.toLowerCase() === 'credit' ||
    receipt.status?.toLowerCase() === 'received' ||
    (currentUserId && receipt.recipient?.id && String(receipt.recipient.id) === String(currentUserId)) ||
    (currentGigpayId && receipt.recipient?.gigpayId?.replace(/^@/, '').toLowerCase() === currentGigpayId.replace(/^@/, '').toLowerCase())
  );

  const statusText = receipt.status || '';
  const amountValue = receipt.amount ?? 0;
  const totalDebitedValue = receipt.totalDebited ?? amountValue;
  const feeValue = receipt.fee ?? 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <TopHeader title={p2pStrings.receiptDetailsTitle} onBack={() => safeGoBack(navigation)} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.statusCircle}>
            <Image
              source={require('@assets/images/common/check.png')}
              style={styles.checkmarkIcon}
              resizeMode="contain"
            />
          </View>

          <AppText style={styles.receiptHeaderTitle}>{p2pStrings.digitalReceiptTitle}</AppText>
          <AppText style={styles.amountText}>{formatCurrency(amountValue)}</AppText>

          {/* Sent / Received Status Badge */}
          <View style={[styles.statusBadge, isReceived ? styles.badgeReceived : styles.badgeSent]}>
            <Svg width={12} height={12} viewBox="0 0 12 12" fill="none" style={styles.badgeIcon}>
              {isReceived ? (
                <Path
                  d="M9.5 2.5L2.5 9.5M2.5 9.5H7.5M2.5 9.5V4.5"
                  stroke={colors.p2pReceivedText}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <Path
                  d="M2.5 9.5L9.5 2.5M9.5 2.5H4.5M9.5 2.5V7.5"
                  stroke={colors.p2pSentText}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </Svg>
            <AppText style={[styles.statusText, isReceived ? styles.badgeTextReceived : styles.badgeTextSent]}>
              {isReceived ? p2pStrings.received : p2pStrings.sent}
              {statusText &&
                statusText.toLowerCase() !== 'sent' &&
                statusText.toLowerCase() !== 'received'
                ? ` • ${statusText}`
                : ''}
            </AppText>
          </View>
        </View>

        {/* Section 1: Transaction Details */}
        <AppText style={styles.sectionTitle}>{p2pStrings.transactionDetailsHeader}</AppText>

        <View style={styles.detailsCard}>
          {/* Status (Sent / Received) */}
          <View style={styles.detailRow}>
            <AppText style={styles.detailLabel}>{p2pStrings.status}</AppText>
            <View style={[styles.inlineBadge, isReceived ? styles.badgeReceived : styles.badgeSent]}>
              <Svg width={10} height={10} viewBox="0 0 12 12" fill="none" style={styles.badgeIcon}>
                {isReceived ? (
                  <Path
                    d="M9.5 2.5L2.5 9.5M2.5 9.5H7.5M2.5 9.5V4.5"
                    stroke={colors.p2pReceivedText}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <Path
                    d="M2.5 9.5L9.5 2.5M9.5 2.5H4.5M9.5 2.5V7.5"
                    stroke={colors.p2pSentText}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </Svg>
              <AppText style={[styles.inlineBadgeText, isReceived ? styles.badgeTextReceived : styles.badgeTextSent]}>
                {isReceived ? p2pStrings.received : p2pStrings.sent}
              </AppText>
            </View>
          </View>

          {/* Recipient */}
          {!!recipientName && (
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>{p2pStrings.recipient}</AppText>
              <View style={styles.userValueRow}>
                <AppText style={styles.detailValue} numberOfLines={1}>
                  {recipientName}
                </AppText>
              </View>
            </View>
          )}

          {/* Recipient GigPay ID */}
          {!!recipientGigpayId && (
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>{p2pStrings.recipientGigpayId}</AppText>
              <AppText style={styles.detailValue}>{recipientGigpayId}</AppText>
            </View>
          )}

          {/* Recipient Email */}
          {!!recipientEmail && (
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>{p2pStrings.recipientEmail}</AppText>
              <AppText style={styles.detailValue} numberOfLines={1} ellipsizeMode="middle">
                {recipientEmail}
              </AppText>
            </View>
          )}

          {/* Sender */}
          {!!senderName && (
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>{p2pStrings.sender}</AppText>
              <AppText style={styles.detailValue} numberOfLines={1}>
                {senderName}
              </AppText>
            </View>
          )}

          {/* Sender GigPay ID */}
          {!!senderGigpayId && (
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>{p2pStrings.senderGigpayId}</AppText>
              <AppText style={styles.detailValue}>{senderGigpayId}</AppText>
            </View>
          )}

          {/* Sender Email */}
          {!!senderEmail && (
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>{p2pStrings.senderEmail}</AppText>
              <AppText style={styles.detailValue} numberOfLines={1} ellipsizeMode="middle">
                {senderEmail}
              </AppText>
            </View>
          )}

          {/* Transaction ID */}
          {!!(isReceived ? (receipt.recipientTransactionId || receipt.transactionId) : (receipt.senderTransactionId || receipt.transactionId)) && (
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>{p2pStrings.transactionId}</AppText>
              <CopyableTransactionId
                transactionId={
                  isReceived
                    ? (receipt.recipientTransactionId || receipt.transactionId)
                    : (receipt.senderTransactionId || receipt.transactionId)
                }
                textStyle={styles.detailValue}
              />
            </View>
          )}

          {/* Receipt ID */}
          {!!receipt.receiptId && (
            <View style={styles.detailRow}>
              <AppText style={styles.detailLabel}>{p2pStrings.receiptId}</AppText>
              <AppText style={styles.detailValue} numberOfLines={1}>
                {receipt.receiptId}
              </AppText>
            </View>
          )}

          {/* Date & Time */}
          <View style={[styles.detailRow, !receipt.note && styles.detailRowLast]}>
            <AppText style={styles.detailLabel}>{p2pStrings.dateTime}</AppText>
            <AppText style={styles.detailValue}>{formattedDateTime}</AppText>
          </View>

          {/* Note */}
          {!!receipt.note && (
            <View style={[styles.detailRow, styles.detailRowLast]}>
              <AppText style={styles.detailLabel}>{p2pStrings.note}</AppText>
              <AppText style={styles.detailValue}>{receipt.note}</AppText>
            </View>
          )}
        </View>

        {/* Section 2: Payment Details / Cost Breakdown (Separate Card matching TransactionDetails) */}
        <AppText style={styles.sectionTitle}>{p2pStrings.paymentDetailsHeader}</AppText>
        <View style={styles.costBreakdownCard}>
          {/* Transfer Amount */}
          <View style={styles.costRow}>
            <AppText style={styles.costLabel}>{p2pStrings.transferAmount}</AppText>
            <AppText style={styles.costValue}>{formatCurrency(amountValue)}</AppText>
          </View>

          {/* Transfer Fee */}
          <View style={styles.costRow}>
            <AppText style={styles.costLabel}>{p2pStrings.transferFee}</AppText>
            <AppText
              style={[
                styles.costValue,
                { color: feeValue === 0 ? '#00BA63' : colors.textDark },
              ]}
            >
              {feeValue === 0 ? p2pStrings.free : formatCurrency(feeValue)}
            </AppText>
          </View>

          {/* Payment Method */}
          {!!receipt.paymentMethod && (
            <View style={styles.costRow}>
              <AppText style={styles.costLabel}>{p2pStrings.paymentMethod}</AppText>
              <AppText style={styles.costValue}>{receipt.paymentMethod}</AppText>
            </View>
          )}

          <View style={styles.dashedDivider} />

          {/* Total Debited / Received Row with Arrow */}
          <View style={styles.netPayableRow}>
            <AppText style={styles.netPayableLabel}>
              {isReceived ? p2pStrings.totalReceived : p2pStrings.totalDebited}
            </AppText>
            <View style={styles.netPayableValueRow}>
              {isReceived ? (
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={styles.arrowIcon}>
                  <Path
                    d="M12 5V19M12 19L5 12M12 19L19 12"
                    stroke={colors.green}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              ) : (
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={styles.arrowIcon}>
                  <Path
                    d="M12 19V5M12 5L5 12M12 5L19 12"
                    stroke={colors.red}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              )}
              <AppText style={styles.netPayableValue}>
                {formatCurrency(totalDebitedValue)}
              </AppText>
            </View>
          </View>
        </View>

        {/* Repayment Button */}
        <CustomButton
          title={p2pStrings.repaymentBtn}
          onPress={handleRepayment}
          style={styles.buttonContainer}
        />
      </ScrollView>
    </View>
  );
};

export default TransferReceiptDetailsScreen;
