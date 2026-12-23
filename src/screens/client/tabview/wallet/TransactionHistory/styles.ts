import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
  },
  headerFilterBtn: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: horizontalScale(12),
    backgroundColor: '#F9FAFB',
  },
  headerFilterBtnActive: {
    borderColor: colors.primary,
    backgroundColor: '#F0EDFF',
  },
  filterIcon: {
    width: horizontalScale(20),
    height: horizontalScale(20),
    resizeMode: 'contain',
    tintColor: colors.black,
  },
  headerFilterIcon: {
    width: horizontalScale(20),
    height: horizontalScale(20),
    resizeMode: 'contain',
    tintColor: colors.black,
  },
  filterBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.primary,
    borderRadius: horizontalScale(10),
    width: horizontalScale(20),
    height: horizontalScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  filterBadgeText: {
    color: colors.white,
    fontSize: fontSize(10),
    fontFamily: fonts.bold,
  },
  listContent: {
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(40),
  },
});

export default styles;
