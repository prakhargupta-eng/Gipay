// src/screens/common/QRCode/receiveQRCode/styles.ts

import { StyleSheet } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: verticalScale(120),
  },
  circularBackBtn: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    borderRadius: horizontalScale(20),
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  backIcon: {
    width: horizontalScale(18),
    height: horizontalScale(18),
    tintColor: colors.black,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(40),
    paddingBottom: verticalScale(32),
    justifyContent: 'space-between',
  },
  contentWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  // Main QR Card
  card: {
    width: '100%',
    backgroundColor: colors.F2FFF8,
    borderRadius: horizontalScale(32),
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(28),
    alignItems: 'center',
  },
  // Profile Row
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    width: horizontalScale(48),
    height: horizontalScale(48),
    borderRadius: horizontalScale(24),
    borderWidth: 1.04,
    borderColor: colors.primary,
    overflow: 'hidden',
    backgroundColor: '#F3EDFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontFamily: fonts.bold,
    fontSize: fontSize(16),
    color: colors.primary,
  },
  userNameText: {
    fontFamily: fonts.bold,
    fontSize: fontSize(20),
    lineHeight: verticalScale(24),
    color: colors.headingColor,
    marginLeft: horizontalScale(12),
  },
  gigpayIdText: {
    fontFamily: fonts.medium,
    fontSize: fontSize(13),
    color: colors.textSecondary,
    marginLeft: horizontalScale(12),
    marginTop: verticalScale(4),
  },
  qrContainer: {
    width: horizontalScale(220),
    height: horizontalScale(220),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(24),
    marginBottom: verticalScale(20),
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    padding: horizontalScale(8),
    overflow: 'hidden',
  },
  qrImage: {
    height: '100%',
    width: '100%',
  },
  // Card Footer Text
  cardFooterText: {
    fontFamily: fonts.medium,
    fontSize: fontSize(20),
    lineHeight: verticalScale(24),
    color: colors.headingColor,
    textAlign: 'center',
  },
  // Share Button
  shareBtn: {
    width: '100%',
    backgroundColor: colors.primary,
    height: verticalScale(54),
    borderRadius: horizontalScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(28),
  },
  shareBtnText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(16),
    color: colors.white,
  },
  visibleContainer: {
    flex: 1,
    backgroundColor: colors.white,
  },
  hiddenCardContainer: {
    position: 'absolute',
    top: verticalScale(100),
    left: horizontalScale(20),
    right: horizontalScale(20),
    zIndex: -1,
    elevation: -1,
  },
  brandingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(14),
  },
  brandingIcon: {
    width: horizontalScale(26),
    height: verticalScale(16),
    marginRight: horizontalScale(6),
  },
  brandingText: {
    fontFamily: fonts.bold,
    fontSize: fontSize(16),
    color: colors.headingColor,
    letterSpacing: 0.3,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
  },
  emptyStateView: {
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
});

export default styles;
