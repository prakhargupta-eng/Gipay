// src/screens/common/Beneficiary/BankTransferAccounts/styles.ts

import { StyleSheet } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(36),
  },
  addAccountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: horizontalScale(14),
    paddingHorizontal: horizontalScale(16),
    height: verticalScale(56),
    backgroundColor: colors.white,
    marginBottom: verticalScale(28),
  },
  addAccountText: {
    fontSize: fontSize(15),
    fontFamily: fonts.medium,
    color: '#9CA3AF',
  },
  plusIconContainer: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusIcon: {
    width: horizontalScale(20),
    height: horizontalScale(20),
    tintColor: '#9CA3AF',
  },
  sectionTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: '#1F2937',
    marginBottom: verticalScale(16),
  },
  bankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    marginBottom: verticalScale(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  bankInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: horizontalScale(12),
  },
  bankLogoContainer: {
    width: horizontalScale(48),
    height: horizontalScale(48),
    borderRadius: horizontalScale(12),
    backgroundColor: '#0066CC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bankLogo: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    tintColor: colors.white,
  },
  bankTexts: {
    marginLeft: horizontalScale(14),
    flex: 1,
  },
  bankName: {
    fontSize: fontSize(15),
    fontFamily: fonts.bold,
    color: '#1F2937',
  },
  accountNumber: {
    fontSize: fontSize(13),
    fontFamily: fonts.medium,
    color: '#9CA3AF',
    marginTop: verticalScale(4),
  },
  optionsWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  optionsBtn: {
    padding: horizontalScale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsIcon: {
    width: horizontalScale(18),
    height: horizontalScale(18),
    tintColor: '#9CA3AF',
  },
  skeletonContainer: {
    gap: verticalScale(12),
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  emptyImage: {
    width: horizontalScale(200),
    height: horizontalScale(200),
    marginBottom: verticalScale(16),
    opacity: 0.8,
  },
  emptyTitle: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: '#1F2937',
    marginBottom: verticalScale(6),
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: verticalScale(18),
  },
  footerLoader: {
    paddingVertical: verticalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default styles;
