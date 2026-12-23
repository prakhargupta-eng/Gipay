import { StyleSheet, Platform } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
    marginTop: -verticalScale(40),
  },
  scrollContentKeyboard: {
    justifyContent: 'flex-start',
    marginTop: 0,
    paddingTop: verticalScale(10),
    paddingBottom: Platform.OS === 'android' ? verticalScale(100) : verticalScale(20),
  },
  scrollInner: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  scrollInnerKeyboard: {
    justifyContent: 'flex-start',
  },

  // Centered Payment Content
  centeredContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
    marginTop: -verticalScale(40),
  },
  avatarContainer: {
    width: horizontalScale(70),
    height: horizontalScale(70),
    borderRadius: horizontalScale(18),
    backgroundColor: colors.p2pAvatarBgPurple,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  avatarContainerCompact: {
    width: horizontalScale(56),
    height: horizontalScale(56),
    borderRadius: horizontalScale(14),
    marginBottom: verticalScale(6),
  },
  avatarText: {
    fontSize: fontSize(24),
    fontFamily: fonts.bold,
    color: colors.p2pAvatarText,
  },
  avatarTextCompact: {
    fontSize: fontSize(20),
  },
  payingLabel: {
    fontSize: fontSize(15),
    fontFamily: fonts.regular,
    color: colors.p2pPlaceholder,
    marginBottom: verticalScale(8),
  },
  payingLabelCompact: {
    marginBottom: verticalScale(4),
  },
  amountRow: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: verticalScale(6),
    minHeight: verticalScale(56),
    position: 'relative',
  },
  amountDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '92%',
  },
  amountCursor: {
    width: horizontalScale(3),
    height: fontSize(36),
    backgroundColor: colors.primary,
    borderRadius: horizontalScale(1.5),
    marginLeft: horizontalScale(3),
  },
  currencySymbol: {
    fontSize: fontSize(40),
    fontFamily: fonts.bold,
    color: colors.p2pInputText,
    marginRight: 0,
  },
  amountText: {
    fontSize: fontSize(40),
    fontFamily: fonts.bold,
    color: colors.p2pInputText,
  },
  placeholderText: {
    color: colors.gray,
  },
  hiddenAmountInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.01,
    color: 'transparent',
    backgroundColor: 'transparent',
  },
  limitText: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: colors.p2pPlaceholder,
    textAlign: 'center',
    marginTop: verticalScale(4),
  },
  limitErrorText: {
    fontSize: fontSize(12),
    fontFamily: fonts.medium,
    color: colors.red,
    textAlign: 'center',
    marginTop: verticalScale(4),
    paddingHorizontal: horizontalScale(16),
  },

  // Beneficiary Earning Fee Row
  feeContainerWrapper: {
    position: 'relative',
    zIndex: 10,
    alignItems: 'center',
    marginTop: verticalScale(6),
  },
  feeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feeInfoIcon: {
    width: horizontalScale(16),
    height: horizontalScale(16),
    tintColor: colors.primary,
    marginRight: horizontalScale(6),
  },
  feeText: {
    fontSize: fontSize(13),
    fontFamily: fonts.medium,
    color: '#6B7280',
  },
  calculationBadge: {
    marginTop: verticalScale(6),
    backgroundColor: '#F3F4F6',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(4),
    borderRadius: horizontalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calculationLabel: {
    fontSize: fontSize(12),
    fontFamily: fonts.medium,
    color: '#4B5563',
  },
  calculationValue: {
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  feeTooltipContainer: {
    position: 'absolute',
    top: '100%',
    marginTop: verticalScale(6),
    backgroundColor: colors.white,
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(10),
    borderRadius: horizontalScale(8),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
    width: horizontalScale(240),
    alignSelf: 'center',
    zIndex: 20,
  },
  feeTooltipArrow: {
    position: 'absolute',
    top: -verticalScale(7),
    alignSelf: 'center',
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderBottomWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.white,
  },
  feeTooltipText: {
    fontSize: fontSize(12),
    fontFamily: fonts.medium,
    color: '#1F2937',
    textAlign: 'center',
    lineHeight: verticalScale(16),
  },

  noteContainer: {
    backgroundColor: colors.p2pNoteBg,
    borderRadius: horizontalScale(14),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(8),
    marginTop: verticalScale(14),
    minWidth: horizontalScale(130),
    maxWidth: '85%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  noteContainerFocused: {
    borderColor: colors.primary,
  },
  noteCursor: {
    width: horizontalScale(2),
    height: fontSize(14),
    backgroundColor: colors.primary,
    borderRadius: 1,
    marginLeft: horizontalScale(3),
  },
  noteContainerCompact: {
    marginTop: verticalScale(10),
  },
  notePrefix: {
    fontSize: fontSize(13),
    fontFamily: fonts.semiBold,
    color: colors.p2pAvatarText,
  },
  noteInput: {
    fontSize: fontSize(13),
    fontFamily: fonts.medium,
    color: colors.p2pAvatarText,
    textAlign: 'center',
    padding: 0,
    margin: 0,
    minHeight: verticalScale(20),
  },
  noteInputWithText: {
    textAlign: 'left',
    flexShrink: 1,
  },

  balanceInfo: {
    fontSize: fontSize(12),
    fontFamily: fonts.regular,
    color: colors.p2pPlaceholder,
    marginTop: verticalScale(18),
  },
  balanceInfoCompact: {
    marginTop: verticalScale(10),
  },
  balanceHighlight: {
    fontFamily: fonts.semiBold,
    color: colors.p2pInputText,
  },
  // Bank Transfer Variant Styles
  bankAvatarContainer: {
    width: horizontalScale(64),
    height: horizontalScale(64),
    borderRadius: horizontalScale(16),
    backgroundColor: colors.p2pBankAvatarBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(14),
  },
  bankAvatarContainerCompact: {
    width: horizontalScale(52),
    height: horizontalScale(52),
    borderRadius: horizontalScale(14),
    marginBottom: verticalScale(6),
  },
  bankAvatarText: {
    fontSize: fontSize(22),
    fontFamily: fonts.bold,
    color: colors.p2pAvatarText,
  },
  bankAvatarTextCompact: {
    fontSize: fontSize(18),
  },
  bankPayingLabel: {
    fontSize: fontSize(15),
    fontFamily: fonts.medium,
    color: colors.p2pPlaceholder,
    marginBottom: verticalScale(12),
    textAlign: 'center',
  },
  bankPayingLabelCompact: {
    marginBottom: verticalScale(4),
  },
  bankVerifiedRow: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(16),
    width: '100%',
    paddingHorizontal: horizontalScale(50),
  },
  bankVerifiedRowCompact: {
    marginBottom: verticalScale(6),
  },
  bankVerifyNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankVerifyIcon: {
    width: horizontalScale(18),
    height: horizontalScale(18),
    marginRight: horizontalScale(6),
  },
  bankVerifyTitle: {
    fontSize: fontSize(13),
    fontFamily: fonts.medium,
    color: colors.p2pInputText,
    textAlign: 'center',
  },
  bankVerifySubtitle: {
    fontSize: fontSize(15),
    fontFamily: fonts.bold,
    color: colors.p2pInputText,
    marginTop: verticalScale(4),
    textAlign: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(8),
    gap: horizontalScale(6),
  },
  errorIcon: {
    width: horizontalScale(14),
    height: horizontalScale(14),
    tintColor: colors.red,
  },
  errorText: {
    fontSize: fontSize(12),
    fontFamily: fonts.medium,
    color: colors.red,
  },

  // Bottom Area
  bottomContainer: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(16),
  },
  continueButton: {
    height: verticalScale(54),
    borderRadius: horizontalScale(16),
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: colors.white,
  },

  // Success Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.modalOverlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(25),
    padding: horizontalScale(24),
    width: '100%',
    alignItems: 'center',
  },
  successAmount: {
    fontSize: fontSize(36),
    fontFamily: fonts.bold,
    color: colors.p2pInputText,
    textAlign: 'center',
    marginBottom: verticalScale(14),
  },
  successTitle: {
    fontSize: fontSize(20),
    fontFamily: fonts.bold,
    color: colors.p2pInputText,
    textAlign: 'center',
    marginBottom: verticalScale(6),
  },
  successSubTitle: {
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: colors.p2pPlaceholder,
    textAlign: 'center',
    marginBottom: verticalScale(24),
  },
  doneBtn: {
    backgroundColor: colors.primary,
    borderRadius: horizontalScale(12),
    height: verticalScale(50),
    width: '50%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBtnText: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  modalBtnTextPrimary: {
    color: colors.white,
  },
});

export default styles;
