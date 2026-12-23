// src/screens/common/QRCode/scanQRCode/styles.ts

import { StyleSheet } from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

export const DARK_BG = '#1E1E1E';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_BG,
  },
  scannerBody: {
    flex: 1,
    position: 'relative',
    backgroundColor: DARK_BG,
  },
  overlayContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: verticalScale(20),
  },
  viewfinderFrame: {
    position: 'absolute',
    borderRadius: 36,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  verifyingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(10),
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  verifyingText: {
    fontFamily: fonts.medium,
    fontSize: fontSize(13),
    color: colors.white,
  },
  // 4 White Curved Corners
  corner: {
    position: 'absolute',
    width: horizontalScale(64),
    height: horizontalScale(64),
    borderColor: colors.white,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 36,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 36,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 36,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 36,
  },
  cornerValid: {
    borderColor: '#10B981',
  },
  cornerInvalid: {
    borderColor: '#EF4444',
  },
  // Laser Sweep Line
  laserLine: {
    position: 'absolute',
    top: 0,
    left: horizontalScale(20),
    right: horizontalScale(20),
    height: 4,
    backgroundColor: colors.white,
    shadowColor: colors.white,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
    borderRadius: 2,
  },
  laserLineValid: {
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
  },
  laserLineInvalid: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
  },
  scanTargetTouch: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: verticalScale(16),
  },
  tapPromptBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(6),
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  tapPromptText: {
    fontFamily: fonts.medium,
    fontSize: fontSize(12),
    color: '#E5E7EB',
  },
  // Bottom Section: Upload QR Button
  bottomSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: verticalScale(16),
  },
  uploadButton: {
    width: horizontalScale(60),
    height: horizontalScale(60),
    borderRadius: horizontalScale(30),
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadIcon: {
    width: horizontalScale(30),
    height: horizontalScale(30),
    tintColor: colors.white,
  },
  uploadText: {
    fontFamily: fonts.medium,
    fontSize: fontSize(14),
    color: colors.white,
    marginTop: verticalScale(10),
    textAlign: 'center',
  },
});

export default styles;
