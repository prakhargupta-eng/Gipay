import { StyleSheet } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

export const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  screenScrollContent: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(40),
  },
  contractorSelectLabel: {
    fontSize: fontSize(14),
    fontFamily: fonts.medium,
    color: colors.statusDefault || '#6B7280',
    marginBottom: verticalScale(6),
  },
  sectionTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.ratingCardTextDark || '#1C1C1E',
    marginBottom: verticalScale(16),
  },
  categoryItem: {
    marginBottom: verticalScale(18),
  },
  starRatingContainer: {
    marginLeft: horizontalScale(10),
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  categoryLabel: {
    fontSize: fontSize(15),
    fontFamily: fonts.medium,
    color: colors.ratingCardTextDark || '#1C1C1E',
  },
  categoryLabelError: {
    color: colors.ratingCardTextDark || '#FF4D4F',
  },
  categoryErrorText: {
    fontSize: fontSize(12),
    fontFamily: fonts.medium,
    color: colors.red || '#FF4D4F',
  },
  questionCard: {
    backgroundColor: colors.ratingQuestionCardBg || '#F5F2FD',
    borderRadius: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    marginTop: verticalScale(10),
    marginBottom: verticalScale(20),
  },
  questionTitle: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: colors.ratingQuestionTitle || '#1C1939',
    marginBottom: verticalScale(14),
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(20),
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    width: horizontalScale(20),
    height: horizontalScale(20),
    borderRadius: horizontalScale(10),
    borderWidth: 1.5,
    borderColor: colors.ratingRadioBorder || '#D1D5DB',
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  radioCheckIcon: {
    width: horizontalScale(11),
    height: horizontalScale(11),
    tintColor: colors.white,
  },
  radioLabel: {
    fontSize: fontSize(14),
    fontFamily: fonts.medium,
    color: colors.ratingQuestionTitle || '#1C1939',
    marginLeft: horizontalScale(8),
  },
  reviewLabel: {
    fontSize: fontSize(14),
    fontFamily: fonts.medium,
    color: colors.ratingLabelGray || '#8E8E93',
    marginBottom: verticalScale(8),
  },
  reviewInputContainer: {
    borderWidth: 1,
    borderColor: colors.border || '#E5E7EB',
    borderRadius: horizontalScale(12),
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(10),
    backgroundColor: colors.white,
    height: verticalScale(108),
  },
  reviewInputContainerError: {
    borderColor: colors.red || '#FF4D4F',
    borderWidth: 1.5,
  },
  reviewInput: {
    fontSize: fontSize(14),
    lineHeight: verticalScale(20),
    fontFamily: fonts.regular,
    color: colors.ratingCardTextDark || '#1C1C1E',
    textAlignVertical: 'top',
    padding: 0,
    height: verticalScale(84),
  },
  charCounter: {
    fontSize: fontSize(12),
    fontFamily: fonts.regular,
    color: colors.ratingLabelGray || '#8E8E93',
    textAlign: 'right',
    marginTop: verticalScale(6),
    marginBottom: verticalScale(24),
  },
  submitButton: {
    backgroundColor: colors.primary,
    height: verticalScale(50),
    borderRadius: horizontalScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: colors.white,
  },
});

export default styles;
