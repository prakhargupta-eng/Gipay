import { StyleSheet } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

const styles = StyleSheet.create({
  recipientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    borderWidth: 1,
    borderColor: colors.p2pBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(12),
  },
  avatarContainer: {
    width: horizontalScale(52),
    height: horizontalScale(52),
    borderRadius: horizontalScale(16),
    backgroundColor: colors.p2pAvatarBg,
    borderWidth: 1.2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(14),
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: horizontalScale(16),
  },
  avatar: {
    width: horizontalScale(52),
    height: horizontalScale(52),
    borderRadius: horizontalScale(16),
    backgroundColor: colors.p2pAvatarBg,
    borderWidth: 1.2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(14),
    overflow: 'hidden',
  },
  avatarText: {
    fontSize: fontSize(17),
    fontFamily: fonts.semiBold,
    color: colors.p2pAvatarText,
  },
  metaCol: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    marginRight: horizontalScale(10),
  },
  nameTitle: {
    fontSize: fontSize(16),
    fontFamily: fonts.semiBold,
    color: colors.p2pInputText,
    marginBottom: verticalScale(3),
  },
  roleTitle: {
    fontSize: fontSize(16),
    fontFamily: fonts.semiBold,
    color: colors.p2pInputText,
    marginBottom: verticalScale(3),
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  subtitleText: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  personSubtitle: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  subtitleAgo: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  userTag: {
    fontSize: fontSize(11),
    fontFamily: fonts.medium,
    color: colors.primary,
    marginTop: verticalScale(2),
  },
  rightCol: {
    maxWidth: '40%',
    alignItems: 'flex-end',
    justifyContent: 'center',
    flexShrink: 1,
  },
  amountValue: {
    maxWidth: '100%',
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.p2pInputText,
    marginBottom: verticalScale(4),
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(3),
    borderRadius: horizontalScale(14),
  },
  badgeSent: {
    backgroundColor: colors.p2pSentBg,
  },
  badgeReceived: {
    backgroundColor: colors.p2pReceivedBg,
  },
  badgePending: {
    backgroundColor: colors.p2pPendingBg,
  },
  badgeIcon: {
    marginRight: horizontalScale(4),
  },
  badgeText: {
    fontSize: fontSize(12),
    fontFamily: fonts.medium,
  },
  badgeTextSent: {
    color: colors.p2pSentText,
  },
  badgeTextReceived: {
    color: colors.p2pReceivedText,
  },
  badgeTextPending: {
    color: colors.p2pPendingText,
  },
});

export default styles;

