// src/screens/common/P2P/sendMoney/receiptDetails/styles.ts

import { StyleSheet } from 'react-native';
import fonts from '@assets/Fonts';
import colors from '@styles/colors';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FD',
  },
  content: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(36),
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    paddingVertical: verticalScale(24),
    paddingHorizontal: horizontalScale(16),
    alignItems: 'center',
    marginBottom: verticalScale(16),
    borderWidth: 1,
    borderColor: '#EDEFF5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statusCircle: {
    width: horizontalScale(64),
    height: horizontalScale(64),
    borderRadius: horizontalScale(32),
    backgroundColor: '#E8F8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  checkmarkIcon: {
    width: horizontalScale(30),
    height: horizontalScale(30),
    tintColor: '#00BA63',
  },
  receiptHeaderTitle: {
    fontFamily: fonts.medium,
    fontSize: fontSize(14),
    color: '#6B7280',
    marginBottom: verticalScale(6),
  },
  amountText: {
    fontFamily: fonts.bold,
    fontSize: fontSize(32),
    color: colors.textDark,
    marginBottom: verticalScale(10),
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(6),
    borderRadius: horizontalScale(20),
  },
  badgeSent: {
    backgroundColor: colors.p2pSentBg,
  },
  badgeReceived: {
    backgroundColor: colors.p2pReceivedBg,
  },
  badgeIcon: {
    marginRight: horizontalScale(5),
  },
  statusText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(13),
    letterSpacing: 0.3,
  },
  badgeTextSent: {
    color: colors.p2pSentText,
  },
  badgeTextReceived: {
    color: colors.p2pReceivedText,
  },
  inlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(3),
    borderRadius: horizontalScale(14),
  },
  inlineBadgeText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(12),
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize(15),
    color: colors.textDark,
    marginBottom: verticalScale(10),
    marginLeft: horizontalScale(4),
  },
  detailsCard: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(6),
    marginBottom: verticalScale(20),
    borderWidth: 1,
    borderColor: '#EDEFF5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(13),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailRowLast: {
    borderBottomWidth: 0,
  },
  detailLabel: {
    fontFamily: fonts.medium,
    fontSize: fontSize(13),
    color: '#6B7280',
    flex: 1,
  },
  detailValue: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(13),
    color: colors.textDark,
    textAlign: 'right',
    flexShrink: 1,
  },
  userValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1.5,
  },
  avatarThumb: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    borderRadius: horizontalScale(12),
    marginRight: horizontalScale(6),
  },
  avatarPlaceholder: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    borderRadius: horizontalScale(12),
    backgroundColor: colors.lightPurple,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(6),
  },
  avatarPlaceholderText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(10),
    color: colors.primary,
  },
  buttonContainer: {
    marginTop: verticalScale(4),
    marginBottom: verticalScale(12),
    marginHorizontal: horizontalScale(16),
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
  },
  skeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  costBreakdownCard: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    padding: horizontalScale(16),
    marginBottom: verticalScale(20),
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(14),
  },
  costLabel: {
    fontFamily: fonts.medium,
    fontSize: fontSize(14),
    color: '#6B7280',
    flex: 1,
    marginRight: horizontalScale(10),
  },
  costValue: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(15),
    color: colors.textDark,
    flexShrink: 0,
  },
  dashedDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginBottom: verticalScale(14),
  },
  netPayableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  netPayableLabel: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(16),
    color: colors.textDark,
    flex: 1,
    marginRight: horizontalScale(10),
  },
  netPayableValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  netPayableValue: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(16),
    color: colors.primary,
    flexShrink: 0,
  },
  arrowIcon: {
    marginRight: horizontalScale(4),
  },
});

export default styles;
