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
import { StopSquareIcon } from './RecurringIcons';

interface StopRecurringModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirmStop: () => void;
  loading?: boolean;
}

const StopRecurringModal: React.FC<StopRecurringModalProps> = ({
  visible,
  onClose,
  onConfirmStop,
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

              {/* Stop Icon in Center */}
              <View style={styles.centerSection}>
                <View style={styles.stopIconCircle}>
                  <StopSquareIcon size={24} color="#EB5757" />
                </View>

                <AppText style={styles.stopTitle}>
                  {recurringStrings.stopConfirmTitle}
                </AppText>
                <AppText style={styles.stopSubtitle}>
                  {recurringStrings.stopConfirmSubtitle}
                </AppText>
              </View>

              {/* Action Buttons: Cancel and Stop Job */}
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
                  style={[styles.stopJobButton, loading && { opacity: 0.7 }]}
                  onPress={onConfirmStop}
                  activeOpacity={0.8}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <AppText style={styles.stopJobButtonText}>
                      {recurringStrings.stopJob}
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
    backgroundColor: '#E5E7EB',
    borderRadius: verticalScale(2),
    alignSelf: 'center',
    marginBottom: verticalScale(14),
  },
  centerSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(16),
  },
  stopIconCircle: {
    width: horizontalScale(60),
    height: horizontalScale(60),
    borderRadius: horizontalScale(30),
    backgroundColor: '#FDECEC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  stopTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.black,
    textAlign: 'center',
  },
  stopSubtitle: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: verticalScale(8),
    lineHeight: verticalScale(20),
    paddingHorizontal: horizontalScale(16),
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(10),
    gap: horizontalScale(12),
  },
  cancelButton: {
    flex: 1,
    height: verticalScale(50),
    borderRadius: horizontalScale(12),
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  cancelButtonText: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: colors.black,
  },
  stopJobButton: {
    flex: 1,
    height: verticalScale(50),
    borderRadius: horizontalScale(12),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopJobButtonText: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: colors.white,
  },
});

export default StopRecurringModal;
