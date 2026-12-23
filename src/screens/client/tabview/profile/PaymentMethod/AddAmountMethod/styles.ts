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
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(30),
  },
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
    padding: horizontalScale(12),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: colors.white,
    position: 'relative',
  },
  selectedMethodCard: {
    borderColor: colors.primary,
    backgroundColor: '#F0EDFF',
  },
  checkIconWrapper: {
    position: 'absolute',
    top: horizontalScale(10),
    right: horizontalScale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    tintColor: colors.primary,
  },
  methodIconWrapper: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    borderRadius: horizontalScale(10),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  selectedMethodIconWrapper: {
    backgroundColor: colors.white,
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
  inputGroup: {
    marginBottom: verticalScale(20),
  },
  inputLabel: {
    fontSize: fontSize(14),
    fontFamily: fonts.bold,
    color: colors.gray,
    marginBottom: verticalScale(8),
  },
  mobileLabel: {
    marginTop: verticalScale(16),
  },
  mobileInputContainer: {
    marginTop: 0,
  },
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
  footer: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(12),
    backgroundColor: colors.white,
  },
});

export default styles;
