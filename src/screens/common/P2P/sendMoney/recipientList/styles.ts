import { StyleSheet } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  searchContainer: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(14),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: horizontalScale(14),
    paddingHorizontal: horizontalScale(14),
    height: verticalScale(48),
    borderWidth: 1,
    borderColor: '#ECEAF3',
    marginBottom: verticalScale(18),
  },
  searchIcon: {
    width: horizontalScale(18),
    height: horizontalScale(18),
    tintColor: '#8A8E9B',
    marginRight: horizontalScale(10),
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: '#1A1D26',
    padding: 0,
  },
  searchPlaceholderText: {
    flex: 1,
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: '#8A8E9B',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(14),
  },
  sectionTitle: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: '#1A1D26',
  },
  scrollList: {
    paddingBottom: verticalScale(24),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: verticalScale(80),
  },
  emptyStateView: {
    paddingHorizontal: 0,
    backgroundColor: 'transparent',
  },
  emptyList: {
    alignItems: 'center',
    paddingVertical: verticalScale(40),
  },
  emptyTitle: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: '#1A1D26',
    marginBottom: verticalScale(4),
  },
  emptyDesc: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: '#8A8E9B',
    textAlign: 'center',
  },
  loader: {
    marginTop: verticalScale(24),
  },
  skeletonContainer: {
    paddingTop: verticalScale(4),
  },
  skeletonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    borderWidth: 1,
    borderColor: '#ECEAF3',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(12),
  },
  skeletonMeta: {
    flex: 1,
    marginLeft: horizontalScale(14),
    justifyContent: 'center',
  },
  skeletonTitle: {
    marginBottom: verticalScale(8),
  },
  skeletonRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginLeft: horizontalScale(8),
  },
  skeletonAmount: {
    marginBottom: verticalScale(6),
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
  },
  receiptLoadingCard: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(20),
    padding: horizontalScale(28),
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptLoadingText: {
    fontSize: fontSize(14),
    fontFamily: fonts.medium,
    color: '#8A8E9B',
    marginTop: verticalScale(12),
  },
  receiptCard: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(24),
    paddingHorizontal: horizontalScale(24),
    paddingVertical: verticalScale(28),
    width: '100%',
    alignItems: 'center',
  },
  successCircle: {
    width: horizontalScale(64),
    height: horizontalScale(64),
    borderRadius: horizontalScale(32),
    backgroundColor: '#EAF9F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  checkmarkIcon: {
    width: horizontalScale(28),
    height: horizontalScale(28),
    tintColor: '#00BA63',
  },
  receiptHeaderTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: '#1A1D26',
    marginBottom: verticalScale(6),
  },
  receiptAmount: {
    fontSize: fontSize(32),
    fontFamily: fonts.bold,
    color: '#1A1D26',
    marginBottom: verticalScale(18),
  },
  receiptTable: {
    width: '100%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#ECEAF3',
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(20),
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(6),
  },
  receiptLabel: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: '#8A8E9B',
  },
  receiptValue: {
    fontSize: fontSize(13),
    fontFamily: fonts.semiBold,
    color: '#1A1D26',
    maxWidth: '60%',
    textAlign: 'right',
  },
  doneBtn: {
    backgroundColor: colors.primary,
    borderRadius: horizontalScale(14),
    height: verticalScale(48),
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  doneBtnText: {
    fontSize: fontSize(15),
    fontFamily: fonts.bold,
    color: colors.white,
  },
});

export default styles;
