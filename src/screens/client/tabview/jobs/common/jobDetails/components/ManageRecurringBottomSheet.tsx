import React from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import strings from '@constants/strings';
import {
  RecurringLoopIcon,
  PauseIcon,
  PlayIcon,
  StopSquareIcon,
  PencilIcon,
  ChevronRightIcon,
} from './RecurringIcons';

interface ManageRecurringBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  status: 'active' | 'paused' | 'stopped';
  nDays?: number;
  repeatDay?: string;
  nextRunDate?: string;
  endDate?: string;
  onPressPause: () => void;
  onPressResume: () => void;
  onPressStop: () => void;
  onPressEditSchedule?: () => void;
  loading?: boolean;
}

const ManageRecurringBottomSheet: React.FC<ManageRecurringBottomSheetProps> = ({
  visible,
  onClose,
  status,
  nDays = 1,
  onPressPause,
  onPressResume,
  onPressStop,
  onPressEditSchedule,
  loading = false,
}) => {
  const recurringStrings = strings.client.jobDetails.recurring;
  const isStopped = status === 'stopped';
  const isPaused = status === 'paused';

  const days = nDays && nDays > 0 ? nDays : 1;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              {/* Drag Handle */}
              <View style={styles.dragHandle} />

              <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                {/* Header */}
                <View style={styles.headerRow}>
                  <View style={styles.headerIconCircle}>
                    <RecurringLoopIcon size={22} color={colors.primary} />
                  </View>
                  <View style={styles.headerTextContainer}>
                    <AppText style={styles.headerTitle}>
                      {recurringStrings.title}
                    </AppText>
                    {isStopped && (
                      <AppText style={styles.headerSubtitle}>
                        {strings.common.recurringScheduleStopped}
                      </AppText>
                    )}
                  </View>
                </View>

                {/* Info Card */}
                <View style={styles.infoCard}>
                  {/* Repeat Every Days */}
                  <View style={styles.infoRow}>
                    <View style={styles.infoLabelGroup}>
                      <RecurringLoopIcon size={18} color={colors.primary} />
                      <AppText style={styles.infoLabel}>
                        {recurringStrings.repeatEvery || 'Repeat Every'}
                      </AppText>
                    </View>
                    <AppText style={styles.infoValue}>
                      {`${days} ${days === 1 ? 'Day' : 'Days'}`}
                    </AppText>
                  </View>
                </View>

                {/* Actions Section */}
                <AppText style={styles.actionsHeading}>
                  {recurringStrings.actions}
                </AppText>

                {/* Action 1: Pause / Resume (Disabled if stopped or loading) */}
                <TouchableOpacity
                  style={[
                    styles.actionCard,
                    isPaused ? styles.actionCardResume : styles.actionCardPause,
                    (isStopped || loading) && styles.actionCardDisabled,
                  ]}
                  onPress={() => {
                    if (isStopped || loading) return;
                    if (isPaused) {
                      onPressResume();
                    } else {
                      onPressPause();
                    }
                  }}
                  activeOpacity={isStopped || loading ? 1 : 0.7}
                  disabled={isStopped || loading}
                >
                  <View
                    style={[
                      styles.actionIconCircle,
                      isPaused ? styles.iconCircleResume : styles.iconCirclePause,
                      isStopped && styles.iconCircleDisabled,
                    ]}
                  >
                    {isPaused ? (
                      <PlayIcon size={18} color={colors.primary} />
                    ) : (
                      <PauseIcon size={18} color="#2563EB" />
                    )}
                  </View>

                  <View style={styles.actionTextContainer}>
                    <AppText
                      style={[
                        styles.actionTitle,
                        isStopped && styles.textDisabled,
                      ]}
                    >
                      {isPaused ? recurringStrings.resumeTitle : recurringStrings.pauseTitle}
                    </AppText>
                    <AppText
                      style={[
                        styles.actionSubtitle,
                        isStopped && styles.textDisabled,
                      ]}
                    >
                      {isPaused
                        ? recurringStrings.resumeSubtitle
                        : recurringStrings.pauseSubtitle}
                    </AppText>
                  </View>

                  {!isStopped && (
                    <ChevronRightIcon size={18} color="#9CA3AF" />
                  )}
                </TouchableOpacity>

                {/* Action 2: Stop Recurring Job (Disabled if already stopped or loading) */}
                <TouchableOpacity
                  style={[
                    styles.actionCard,
                    styles.actionCardStop,
                    (isStopped || loading) && styles.actionCardDisabled,
                  ]}
                  onPress={() => {
                    if (isStopped || loading) return;
                    onPressStop();
                  }}
                  activeOpacity={isStopped || loading ? 1 : 0.7}
                  disabled={isStopped || loading}
                >
                  <View
                    style={[
                      styles.actionIconCircle,
                      styles.iconCircleStop,
                      isStopped && styles.iconCircleDisabled,
                    ]}
                  >
                    <StopSquareIcon size={18} color="#EB5757" />
                  </View>

                  <View style={styles.actionTextContainer}>
                    <AppText
                      style={[
                        styles.actionTitle,
                        isStopped && styles.textDisabled,
                      ]}
                    >
                      {recurringStrings.stopTitle}
                    </AppText>
                    <AppText
                      style={[
                        styles.actionSubtitle,
                        { color: '#EB5757' },
                        isStopped && styles.textDisabled,
                      ]}
                    >
                      {recurringStrings.stopSubtitle}
                    </AppText>
                  </View>

                  {!isStopped && (
                    <ChevronRightIcon size={18} color="#9CA3AF" />
                  )}
                </TouchableOpacity>

                {/* Action 3: Edit Schedule (Only if callback provided) */}
                {Boolean(onPressEditSchedule) && (
                  <TouchableOpacity
                    style={[
                      styles.actionCard,
                      styles.actionCardEdit,
                      isStopped && styles.actionCardDisabled,
                    ]}
                    onPress={() => {
                      if (isStopped) return;
                      if (onPressEditSchedule) onPressEditSchedule();
                    }}
                    activeOpacity={isStopped ? 1 : 0.7}
                    disabled={isStopped}
                  >
                    <View
                      style={[
                        styles.actionIconCircle,
                        styles.iconCircleEdit,
                        isStopped && styles.iconCircleDisabled,
                      ]}
                    >
                      <PencilIcon size={18} color="#4B5563" />
                    </View>

                    <View style={styles.actionTextContainer}>
                      <AppText
                        style={[
                          styles.actionTitle,
                          isStopped && styles.textDisabled,
                        ]}
                      >
                        {recurringStrings.editScheduleTitle}
                      </AppText>
                      <AppText
                        style={[
                          styles.actionSubtitle,
                          isStopped && styles.textDisabled,
                        ]}
                      >
                        {recurringStrings.editScheduleSubtitle}
                      </AppText>
                    </View>

                    {!isStopped && (
                      <ChevronRightIcon size={18} color="#9CA3AF" />
                    )}
                  </TouchableOpacity>
                )}

                {/* Bottom Cancel Button */}
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={onClose}
                  activeOpacity={0.7}
                >
                  <AppText style={styles.cancelButtonText}>
                    {recurringStrings.cancel}
                  </AppText>
                </TouchableOpacity>
              </ScrollView>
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
    maxHeight: '85%',
  },
  dragHandle: {
    width: horizontalScale(44),
    height: verticalScale(4),
    backgroundColor: '#E5E7EB',
    borderRadius: verticalScale(2),
    alignSelf: 'center',
    marginBottom: verticalScale(16),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  headerIconCircle: {
    width: horizontalScale(44),
    height: horizontalScale(44),
    borderRadius: horizontalScale(22),
    backgroundColor: '#ECEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(14),
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.black,
  },
  headerSubtitle: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: '#6B7280',
    marginTop: verticalScale(2),
  },
  infoCard: {
    backgroundColor: '#F8F7FF',
    borderWidth: 1,
    borderColor: '#ECEAFE',
    borderRadius: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(20),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(4),
  },
  infoLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: '#6B7280',
    marginLeft: horizontalScale(10),
  },
  infoValue: {
    fontSize: fontSize(14),
    fontFamily: fonts.semiBold,
    color: colors.black,
  },
  divider: {
    height: 1,
    backgroundColor: '#ECEAFE',
    marginVertical: verticalScale(8),
  },
  actionsHeading: {
    fontSize: fontSize(15),
    fontFamily: fonts.bold,
    color: colors.black,
    marginBottom: verticalScale(12),
  },
  actionCard: {
    borderRadius: horizontalScale(14),
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  actionCardPause: {
    backgroundColor: '#F0F6FE',
  },
  actionCardResume: {
    backgroundColor: '#F4F2FF',
  },
  actionCardStop: {
    backgroundColor: '#FDF2F2',
  },
  actionCardEdit: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  actionCardDisabled: {
    opacity: 0.45,
  },
  actionIconCircle: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    borderRadius: horizontalScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(12),
  },
  iconCirclePause: {
    backgroundColor: '#E2EEFE',
  },
  iconCircleResume: {
    backgroundColor: '#ECEAFE',
  },
  iconCircleStop: {
    backgroundColor: '#FDECEC',
  },
  iconCircleEdit: {
    backgroundColor: '#F3F4F6',
  },
  iconCircleDisabled: {
    backgroundColor: '#E5E7EB',
  },
  actionTextContainer: {
    flex: 1,
  },
  actionTitle: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: colors.black,
  },
  actionSubtitle: {
    fontSize: fontSize(12),
    fontFamily: fonts.regular,
    color: '#6B7280',
    marginTop: verticalScale(2),
  },
  textDisabled: {
    color: '#9CA3AF',
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(14),
    marginTop: verticalScale(4),
  },
  cancelButtonText: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
});

export default ManageRecurringBottomSheet;
