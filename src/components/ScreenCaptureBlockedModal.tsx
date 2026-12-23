import React from 'react';
import {
  Image,
  Modal,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import AppText from '@components/AppText';
import TopHeader from '@components/TopHeader';
import strings from '@constants/strings';

const securityIllustration = require('@assets/images/common/screenCaptureBlocked.png');

interface ScreenCaptureBlockedModalProps {
  visible: boolean;
  onClose?: () => void;
  appName?: string;
  headerTitle?: string;
  isRecordingActive?: boolean;
}

export const ScreenCaptureBlockedModal: React.FC<ScreenCaptureBlockedModalProps> = ({
  visible,
  onClose,
  appName = 'GigPay',
  headerTitle = strings.common.screenCapture.protectedScreen,
  isRecordingActive = false,
}) => {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={() => {
        if (!isRecordingActive && onClose) {
          onClose();
        }
      }}
    >
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        {/* Custom Header using TopHeader */}
        <TopHeader
          title={headerTitle}
          onBack={!isRecordingActive ? onClose : undefined}
          hideBackButton={isRecordingActive}
        />

        {/* Main Content */}
        <View style={styles.centerContent}>
          {/* Relatable Screen Capture Security Illustration */}
          <View style={styles.illustrationWrapper}>
            <Image
              source={securityIllustration}
              style={styles.illustration}
              resizeMode="contain"
            />
          </View>

          {/* Blocked Title */}
          <AppText style={styles.mainTitle}>
            {strings.common.screenCapture.blockedTitle}
          </AppText>

          {/* Rich Text Description */}
          <AppText style={styles.description}>
            {strings.common.screenCapture.blockedDescPrefix}
            <AppText style={styles.boldHighlight}>{appName}</AppText>
            {strings.common.screenCapture.blockedDescSuffix}
          </AppText>

          {/* Persistent Recording Warning Banner */}
          {isRecordingActive && (
            <View style={styles.persistentWarningBox}>
              <AppText style={styles.persistentWarningText}>
                <AppText style={styles.persistentWarningBold}>
                  {strings.common.screenCapture.securityNotice}
                </AppText>
                {strings.common.screenCapture.recordingWarning}
              </AppText>
            </View>
          )}
        </View>

        {/* Bottom Brand Bar */}
        <View style={styles.bottomBrand}>
          <View style={styles.brandRow}>
            <View style={styles.shieldPill}>
              <View style={styles.shieldDot} />
              <AppText style={styles.brandText}>
                {appName} {strings.common.screenCapture.securityBadge}
              </AppText>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  recordingLockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  recordingPulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  recordingLockedText: {
    color: '#EF4444',
    fontSize: fontSize(10),
    fontFamily: fonts.bold,
    letterSpacing: 0.5,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(32),
    marginTop: verticalScale(-20),
  },
  illustrationWrapper: {
    width: horizontalScale(200),
    height: horizontalScale(200),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(28),
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  mainTitle: {
    fontSize: fontSize(22),
    fontFamily: fonts.bold,
    color: '#111827',
    textAlign: 'center',
    marginBottom: verticalScale(12),
  },
  description: {
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: verticalScale(22),
    paddingHorizontal: horizontalScale(8),
  },
  boldHighlight: {
    fontFamily: fonts.bold,
    color: '#111827',
  },
  persistentWarningBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 12,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(10),
    marginTop: verticalScale(24),
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  persistentWarningText: {
    color: '#DC2626',
    fontSize: fontSize(12),
    fontFamily: fonts.medium,
    textAlign: 'center',
    lineHeight: verticalScale(18),
  },
  persistentWarningBold: {
    fontFamily: fonts.bold,
    color: '#B91C1C',
  },
  bottomBrand: {
    paddingBottom: verticalScale(28),
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(6),
    borderRadius: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  shieldDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00A884',
  },
  brandText: {
    color: '#00A884',
    fontSize: fontSize(13),
    fontFamily: fonts.semiBold,
    letterSpacing: 0.3,
  },
});

export default ScreenCaptureBlockedModal;
