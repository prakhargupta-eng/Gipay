import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Modal,
  Image,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { ChevronLeft } from './CustomIcons';
import { CalendarJob, DayJobDots } from '../types';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

LocaleConfig.locales.en = {
  monthNames: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  monthNamesShort: [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ],
  dayNames: [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
  ],
  dayNamesShort: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
  today: 'Today',
};
LocaleConfig.defaultLocale = 'en';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEK_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

interface CalendarViewProps {
  selectedDate: string | null;
  onSelectDate: (dateString: string | null) => void;
  jobs: CalendarJob[];
  currentYear: number;
  currentMonthIndex: number;
  onMonthChange: (year: number, monthIndex: number) => void;
  onGoToToday?: () => void;
  isToday?: boolean;
}

const { width } = Dimensions.get('window');
const DAY_WIDTH = width / 7;

export const CalendarView: React.FC<CalendarViewProps> = ({
  selectedDate,
  onSelectDate,
  jobs,
  currentYear,
  currentMonthIndex,
  onMonthChange,
  onGoToToday,
  isToday,
}) => {
  const [pickerModalVisible, setPickerModalVisible] = useState(false);
  const [pickerYear, setPickerYear] = useState(currentYear);

  const calendarCurrentKey = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-01`;

  const handleSelectMonth = useCallback((monthIdx: number) => {
    onMonthChange(pickerYear, monthIdx);
    setPickerModalVisible(false);
  }, [onMonthChange, pickerYear]);

  // Precomputed day dots lookup for active month
  const dayDotsMap = useMemo(() => {
    const map = new Map<string, DayJobDots>();
    const monthStartStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-01`;
    const lastDayOfMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
    const monthEndStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(lastDayOfMonth).padStart(2, '0')}`;

    const activeMonthJobs = jobs.filter(
      (j) => j.startDate <= monthEndStr && j.endDate >= monthStartStr
    );

    for (let day = 1; day <= lastDayOfMonth; day++) {
      const dateStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayJobs = activeMonthJobs.filter(
        (j) => dateStr >= j.startDate && dateStr <= j.endDate
      );

      if (dayJobs.length === 0) continue;

      const hasActive = dayJobs.some((j) => j.status === 'Active' || j.status === 'Today');
      const hasUpcoming = dayJobs.some((j) => j.status === 'Upcoming');
      const hasCancelled = dayJobs.some((j) => j.status === 'Cancelled');

      map.set(dateStr, { hasActive, hasUpcoming, hasCancelled });
    }

    return map;
  }, [jobs, currentYear, currentMonthIndex]);

  const handleDayPress = useCallback((date: any) => {
    if (!date) return;
    if (date.month !== currentMonthIndex + 1 || date.year !== currentYear) {
      return;
    }

    const dateStr = `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
    onSelectDate(dateStr);
  }, [currentMonthIndex, currentYear, onSelectDate]);

  // Custom Day Cell Rendering matching screenshot
  const renderDayCell = ({ date, state }: any) => {
    if (!date) return <View style={styles.dayContainer} />;

    const dayNumber = date.day;
    const isCurrentMonth =
      state !== 'disabled' &&
      date.month === currentMonthIndex + 1 &&
      date.year === currentYear;

    // Days from adjacent months: muted text without dots
    if (!isCurrentMonth) {
      return (
        <View style={styles.dayContainer}>
          <AppText style={[styles.dayText, styles.disabledDayText]}>
            {dayNumber}
          </AppText>
        </View>
      );
    }

    const dateStr = `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
    const dots = dayDotsMap.get(dateStr);
    const isSelected = selectedDate === dateStr;

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => handleDayPress(date)}
        style={styles.dayContainer}
      >
        <View style={[styles.dayCellInner, isSelected && styles.selectedDayCell]}>
          <AppText
            style={[
              styles.dayText,
              isSelected ? styles.selectedDayText : styles.normalDayText,
            ]}
          >
            {dayNumber}
          </AppText>

          {/* Dots below date: Active (#1B00A6), Upcoming (#00B8DB), Cancelled (#F61D16) */}
          <View style={styles.dotsRow}>
            {dots?.hasActive && (
              <View
                style={[
                  styles.dot,
                  { backgroundColor: colors.calendarActiveDot  },
                ]}
              />
            )}
            {dots?.hasUpcoming && (
              <View
                style={[
                  styles.dot,
                  { backgroundColor: colors.calendarUpcomingDot  },
                ]}
              />
            )}
            {dots?.hasCancelled && (
              <View
                style={[
                  styles.dot,
                  { backgroundColor: colors.calendarCancelledDot},
                ]}
              />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.wrapper}>
      {/* Month & Year Dropdown Header */}
      <View style={styles.headerContainer}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            setPickerYear(currentYear);
            setPickerModalVisible(true);
          }}
          style={styles.monthSelector}
        >
          <AppText style={styles.monthTitle}>
            {MONTH_NAMES[currentMonthIndex]}, {currentYear}
          </AppText>
          <Image
            source={require('@assets/images/common/dropdown.png')}
            style={styles.dropdownIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {onGoToToday && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onGoToToday}
            style={[
              styles.todayButton,
              isToday && styles.todayButtonActive,
            ]}
          >
            <AppText
              style={[
                styles.todayButtonText,
                isToday && styles.todayButtonTextActive,
              ]}
            >
              {strings.auth.contractor.calendar.today}
            </AppText>
          </TouchableOpacity>
        )}
      </View>

      {/* Weekdays Row: Explicit width per column to guarantee no truncation/ellipsis (...) */}
      <View style={styles.weekDaysRow}>
        {WEEK_DAYS.map((day) => (
          <View key={day} style={styles.weekDayCol}>
            <AppText style={styles.weekDayText}>{day}</AppText>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <Calendar
        key={calendarCurrentKey}
        current={calendarCurrentKey}
        hideArrows={true}
        hideDayNames={true}
        renderHeader={() => null}
        dayComponent={renderDayCell}
        enableSwipeMonths={true}
        onMonthChange={(m: any) => {
          onMonthChange(m.year, m.month - 1);
        }}
        theme={{
          backgroundColor: '#FFFFFF',
          calendarBackground: '#FFFFFF',
          textSectionTitleColor: '#8E8E93',
          dayTextColor: '#1C1C1E',
          textDisabledColor: '#9CA3AF',
          monthTextColor: '#1C1C1E',
          'stylesheet.calendar.header': {
            header: {
              height: 0,
              opacity: 0,
            },
            week: {
              height: 0,
              opacity: 0,
            },
          },
          'stylesheet.calendar.main': {
            container: {
              paddingLeft: 0,
              paddingRight: 0,
              backgroundColor: '#FFFFFF',
            },
            monthView: {
              backgroundColor: '#FFFFFF',
            },
            week: {
              flexDirection: 'row',
              justifyContent: 'flex-start',
              marginVertical: verticalScale(3),
              paddingHorizontal: 0,
            },
          },
        } as any}
        style={styles.calendar}
      />

      {/* Month & Year Selection Modal */}
      <Modal
        visible={pickerModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setPickerModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setPickerModalVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
            {/* Year Selector Row */}
            <View style={styles.modalYearHeader}>
              <TouchableOpacity
                onPress={() => setPickerYear((prev) => prev - 1)}
                style={styles.modalYearArrow}
              >
                <ChevronLeft size={16} color="#1C1C1E" />
              </TouchableOpacity>
              <AppText style={styles.modalYearTitle}>{pickerYear}</AppText>
              <TouchableOpacity
                onPress={() => setPickerYear((prev) => prev + 1)}
                style={[styles.modalYearArrow, { transform: [{ rotate: '180deg' }] }]}
              >
                <ChevronLeft size={16} color="#1C1C1E" />
              </TouchableOpacity>
            </View>

            {/* 12 Months Grid */}
            <View style={styles.monthsGrid}>
              {MONTH_NAMES.map((name, idx) => {
                const isSelected =
                  currentMonthIndex === idx && currentYear === pickerYear;
                return (
                  <TouchableOpacity
                    key={name}
                    onPress={() => handleSelectMonth(idx)}
                    style={[
                      styles.monthGridItem,
                      isSelected && styles.monthGridItemSelected,
                    ]}
                  >
                    <AppText
                      style={[
                        styles.monthGridItemText,
                        isSelected && styles.monthGridItemTextSelected,
                      ]}
                    >
                      {name.slice(0, 3)}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Cancel Button */}
            <TouchableOpacity
              onPress={() => setPickerModalVisible(false)}
              style={styles.modalCloseButton}
            >
              <AppText style={styles.modalCloseText}>{strings.common.cancel}</AppText>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Bottom subtle divider line */}
      <View style={styles.divider} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#FFFFFF',
    paddingTop: verticalScale(14),
  },
  headerContainer: {
    paddingHorizontal: horizontalScale(20),
    marginBottom: verticalScale(18),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(4),
  },
  monthTitle: {
    fontSize: fontSize(22),
    fontFamily: fonts.bold,
    color: '#1C1C1E',
    letterSpacing: -0.3,
  },
  dropdownIcon: {
    width: horizontalScale(14),
    height: horizontalScale(14),
    marginLeft: horizontalScale(8),
    tintColor: '#6B7280',
  },
  todayButton: {
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(6),
    borderRadius: horizontalScale(16),
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayButtonActive: {
    backgroundColor: colors.lightPurple || '#F0EDFF',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  todayButtonText: {
    fontSize: fontSize(13),
    fontFamily: fonts.semiBold,
    color: '#4B5563',
  },
  todayButtonTextActive: {
    color: colors.primary,
  },
  weekDaysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 0,
    marginBottom: verticalScale(10),
  },
  weekDayCol: {
    width: DAY_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDayText: {
    fontSize: fontSize(12),
    fontFamily: fonts.semiBold,
    color: '#8E8E93',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  calendar: {
    paddingLeft: 0,
    paddingRight: 0,
    backgroundColor: '#FFFFFF',
  },
  dayContainer: {
    width: DAY_WIDTH,
    height: verticalScale(44),
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCellInner: {
    width: horizontalScale(34),
    height: verticalScale(40),
    borderRadius: horizontalScale(10),
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(2),
  },
  selectedDayCell: {
    backgroundColor: colors.lightPurple || '#F0EDFF',
  },
  dayText: {
    fontSize: fontSize(15),
    textAlign: 'center',
  },
  normalDayText: {
    fontFamily: fonts.medium,
    color: '#1C1C1E',
  },
  selectedDayText: {
    fontFamily: fonts.bold,
    color: '#1C1C1E',
  },
  disabledDayText: {
    fontFamily: fonts.regular,
    color: '#ABB5C5',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(6),
    marginTop: verticalScale(2),
    gap: horizontalScale(2.5),
  },
  dot: {
    width: horizontalScale(4.5),
    height: horizontalScale(4.5),
    borderRadius: horizontalScale(2.25),
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginTop: verticalScale(16),
    width: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: horizontalScale(24),
    padding: horizontalScale(22),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  modalYearHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(18),
    paddingHorizontal: horizontalScale(8),
  },
  modalYearTitle: {
    fontSize: fontSize(20),
    fontFamily: fonts.bold,
    color: '#1C1C1E',
  },
  modalYearArrow: {
    width: horizontalScale(36),
    height: horizontalScale(36),
    borderRadius: horizontalScale(18),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  monthGridItem: {
    width: '31%',
    paddingVertical: verticalScale(14),
    borderRadius: horizontalScale(12),
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  monthGridItemSelected: {
    backgroundColor: colors.primary,
  },
  monthGridItemText: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: '#374151',
  },
  monthGridItemTextSelected: {
    color: '#FFFFFF',
  },
  modalCloseButton: {
    marginTop: verticalScale(10),
    paddingVertical: verticalScale(12),
    alignItems: 'center',
    borderRadius: horizontalScale(12),
    backgroundColor: '#F3F4F6',
  },
  modalCloseText: {
    fontSize: fontSize(15),
    fontFamily: fonts.semiBold,
    color: '#4B5563',
  },
});
