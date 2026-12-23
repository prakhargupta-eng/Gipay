// src/screens/common/Beneficiary/WithdrawMethod/styles.ts

import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(24),
  },
  // Available Balance Card
  earningsCardView: {
    borderRadius: horizontalScale(20),
    marginBottom: verticalScale(20),
    overflow: 'hidden',
  },
  availableBalanceCard: {
    borderRadius: horizontalScale(20),
    padding: horizontalScale(20),
  },
  balanceLabel: {
    fontSize: fontSize(14),
    fontFamily: fonts.medium,
    color: colors.balanceCardLabel,
    marginBottom: verticalScale(8),
  },
  balanceValue: {
    fontSize: fontSize(32),
    fontFamily: fonts.bold,
    color: colors.white,
  },
  // Withdrawal Method Selection
  sectionTitle: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: colors.black,
    marginBottom: verticalScale(16),
  },
  methodRow: {
    flexDirection: 'row',
    gap: horizontalScale(15),
    marginBottom: verticalScale(24),
  },
  methodCard: {
    flex: 1,
    borderRadius: horizontalScale(15),
    padding: horizontalScale(14),
    borderWidth: 1,
    borderColor: colors.methodCardBorder,
    backgroundColor: colors.white,
    position: 'relative',
  },
  selectedMethodCard: {
    borderColor: colors.primary,
    backgroundColor: colors.methodCardSelectedBg,
  },
  checkIconWrapper: {
    position: 'absolute',
    top: horizontalScale(10),
    right: horizontalScale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    width: horizontalScale(22),
    height: horizontalScale(22),
    tintColor: colors.primary,
  },
  methodIconWrapper: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    borderRadius: horizontalScale(10),
    backgroundColor: colors.methodIconBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  methodIcon: {
    width: horizontalScale(20),
    height: horizontalScale(20),
  },
  methodName: {
    fontSize: fontSize(14),
    fontFamily: fonts.bold,
    color: colors.black,
    marginBottom: verticalScale(2),
  },
  methodTime: {
    fontSize: fontSize(12),
    fontFamily: fonts.medium,
    color: colors.textSecondary,
  },
  // Input fields for Instant
  inputGroup: {
    marginBottom: verticalScale(20),
  },
  inputLabel: {
    fontSize: fontSize(14),
    fontFamily: fonts.bold,
    color: colors.gray,
    marginBottom: verticalScale(8),
  },
  // Security Question Preview Box
  questionDisplayContainer: {
    marginTop: verticalScale(12),
    backgroundColor: colors.questionCardBg,
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: colors.questionCardBorder,
    padding: horizontalScale(16),
  },
  questionDisplayText: {
    fontSize: fontSize(14),
    fontFamily: fonts.bold,
    color: colors.black,
    marginBottom: verticalScale(6),
  },
  answerDisplayText: {
    fontSize: fontSize(14),
    fontFamily: fonts.medium,
    color: colors.textSecondary,
  },
  // Bottom button
  bottomButtonContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(12),
    backgroundColor: colors.white,
  },
  submitBtn: {
    backgroundColor: colors.primary,
    borderRadius: horizontalScale(15),
    height: verticalScale(55),
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnText: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: colors.white,
  },
});

export default styles;
