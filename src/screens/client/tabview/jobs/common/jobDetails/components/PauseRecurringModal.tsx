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
import { PauseIcon } from './RecurringIcons';

interface PauseRecurringModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirmPause: () => void;
  loading?: boolean;
}

const PauseRecurringModal: React.FC<PauseRecurringModalProps> = ({
  visible,
  onClose,
  onConfirmPause,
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

              {/* Pause Icon in Center */}
              <View style={styles.centerSection}>
                <View style={styles.pauseIconCircle}>
                  <PauseIcon size={24} color={colors.primary} />
                </View>

                <AppText style={styles.pauseTitle}>
                  {recurringStrings.pauseConfirmTitle || 'Pause Recurring Job?'}
                </AppText>
                <AppText style={styles.pauseSubtitle}>
                  {recurringStrings.pauseConfirmSubtitle ||
                    'This job will not repeat until you resume it.'}
                </AppText>
              </View>

              {/* Action Buttons: Cancel and Pause Job */}
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.cancelButton, loading && { opacity: 0.6 }]}
                  onPress={onClose}
                  activeOpacity={0.7}
                  disabled={loading}
                >
                  <AppText style={styles.cancelButtonText}>
                    {recurringStrings.cancel}
                  </AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.pauseJobButton, loading && { opacity: 0.7 }]}
                  onPress={onConfirmPause}
                  activeOpacity={0.8}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <AppText style={styles.pauseJobButtonText}>
                      {recurringStrings.pauseJob || 'Pause Job'}
                    </AppText>
                  )}
                </TouchableOpacity>
              </View>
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
    borderRadius: horizontalScale(2),
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: verticalScale(18),
  },
  centerSection: {
    alignItems: 'center',
    paddingVertical: verticalScale(8),
  },
  pauseIconCircle: {
    width: horizontalScale(56),
    height: horizontalScale(56),
    borderRadius: horizontalScale(28),
    backgroundColor: '#F3EDFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(14),
  },
  pauseTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.black,
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  pauseSubtitle: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: verticalScale(18),
    paddingHorizontal: horizontalScale(16),
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(24),
    gap: horizontalScale(12),
  },
  cancelButton: {
    flex: 1,
    height: verticalScale(48),
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: colors.black,
  },
  pauseJobButton: {
    flex: 1,
    height: verticalScale(48),
    borderRadius: horizontalScale(12),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pauseJobButtonText: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
});

export default PauseRecurringModal;

