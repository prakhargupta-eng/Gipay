import React from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  RefreshControl,
} from 'react-native';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import colors from '@styles/colors';
import { CalendarView } from './components/CalendarView';
import { JobCard } from './components/JobCard';
import CalendarCardSkeleton from './components/CalendarCardSkeleton';
import SkeletonFrame from '@components/SkeletonFrame';
import { horizontalScale, verticalScale } from '@styles/mixins';
import { useCalendarViewModel } from './useCalendarViewModel';
import { styles } from './styles';

export const CalendarScreen = () => {
  const {
    navigation,
    currentYear,
    currentMonthIndex,
    selectedDate,
    setSelectedDate,
    jobs,
    loading,
    refreshing,
    monthJobs,
    displayedJobs,
    onRefresh,
    handleMonthChange,
    handleCardPress,
    handleGoToToday,
    isTodaySelected,
  } = useCalendarViewModel();

  const calendarStrings = strings.auth.contractor.calendar;

  const renderJobContent = () => {
    if (loading) {
      return (
        <View>
          <CalendarCardSkeleton />
          <CalendarCardSkeleton />
          <CalendarCardSkeleton />
        </View>
      );
    }

    if (displayedJobs.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Image
              source={require('@assets/images/common/calanderGray.png')}
              style={styles.emptyCalendarIcon}
              resizeMode="contain"
            />
          </View>
          <AppText style={styles.emptyTitle}>{calendarStrings.noJobsFound}</AppText>
          <AppText style={styles.emptySubtitle}>
            {selectedDate
              ? calendarStrings.noJobsForSelectedDate
              : calendarStrings.noJobsForMonth}
          </AppText>
        </View>
      );
    }

    return displayedJobs.map((job) => (
      <JobCard
        key={job.id}
        job={job}
        isSelected={
          Boolean(selectedDate && selectedDate >= job.startDate && selectedDate <= job.endDate)
        }
        onPress={() => handleCardPress(job)}
      />
    ));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* TopHeader Component with Safe Area Handling */}
      <TopHeader
        title={calendarStrings.screenTitle}
        onBack={() => navigation.goBack()}
        backgroundColor="#FFFFFF"
      />

      {/* Scrollable Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={true}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Calendar Section */}
        <CalendarView
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          jobs={jobs}
          currentYear={currentYear}
          currentMonthIndex={currentMonthIndex}
          onMonthChange={handleMonthChange}
          onGoToToday={handleGoToToday}
          isToday={isTodaySelected}
        />

        {/* Jobs Section */}
        <View style={styles.jobsSection}>
          <View style={styles.jobsSectionHeader}>
            {loading ? (
              <SkeletonFrame
                width={horizontalScale(120)}
                height={verticalScale(24)}
                borderRadius={horizontalScale(6)}
              />
            ) : (
              <AppText style={styles.jobsTitle}>
                {calendarStrings.jobsTitleWithCount(displayedJobs.length)}
              </AppText>
            )}
          </View>

          {/* Job List, Skeletons or Empty State */}
          {renderJobContent()}
        </View>
      </ScrollView>
    </View>
  );
};

export default CalendarScreen;
