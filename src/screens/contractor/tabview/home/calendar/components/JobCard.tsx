import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { CalendarJob } from '../types';
import AppText from '@components/AppText';
import fonts from '@assets/Fonts';
import colors from '@styles/colors';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import { formatLocalDateString, formatTime } from '@utils/dateUtils';

interface JobCardProps {
  job: CalendarJob;
  isSelected?: boolean;
  onPress?: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, isSelected, onPress }) => {
  const getBadgeStyle = () => {
    const s = (job.status || '').toLowerCase();
    switch (s) {
      case 'today':
      case 'active':
        return {
          container: styles.activeBadge,
          text: styles.activeBadgeText,
        };
      case 'upcoming':
        return {
          container: styles.upcomingBadge,
          text: styles.upcomingBadgeText,
        };
      case 'cancelled':
        return {
          container: styles.cancelledBadge,
          text: styles.cancelledBadgeText,
        };
      case 'completed':
      default:
        return {
          container: styles.completedBadge,
          text: styles.completedBadgeText,
        };
    }
  };

  const badgeStyle = getBadgeStyle();

  // Format date from start & end keys using formatLocalDateString: show start date and end date
  const displayDate = useMemo(() => {
    if (job.start && job.end) {
      const formattedStart = formatLocalDateString(job.start);
      const formattedEnd = formatLocalDateString(job.end);
      return `${formattedStart} - ${formattedEnd}`;
    }
    if (job.startDate && job.endDate) {
      const formattedStart = formatLocalDateString(job.startDate);
      const formattedEnd = formatLocalDateString(job.endDate);
      return `${formattedStart} - ${formattedEnd}`;
    }
    if (job.start) {
      return formatLocalDateString(job.start);
    }
    if (job.dateRangeDisplay) {
      return job.dateRangeDisplay;
    }
    return 'N/A';
  }, [job.start, job.end, job.dateRangeDisplay, job.startDate, job.endDate]);

  // Format time from start & end keys using formatTime: show start time and end time
  const displayTime = useMemo(() => {
    if (job.startTime && job.endTime) {
      return `${job.startTime} - ${job.endTime}`;
    }
    if (job.start && job.end) {
      const startTime = formatTime(job.start);
      const endTime = formatTime(job.end);
      return `${startTime} - ${endTime}`;
    }
    if (job.shiftTime) {
      return job.shiftTime;
    }
    if (job.timeRangeDisplay) {
      return job.timeRangeDisplay;
    }
    if (job.start) {
      return formatTime(job.start);
    }
    return 'N/A';
  }, [job.startTime, job.endTime, job.start, job.end, job.shiftTime, job.timeRangeDisplay]);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.card, isSelected && styles.cardSelected]}
    >
      {/* Header Row: Title & Status Badge */}
      <View style={styles.headerRow}>
        <AppText style={styles.title} numberOfLines={1}>
          {job.title}
        </AppText>
        <View style={[styles.badge, badgeStyle.container]}>
          <AppText style={[styles.badgeText, badgeStyle.text]}>
            {job.status}
          </AppText>
        </View>
      </View>

      {/* Company Name */}
      <AppText style={styles.company} numberOfLines={2}>
        {job.company}
      </AppText>

      {/* Date Range Row */}
      <View style={styles.metaRow}>
        <Image
          source={require('@assets/images/common/calanderGray.png')}
          style={styles.metaIcon}
          resizeMode="contain"
        />
        <AppText style={styles.metaText}>{displayDate}</AppText>
      </View>

      {/* Time Range Row */}
      <View style={[styles.metaRow, { marginTop: verticalScale(6) }]}>
        <Image
          source={require('@assets/images/common/clockGray.png')}
          style={styles.metaIcon}
          resizeMode="contain"
        />
        <AppText style={styles.metaText}>{displayTime}</AppText>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: horizontalScale(18),
    borderWidth: 1,
    borderColor: '#ECECED',
    paddingHorizontal: horizontalScale(18),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(16),
    marginBottom: verticalScale(14),
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardSelected: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: fontSize(16),
    fontFamily: fonts.bold,
    color: '#1C1C1E',
    letterSpacing: -0.2,
    flex: 1,
    marginRight: horizontalScale(10),
  },
  badge: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: horizontalScale(8),
  },
  badgeText: {
    fontSize: fontSize(12),
    fontFamily: fonts.semiBold,
  },
  activeBadge: {
    backgroundColor: '#EAFAF0',
  },
  activeBadgeText: {
    color: '#16A34A',
  },
  upcomingBadge: {
    backgroundColor: '#E0F4FE',
  },
  upcomingBadgeText: {
    color: '#00B8DB',
  },
  cancelledBadge: {
    backgroundColor: '#FEE2E2',
  },
  cancelledBadgeText: {
    color: '#F61D16',
  },
  completedBadge: {
    backgroundColor: '#E5F5EC',
  },
  completedBadgeText: {
    color: '#00A352',
  },
  company: {
    fontSize: fontSize(14),
    fontFamily: fonts.medium,
    color: '#8E8E93',
    marginTop: verticalScale(4),
    marginBottom: verticalScale(12),
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    width: horizontalScale(15),
    height: horizontalScale(15),
    tintColor: '#8E8E93',
  },
  metaText: {
    fontSize: fontSize(13),
    fontFamily: fonts.medium,
    color: '#8E8E93',
    marginLeft: horizontalScale(8),
  },
});
