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
import { PlayIcon } from './RecurringIcons';

interface ResumeRecurringModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirmResume: () => void;
  loading?: boolean;
}

const ResumeRecurringModal: React.FC<ResumeRecurringModalProps> = ({
  visible,
  onClose,
  onConfirmResume,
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

              {/* Play / Resume Icon in Center */}
              <View style={styles.centerSection}>
                <View style={styles.playIconCircle}>
                  <PlayIcon size={24} color={colors.primary} />
                </View>

                <AppText style={styles.resumeTitle}>
                  {recurringStrings.resumeConfirmTitle || 'Resume Recurring Job?'}
                </AppText>
                <AppText style={styles.resumeSubtitle}>
                  {recurringStrings.resumeConfirmSubtitle ||
                    'This will re-enable the recurring schedule and continue future occurrence generation.'}
                </AppText>
              </View>

              {/* Action Buttons: Cancel and Resume Job */}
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
                  style={[styles.resumeJobButton, loading && { opacity: 0.7 }]}
                  onPress={onConfirmResume}
                  activeOpacity={0.8}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <AppText style={styles.resumeJobButtonText}>
                      {recurringStrings.resumeJob || 'Resume Job'}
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
  playIconCircle: {
    width: horizontalScale(56),
    height: horizontalScale(56),
    borderRadius: horizontalScale(28),
    backgroundColor: '#F3EDFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(14),
    paddingLeft: horizontalScale(3), // slight optical center for play triangle
  },
  resumeTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.black,
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  resumeSubtitle: {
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
  resumeJobButton: {
    flex: 1,
    height: verticalScale(48),
    borderRadius: horizontalScale(12),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resumeJobButtonText: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
});

export default ResumeRecurringModal;

