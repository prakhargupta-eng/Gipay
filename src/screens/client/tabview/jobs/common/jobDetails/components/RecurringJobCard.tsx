import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import strings from '@constants/strings';
import { RecurringLoopIcon, ChevronRightIcon } from './RecurringIcons';

interface RecurringJobCardProps {
  nDays?: number;
  status?: 'active' | 'paused' | 'stopped' | string;
  onPressManage: () => void;
  disabled?: boolean;
}

const RecurringJobCard: React.FC<RecurringJobCardProps> = ({
  nDays = 1,
  status = 'active',
  onPressManage,
  disabled = false,
}) => {
  const recurringStrings = strings.client.jobDetails.recurring;

  const days = nDays && nDays > 0 ? nDays : 1;
  const daysText = `${days} ${days === 1 ? 'Day' : 'Days'}`;

  const normalizedStatus = React.useMemo(() => {
    const s = String(status || 'active').toLowerCase().trim();
    if (s.includes('stop')) return 'stopped';
    if (s.includes('pause')) return 'paused';
    if (s.includes('active')) return 'active';
    return s || 'active';
  }, [status]);

  const statusConfig = React.useMemo(() => {
    switch (normalizedStatus) {
      case 'paused':
        return {
          label: 'Paused',
          badgeStyle: styles.badgePaused,
          textStyle: styles.badgeTextPaused,
          dotStyle: styles.dotPaused,
        };
      case 'stopped':
        return {
          label: 'Stopped',
          badgeStyle: styles.badgeStopped,
          textStyle: styles.badgeTextStopped,
          dotStyle: styles.dotStopped,
        };
      case 'active':
      default: {
        const formatted =
          normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1);
        return {
          label: formatted || 'Active',
          badgeStyle: styles.badgeActive,
          textStyle: styles.badgeTextActive,
          dotStyle: styles.dotActive,
        };
      }
    }
  }, [normalizedStatus]);

  const getSubtitle = () => {
    return `Repeat Every: ${daysText}`;
  };

  return (
    <View style={styles.cardContainer}>
      <View style={styles.leftRow}>
        <View style={styles.iconCircle}>
          <RecurringLoopIcon size={20} color={colors.primary} />
        </View>
        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <AppText style={styles.titleText}>{recurringStrings.title}</AppText>
            <View style={[styles.statusBadge, statusConfig.badgeStyle]}>
              <View style={[styles.statusDot, statusConfig.dotStyle]} />
              <AppText style={[styles.statusBadgeText, statusConfig.textStyle]}>
                {statusConfig.label}
              </AppText>
            </View>
          </View>
          <AppText style={styles.subtitleText}>{getSubtitle()}</AppText>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.manageButton, disabled && styles.manageButtonDisabled]}
        onPress={onPressManage}
        activeOpacity={disabled ? 1 : 0.7}
        disabled={disabled}
      >
        <AppText style={[styles.manageText, disabled && styles.manageTextDisabled]}>
          {recurringStrings.manage}
        </AppText>
        <ChevronRightIcon size={14} color={disabled ? '#9CA3AF' : colors.primary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#F8F7FF',
    borderWidth: 1,
    borderColor: '#ECEAFE',
    borderRadius: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: horizontalScale(8),
  },
  iconCircle: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    borderRadius: horizontalScale(20),
    backgroundColor: '#ECEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(12),
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: horizontalScale(6),
  },
  titleText: {
    fontSize: fontSize(15),
    fontFamily: fonts.bold,
    color: colors.black,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(2),
    borderRadius: horizontalScale(12),
  },
  statusDot: {
    width: horizontalScale(6),
    height: horizontalScale(6),
    borderRadius: horizontalScale(3),
    marginRight: horizontalScale(4),
  },
  statusBadgeText: {
    fontSize: fontSize(11),
    fontFamily: fonts.medium,
  },
  badgeActive: {
    backgroundColor: '#E6F7ED',
  },
  dotActive: {
    backgroundColor: '#00C254',
  },
  badgeTextActive: {
    color: '#00C254',
  },
  badgePaused: {
    backgroundColor: '#FEF3C7',
  },
  dotPaused: {
    backgroundColor: '#D97706',
  },
  badgeTextPaused: {
    color: '#D97706',
  },
  badgeStopped: {
    backgroundColor: '#FEE2E2',
  },
  dotStopped: {
    backgroundColor: '#DC2626',
  },
  badgeTextStopped: {
    color: '#DC2626',
  },
  subtitleText: {
    fontSize: fontSize(12),
    fontFamily: fonts.regular,
    color: '#6B7280',
    marginTop: verticalScale(2),
  },
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    paddingVertical: verticalScale(6),
    paddingLeft: horizontalScale(8),
  },
  manageButtonDisabled: {
    opacity: 0.5,
  },
  manageText: {
    fontSize: fontSize(14),
    fontFamily: fonts.semiBold,
    color: colors.primary,
    marginRight: horizontalScale(2),
  },
  manageTextDisabled: {
    color: '#9CA3AF',
  },
});

export default RecurringJobCard;
