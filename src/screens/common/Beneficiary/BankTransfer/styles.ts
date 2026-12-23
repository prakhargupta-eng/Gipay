// src/screens/common/Beneficiary/BankTransfer/styles.ts

import { StyleSheet } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: verticalScale(189),
    zIndex: 0,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(100),
  },

  // Bank Details Form
  sectionTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.semiBold,
    color: colors.black,
    marginBottom: verticalScale(20),
  },
  inputGroup: {
    marginBottom: verticalScale(16),
  },
  inputLabel: {
    fontSize: fontSize(13),
    fontFamily: fonts.medium,
    color: colors.gray,
    marginBottom: verticalScale(8),
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: horizontalScale(12),
    height: verticalScale(52),
    paddingHorizontal: horizontalScale(16),
    backgroundColor: colors.white,
    justifyContent: 'center',
  },
  inputContainerDisabled: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  inputContainerError: {
    borderColor: colors.red,
  },
  errorText: {
    color: colors.red,
    fontSize: fontSize(12),
    fontFamily: fonts.regular,
    marginTop: verticalScale(4),
  },
  textInput: {
    fontSize: fontSize(15),
    fontFamily: fonts.medium,
    color: colors.black,
    padding: 0,
    margin: 0,
  },
  textInputDisabled: {
    color: colors.gray,
  },
  fieldWrapper: {
    marginBottom: verticalScale(16),
  },

  // Verified Banking Name Card
  bankingNameCard: {
    backgroundColor: colors.bankCardBg,
    borderRadius: horizontalScale(14),
    padding: horizontalScale(16),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.bankCardBorder,
  },
  bankingNameLeft: {
    flex: 1,
  },
  bankingNameLabel: {
    fontSize: fontSize(12),
    fontFamily: fonts.regular,
    color: colors.gray,
  },
  bankingNameValue: {
    fontSize: fontSize(16),
    fontFamily: fonts.semiBold,
    color: colors.black,
    marginTop: verticalScale(4),
  },
  verifyBadge: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    marginLeft: horizontalScale(12),
  },

  // Bottom Fixed Button
  bottomButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(12),
    backgroundColor: colors.white,
  },
  continueBtn: {
    height: verticalScale(52),
    borderRadius: horizontalScale(14),
  },
  continueBtnDisabled: {
    backgroundColor: colors.bankTransferDisabledBtn,
    height: verticalScale(52),
    borderRadius: horizontalScale(14),
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueBtnDisabledText: {
    fontSize: fontSize(16),
    fontFamily: fonts.medium,
    color: colors.bankTransferDisabledText,
  },
});

export default styles;
