// src/screens/contractor/tabview/home/discover/DiscoverJobs/components/filterModal/styles.ts

import { StyleSheet } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.modalOverlay,
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: colors.white,
    borderTopLeftRadius: horizontalScale(28),
    borderTopRightRadius: horizontalScale(28),
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(32),
    maxHeight: '90%',
  },
  handle: {
    width: horizontalScale(44),
    height: verticalScale(4),
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: verticalScale(16),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  title: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.ratingQuestionTitle,
  },
  clearText: {
    fontSize: fontSize(15),
    fontFamily: fonts.medium,
    color: colors.primary,
  },
  scrollContent: {
    paddingBottom: verticalScale(16),
  },
  section: {
    marginBottom: verticalScale(22),
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(14),
  },
  sectionLabel: {
    fontSize: fontSize(13),
    fontFamily: fonts.medium,
    color: colors.textDarkGray,
    marginBottom: verticalScale(8),
  },
  rateRangeValueText: {
    fontSize: fontSize(13),
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: horizontalScale(14),
    marginBottom: verticalScale(20),
  },
  dateInputContainer: {
    flex: 1,
  },
  dateInput: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: horizontalScale(10),
    paddingHorizontal: horizontalScale(14),
    height: verticalScale(46),
    backgroundColor: colors.white,
  },
  dateText: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: colors.textDark,
  },
  placeholderText: {
    color: colors.textSecondary,
  },
  inputIcon: {
    width: horizontalScale(18),
    height: horizontalScale(18),
    resizeMode: 'contain',
    tintColor: colors.textSecondary,
  },
  // Dual Slider Styles
  sliderContainer: {
    height: verticalScale(28),
    justifyContent: 'center',
    position: 'relative',
    marginHorizontal: horizontalScale(4),
  },
  sliderTrackWrapper: {
    height: verticalScale(28),
    marginHorizontal: 14,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrackBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
  },
  sliderActiveTrack: {
    position: 'absolute',
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  thumbTouchTarget: {
    position: 'absolute',
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    top: 0,
    zIndex: 10,
  },
  thumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.sliderThumbBg,
    borderWidth: 2.5,
    borderColor: colors.primary,
    elevation: 3,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  tickLabelsRow: {
    height: verticalScale(34),
    position: 'relative',
    marginTop: verticalScale(4),
    marginHorizontal: horizontalScale(4),
  },
  tickItem: {
    alignItems: 'center',
  },
  tickMark: {
    width: 1,
    height: 4,
    backgroundColor: colors.D1D5DB,
    marginBottom: verticalScale(4),
  },
  tickText: {
    fontSize: fontSize(11),
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  // Rating Pills
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: horizontalScale(8),
  },
  ratingPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: verticalScale(38),
    borderRadius: horizontalScale(10),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  ratingPillSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.filterPillBgSelected,
  },
  ratingStarIcon: {
    width: horizontalScale(16),
    height: horizontalScale(16),
  },
  starFilled: {
    tintColor: colors.filterStarFilled,
  },
  starEmpty: {
    tintColor: colors.D1D5DB,
  },
  ratingPillText: {
    fontSize: fontSize(13),
    fontFamily: fonts.medium,
    color: colors.textMediumGray,
  },
  ratingPillTextSelected: {
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  // Certifications Dropdown
  certDropdown: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: horizontalScale(10),
    paddingHorizontal: horizontalScale(14),
    height: verticalScale(46),
    backgroundColor: colors.white,
  },
  certDropdownText: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: colors.textDark,
    flex: 1,
  },
  dropdownIcon: {
    width: horizontalScale(14),
    height: horizontalScale(14),
    resizeMode: 'contain',
    tintColor: colors.textSecondary,
  },
  // Bottom Buttons
  buttonRow: {
    flexDirection: 'row',
    gap: horizontalScale(14),
    marginTop: verticalScale(8),
  },
  button: {
    flex: 1,
    height: verticalScale(48),
    borderRadius: horizontalScale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  applyButton: {
    backgroundColor: colors.primary,
  },
  cancelButtonText: {
    fontSize: fontSize(15),
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  applyButtonText: {
    fontSize: fontSize(15),
    fontFamily: fonts.bold,
    color: colors.white,
  },
});

export default styles;
