import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.contractorCardBg,
    borderRadius: horizontalScale(24),
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(18),
    marginBottom: verticalScale(16),
    borderWidth: 1,
    borderColor: colors.contractorCardBorder,
    // Contained subtle drop shadow to prevent shadow bleeding between adjacent cells
    shadowColor: colors.contractorCardShadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  checkboxContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  checkboxImage: {
    width: horizontalScale(22),
    height: horizontalScale(22),
    resizeMode: 'contain',
  },
  roleRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
  },
  ratingDivider: {
    width: 1,
    height: verticalScale(12),
    backgroundColor: colors.contractorCardDivider,
    marginHorizontal: horizontalScale(8),
  },
  profileImg: {
    width: horizontalScale(56),
    height: horizontalScale(56),
    borderRadius: horizontalScale(28),
    backgroundColor: colors.statBorder,
  },
  cardMainInfo: {
    flex: 1,
    marginLeft: horizontalScale(14),
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contractorName: {
    fontSize: fontSize(17),
    fontFamily: fonts.semiBold,
    color: colors.contractorCardName,
    lineHeight: verticalScale(24),
  },
  newTag: {
    backgroundColor: colors.lightPurple,
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(2),
    borderRadius: horizontalScale(6),
    marginLeft: horizontalScale(8),
  },
  newTagText: {
    fontSize: fontSize(11),
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  contractorRole: {
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: colors.contractorCardText,
    lineHeight: verticalScale(20),
  },
  ratingText: {
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: colors.contractorCardText,
    marginLeft: horizontalScale(4),
  },
  starIcon: {
    width: horizontalScale(16),
    height: horizontalScale(16),
    tintColor: colors.contractorCardStar,
  },
  cardDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(14),
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  verticalDivider: {
    width: 1,
    height: verticalScale(12),
    backgroundColor: colors.contractorCardDivider,
    marginHorizontal: horizontalScale(10),
  },
  detailIcon: {
    width: horizontalScale(18),
    height: horizontalScale(18),
    tintColor: colors.contractorCardText,
    marginRight: horizontalScale(6),
    resizeMode: 'contain',
  },
  detailText: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: colors.contractorCardText,
    flexShrink: 1,
  },
  dashedDividerContainer: {
    marginTop: verticalScale(16),
    marginHorizontal: -horizontalScale(16),
  },
  scoresRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(18),
    position: 'relative',
  },
  scoreItem: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  scoreItemLeft: {
    paddingLeft: horizontalScale(8),
  },
  scoreItemRight: {
    paddingLeft: horizontalScale(24),
  },
  verticalDashedContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    marginLeft: -1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: fontSize(25),
    fontFamily: fonts.semiBold,
    color: colors.contractorCardScoreGreen,
    lineHeight: verticalScale(32),
    textAlign: 'left',
  },
  scoreLabel: {
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: colors.contractorCardText,
    marginTop: verticalScale(4),
    textAlign: 'left',
  },
});

export default styles;
