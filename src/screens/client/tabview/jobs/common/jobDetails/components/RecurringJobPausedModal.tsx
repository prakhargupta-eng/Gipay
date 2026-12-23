import React from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import strings from '@constants/strings';
import { RecurringLoopIcon, PauseIcon, CloseCrossIcon } from './RecurringIcons';

interface RecurringJobPausedModalProps {
  visible: boolean;
  onClose: () => void;
  onResume: () => void;
  loading?: boolean;
}

const RecurringJobPausedModal: React.FC<RecurringJobPausedModalProps> = ({
  visible,
  onClose,
  onResume,
  loading = false,
}) => {
  const recurringStrings = strings.client.jobDetails.recurring;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={loading ? undefined : onClose}
    >
      <TouchableWithoutFeedback onPress={loading ? undefined : onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              {/* Drag Handle */}
              <View style={styles.dragHandle} />

              {/* Header with Title and Close X */}
              <View style={styles.headerRow}>
                <View style={styles.headerLeft}>
                  <View style={styles.headerIconCircle}>
                    <RecurringLoopIcon size={20} color={colors.primary} />
                  </View>
                  <AppText style={styles.headerTitle}>
                    {recurringStrings.title}
                  </AppText>
                </View>

                <TouchableOpacity
                  style={[styles.closeBtn, loading && { opacity: 0.5 }]}
                  onPress={onClose}
                  activeOpacity={0.7}
                  disabled={loading}
                >
                  <CloseCrossIcon size={20} color="#111827" />
                </TouchableOpacity>
              </View>

              {/* Big Pause Icon in Center */}
              <View style={styles.centerSection}>
                <View style={styles.bigPauseCircle}>
                  <PauseIcon size={28} color={colors.white} />
                </View>

                <AppText style={styles.pausedTitle}>
                  {recurringStrings.pausedTitle}
                </AppText>
                <AppText style={styles.pausedSubtitle}>
                  {recurringStrings.pausedSubtitle}
                </AppText>
              </View>

              {/* Resume Job Action Button */}
              <TouchableOpacity
                style={[styles.resumeButton, loading && { opacity: 0.7 }]}
                onPress={onResume}
                activeOpacity={0.8}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <AppText style={styles.resumeButtonText}>
                    {recurringStrings.resumeJob}
                  </AppText>
                )}
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: colors.white,
    borderTopLeftRadius: horizontalScale(24),
    borderTopRightRadius: horizontalScale(24),
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(30),
  },
  dragHandle: {
    width: horizontalScale(44),
    height: verticalScale(4),
    backgroundColor: '#E5E7EB',
    borderRadius: verticalScale(2),
    alignSelf: 'center',
    marginBottom: verticalScale(14),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: verticalScale(12),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconCircle: {
    width: horizontalScale(36),
    height: horizontalScale(36),
    borderRadius: horizontalScale(18),
    backgroundColor: '#ECEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(10),
  },
  headerTitle: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: colors.black,
  },
  closeBtn: {
    padding: horizontalScale(6),
  },
  centerSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(24),
  },
  bigPauseCircle: {
    width: horizontalScale(64),
    height: horizontalScale(64),
    borderRadius: horizontalScale(32),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(16),
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  pausedTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.black,
    textAlign: 'center',
  },
  pausedSubtitle: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: verticalScale(6),
    paddingHorizontal: horizontalScale(20),
  },
  resumeButton: {
    height: verticalScale(52),
    backgroundColor: colors.primary,
    borderRadius: horizontalScale(14),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(10),
  },
  resumeButtonText: {
    fontSize: fontSize(16),
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
});

export default RecurringJobPausedModal;
