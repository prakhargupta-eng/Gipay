import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';

export default StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  switchContainer: {
    marginTop: verticalScale(12),
    marginBottom: verticalScale(10),
    marginHorizontal: horizontalScale(20),
    alignItems: 'center',
  },
  toggleContainer: {
    marginVertical: 0,
    width: '100%',
  },
  toggleWrapper: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
    height: verticalScale(48),
    borderRadius: verticalScale(24),
  },
  toggleSlider: {
    backgroundColor: colors.primary,
    height: verticalScale(48),
    borderRadius: verticalScale(24),
  },
  toggleText: {
    color: colors.primary,
    fontSize: fontSize(14),
    fontFamily: fonts.medium,
  },
  toggleActiveText: {
    color: colors.white,
    fontSize: fontSize(14),
    fontFamily: fonts.semiBold,
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(40),
    flexGrow: 1,
  },
});
