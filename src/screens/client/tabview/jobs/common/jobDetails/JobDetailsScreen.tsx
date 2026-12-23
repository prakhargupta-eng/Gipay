import { formatCurrency } from '@utils/currencyUtils';
import React from 'react';
import {
  View,
  ScrollView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import colors from '@styles/colors';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';

import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import RaiseDisputeModal from '../RaiseDispute/RaiseDisputeModal';
import EmptyState from '@components/EmptyState';
import JobService from '@config/jobService';
import strings from '@constants/strings';
import { JobStatus } from '@constants/enums';
import { useSystemStore } from '@store/useSystemStore';
import styles from './styles';
import { devDebugger } from '@utils/devDebugger';
import { Toast } from '@utils/ToastManager';
import { getLocalDateTime, getDayName } from '@utils/dateUtils';

import {
  JobDetailsSkeleton,
  JobSummaryHeader,
  JobDescriptionSection,
  JobCertificationsSection,
  JobContractorCountSection,
  JobAppliedContractorsSection,
  JobDetailsFooter,
  RecurringJobCard,
  ManageRecurringBottomSheet,
  PauseRecurringModal,
  ResumeRecurringModal,
  RecurringJobPausedModal,
  StopRecurringModal,
} from './components';

const normalizeRecurringStatus = (raw?: any): 'active' | 'paused' | 'stopped' => {
  if (!raw) return 'active';
  const lower = String(raw).toLowerCase();
  if (lower.includes('stop')) return 'stopped';
  if (lower.includes('pause')) return 'paused';
  return 'active';
};

const JobDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { job, jobStatus: initialStatus } = route.params || {};
  const [isDisputeVisible, setIsDisputeVisible] = React.useState(false);
  const [jobDetails, setJobDetails] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasError, setHasError] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);

  // Recurring job states
  const [recurringStatus, setRecurringStatus] = React.useState<'active' | 'paused' | 'stopped'>('active');
  const [isManageRecurringVisible, setIsManageRecurringVisible] = React.useState(false);
  const [isPauseConfirmVisible, setIsPauseConfirmVisible] = React.useState(false);
  const [isResumeConfirmVisible, setIsResumeConfirmVisible] = React.useState(false);
  const [isPausedModalVisible, setIsPausedModalVisible] = React.useState(false);
  const [isStopModalVisible, setIsStopModalVisible] = React.useState(false);
  const [isRecurringLoading, setIsRecurringLoading] = React.useState(false);

  const isFirstMount = React.useRef(true);

  useFocusEffect(
    React.useCallback(() => {
      fetchJobDetails(isFirstMount.current);
      isFirstMount.current = false;
    }, [])
  );

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await fetchJobDetails(false);
    setRefreshing(false);
  }, [job]);

  const fetchJobDetails = async (showLoadingIndicator = true) => {
    try {
      if (showLoadingIndicator) {
        setIsLoading(true);
      }
      setHasError(false);
      const jobId = job?._id || job?.id;
      if (!jobId) {
        setHasError(true);
        return;
      }
      const response = await JobService.getJobDetails(jobId);
      if (response.success && response.data) {
        const detailsData = response.data?.results ?? response.data?.data ?? response.data;
        setJobDetails(detailsData);
      } else {
        setHasError(true);
      }
      devDebugger.log('jobDetails', response.data);
    } catch (error) {
      devDebugger.error('Error fetching job details:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRaiseDispute = (data: any) => {
    devDebugger.log('Dispute Submitted:', data);
  };

  const handleRatingSubmit = (data: any) => {
    devDebugger.log('Rating Submitted:', data);
  };

  const data = jobDetails?.results ?? jobDetails?.data ?? jobDetails;

  const displayData = data
    ? {
        id: data.id || data._id || '',
        jobId: data.jobId || '',
        title: data.title || strings.common.na,
        status: data.status
          ? data.status.charAt(0).toUpperCase() + data.status.slice(1).toLowerCase()
          : initialStatus || JobStatus.UPCOMING,
        company: data.organizationName || strings.common.na,
        rating: data.rating || '0.0',
        rate: data.hourlyRate != null ? `${formatCurrency(data.hourlyRate)}/h` : strings.common.na,
        location: data.location || strings.common.na,
        startDate: data.startDate || strings.common.na,
        endDate: data.endDate || strings.common.na,
        endTime: data.endTime || strings.common.na,
        hours: data.totalJobHours || 0,
        description: data.description || strings.client.jobDetails.noDescriptionProvided,
        certifications:
          data.requiredCertifications?.map(
            (c: any) => `• ${c.certificationName || c.name || strings.common.unknown}`
          ) || [],
        requiredContractors: data.contractorsRequired || 0,
        appliedContractorsCount: data.appliedContractorsCount || 0,
        assignedContractorsCount: data.assignedContractorsCount || 0,
        contractorList: data.contractorList || [],
        postOrderDocuments: data.postOrderDocuments || [],
        isAbleToDispute: data.isAbleToDispute,
        isCancelledJob: data.isCancelledJob || false,
        isRecurring: Boolean(data?.isRecurring),
        recurringScheduleId: data?.recurringScheduleId || job?.recurringScheduleId || '',
        nDays: Number(data?.nDays || data?.recurrence?.nDays || data?.interval || 1),
        frequency: (
          data.frequency ||
          data.recurringType ||
          job?.frequency ||
          job?.recurringType ||
          'weekly'
        ).toLowerCase(),
        maxOccurrences:
          data.maxOccurrences ||
          data.recurringFrequency ||
          job?.maxOccurrences ||
          job?.recurringFrequency ||
          1,
        recurringStatus: normalizeRecurringStatus(
          data.recurringStatus ||
          data.recurringScheduleStatus ||
          data?.recurringSchedule?.status ||
          (data?.isRecurringPaused ? 'paused' : undefined) ||
          (data?.isRecurringStopped ? 'stopped' : undefined) ||
          job?.recurringStatus
        ),
      }
    : null;

  React.useEffect(() => {
    if (displayData?.recurringStatus) {
      setRecurringStatus(displayData.recurringStatus);
    }
  }, [displayData?.recurringStatus]);

  const getNextRunFormatted = (dateStr?: string) => {
    if (!dateStr) return strings.common.na;
    const { date } = getLocalDateTime(dateStr);
    return date !== 'N/A' ? date : strings.common.na;
  };

  const getEndDateFormatted = (dateStr?: string) => {
    if (!dateStr) return strings.client.jobDetails.recurring.noEndDate;
    const { date } = getLocalDateTime(dateStr);
    return date !== 'N/A' ? date : strings.client.jobDetails.recurring.noEndDate;
  };

  const effectiveStatus = initialStatus || (displayData ? displayData.status : null);

  const isCompletedJob = React.useMemo(() => {
    const s = String(
      effectiveStatus ||
      initialStatus ||
      route.params?.tab ||
      job?.status ||
      displayData?.status ||
      ''
    ).toLowerCase();
    return s === 'completed';
  }, [effectiveStatus, initialStatus, route.params?.tab, job?.status, displayData?.status]);

  const handlePressManageRecurring = () => {
    if (isCompletedJob) return;
    setIsManageRecurringVisible(true);
  };

  const getRecurringId = () => {
    return displayData?.recurringScheduleId || displayData?.id || job?._id || job?.id || '';
  };

  const handlePressPauseRecurring = () => {
    setIsManageRecurringVisible(false);
    setIsPauseConfirmVisible(true);
  };

  const handleConfirmPauseRecurring = async () => {
    const recurringId = getRecurringId();
    if (!recurringId) return;

    try {
      setIsRecurringLoading(true);
      const res = await JobService.pauseRecurringJob(recurringId);
      if (res.success) {
        setRecurringStatus('paused');
        setIsPauseConfirmVisible(false);
        Toast.show({
          type: 'success',
          text2: res.message || strings.client.jobDetails.recurring.jobPausedSuccess,
        });
        fetchJobDetails(false);
      } else {
        Toast.show({
          type: 'error',
          text2: res.message || strings.common.somethingWentWrong,
        });
      }
    } catch (error: any) {
      devDebugger.error('Failed to pause recurring job:', error);
      Toast.show({
        type: 'error',
        text2: error?.response?.data?.message || error?.message || strings.common.somethingWentWrong,
      });
    } finally {
      setIsRecurringLoading(false);
    }
  };

  const handlePressResumeRecurring = () => {
    setIsManageRecurringVisible(false);
    setIsPausedModalVisible(false);
    setIsResumeConfirmVisible(true);
  };

  const handleConfirmResumeRecurring = async () => {
    const recurringId = getRecurringId();
    if (!recurringId) return;

    try {
      setIsRecurringLoading(true);
      const res = await JobService.resumeRecurringJob(recurringId);
      if (res.success) {
        setRecurringStatus('active');
        setIsResumeConfirmVisible(false);
        Toast.show({
          type: 'success',
          text2: res.message || strings.client.jobDetails.recurring.jobResumedSuccess,
        });
        fetchJobDetails(false);
      } else {
        Toast.show({
          type: 'error',
          text2: res.message || strings.common.somethingWentWrong,
        });
      }
    } catch (error: any) {
      devDebugger.error('Failed to resume recurring job:', error);
      Toast.show({
        type: 'error',
        text2: error?.response?.data?.message || error?.message || strings.common.somethingWentWrong,
      });
    } finally {
      setIsRecurringLoading(false);
    }
  };

  const handlePressStopRecurring = () => {
    setIsManageRecurringVisible(false);
    setIsStopModalVisible(true);
  };

  const handleConfirmStopRecurring = async () => {
    const recurringId = getRecurringId();
    if (!recurringId) return;

    try {
      setIsRecurringLoading(true);
      const res = await JobService.stopRecurringJob(recurringId);
      if (res.success) {
        setRecurringStatus('stopped');
        setIsStopModalVisible(false);
        Toast.show({
          type: 'success',
          text2: res.message || strings.client.jobDetails.recurring.jobStoppedSuccess,
        });
        fetchJobDetails(false);
      } else {
        Toast.show({
          type: 'error',
          text2: res.message || strings.common.somethingWentWrong,
        });
      }
    } catch (error: any) {
      devDebugger.error('Failed to stop recurring job:', error);
      Toast.show({
        type: 'error',
        text2: error?.response?.data?.message || error?.message || strings.common.somethingWentWrong,
      });
    } finally {
      setIsRecurringLoading(false);
    }
  };

  const handleEditSchedule = () => {
    setIsManageRecurringVisible(false);
    navigation.navigate('CreateJob', {
      isEdit: true,
      jobData: displayData,
    });
  };

  const disputeWindowHours = useSystemStore(state => state.settings?.disputeWindowHours) ?? 24;

  const canRaiseDispute = React.useMemo(() => {
    if (data?.isAbleToDispute) return true;
    if (!data?.isAbleToDispute) return false;
    return false;
  }, [data, disputeWindowHours]);

  const unratedContractors = React.useMemo(() => {
    const list = data?.contractorList || [];
    const ratings = data?.jobRatings || [];
    const clientId = data?.clientId;

    // Filter contractors who haven't been rated by this client yet
    return list.filter((contractor: any) => {
      const hasRating = ratings.find(
        (r: any) => r.ratedTo === contractor.contractorId && r.ratedBy === clientId
      );
      return !hasRating;
    });
  }, [data]);

  const allContractorsRated = unratedContractors.length === 0 && (data?.contractorList?.length > 0);

  const canManualClockIn = React.useMemo(() => {
    if (!data || !data.contractorList || data.contractorList.length === 0) return false;

    if (data.isManualclockInAvailable) return true;

    // Check time window: Job Start Time - 2 hours TO Job End Time + 2 hours
    if (data.startDate && data.startTime && data.endDate && data.endTime) {
      const parseTime = (dateStr: string, timeStr: string) => {
        const dt = new Date(dateStr);
        const timeParts = timeStr.match(/(\d+):(\d+) (AM|PM)/i);
        if (timeParts) {
          let hours = parseInt(timeParts[1], 10);
          const minutes = parseInt(timeParts[2], 10);
          const ampm = timeParts[3].toUpperCase();
          if (ampm === 'PM' && hours < 12) hours += 12;
          if (ampm === 'AM' && hours === 12) hours = 0;
          dt.setHours(hours, minutes, 0, 0);
        }
        return dt.getTime();
      };

      const startDateTimeMs = parseTime(data.startDate, data.startTime);
      const endDateTimeMs = parseTime(data.endDate, data.endTime);

      const nowMs = Date.now();
      const twoHoursMs = 2 * 60 * 60 * 1000;

      const windowStart = startDateTimeMs - twoHoursMs;
      const windowEnd = endDateTimeMs + twoHoursMs;

      if (nowMs < windowStart || nowMs > windowEnd) {
        return false;
      }
    }

    // Check if anyone is still pending to clock in
    const anyonePending = data.contractorList.some((c: any) => {
      const status = c.attendance?.latestStatus;
      return !status || status === 'Not Started' || status === 'Absent';
    });

    if (!anyonePending) return false;

    return true;
  }, [data]);

  const getContractorStatus = (contractor: any) => {
    if (displayData?.status === JobStatus.CANCELLED) {
      return strings.client.jobDetails.cancelled;
    }
    if (displayData?.status === JobStatus.UPCOMING) {
      return strings.client.jobDetails.notStarted;
    }
    return contractor.contractorStatus || contractor.attendance?.latestStatus || contractor.assignmentStatus;
  };

  const handlePendingRatingPress = () => {
    if (!allContractorsRated && !displayData?.isCancelledJob) {
      navigation.navigate('ClientRating' as any, {
        jobId: displayData?.id || '',
        contractorList: unratedContractors,
        jobData: displayData,
        onRated: (payload: any) => {
          handleRatingSubmit(payload);
          fetchJobDetails();
        },
      });
    }
  };

  const handleManualClockInPress = () => {
    if (canManualClockIn) {
      navigation.navigate('ManualClockIn', { job: displayData });
    }
  };

  const renderMainContent = () => {
    if (isLoading) {
      return <JobDetailsSkeleton />;
    }

    if (hasError || !displayData) {
      return (
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          <EmptyState
            imageSource={require('@assets/images/common/noData.png')}
            title={strings.client.jobDetails.noDetailsFoundTitle }
            description={strings.client.jobDetails.noDetailsFoundDesc }
          />
        </ScrollView>
      );
    }

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Job Summary Header */}
        <JobSummaryHeader
          displayData={displayData}
        />

        {/* Description */}
        <JobDescriptionSection description={displayData.description} />

        {/* Job Management Section */}
        {Boolean(displayData.isRecurring) && (
          <View style={styles.section}>
            <AppText style={styles.sectionTitle}>
              {strings.client.jobDetails.recurring.jobManagement}
            </AppText>
            <RecurringJobCard
              nDays={displayData.nDays}
              status={displayData.recurringStatus || recurringStatus}
              onPressManage={handlePressManageRecurring}
              disabled={isCompletedJob}
            />
          </View>
        )}
        {/* Certifications */}
        <JobCertificationsSection certifications={displayData.certifications} />

        {/* Required Contractor Count */}
        <JobContractorCountSection requiredContractors={displayData.requiredContractors} />

        {/* Applied Contractors */}
        <JobAppliedContractorsSection
          contractorList={displayData.contractorList}
          displayData={displayData}
          initialStatus={initialStatus}
          getContractorStatus={getContractorStatus}
        />
      </ScrollView>
    );
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <TopHeader
        title={strings.client.jobDetails.screenTitle}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>{renderMainContent()}</View>

      {/* Sticky Footer */}
      {!hasError && displayData && (
        <JobDetailsFooter
          effectiveStatus={effectiveStatus}
          displayData={displayData}
          canRaiseDispute={canRaiseDispute}
          canManualClockIn={canManualClockIn}
          allContractorsRated={allContractorsRated}
          onRaiseDispute={() => setIsDisputeVisible(true)}
          onPendingRating={handlePendingRatingPress}
          onManualClockIn={handleManualClockInPress}
        />
      )}

      <RaiseDisputeModal
        visible={isDisputeVisible}
        onClose={() => setIsDisputeVisible(false)}
        onSubmit={handleRaiseDispute}
        jobId={displayData?.id || ''}
      />

      {/* Recurring Job Management Modals */}
      {Boolean(displayData?.isRecurring) && displayData && (
        <>
          <ManageRecurringBottomSheet
            visible={isManageRecurringVisible}
            onClose={() => setIsManageRecurringVisible(false)}
            status={displayData.recurringStatus || recurringStatus}
            nDays={displayData.nDays}
            onPressPause={handlePressPauseRecurring}
            onPressResume={handlePressResumeRecurring}
            onPressStop={handlePressStopRecurring}
            loading={isRecurringLoading}
          />

          <PauseRecurringModal
            visible={isPauseConfirmVisible}
            onClose={() => setIsPauseConfirmVisible(false)}
            onConfirmPause={handleConfirmPauseRecurring}
            loading={isRecurringLoading}
          />

          <ResumeRecurringModal
            visible={isResumeConfirmVisible}
            onClose={() => setIsResumeConfirmVisible(false)}
            onConfirmResume={handleConfirmResumeRecurring}
            loading={isRecurringLoading}
          />

          <RecurringJobPausedModal
            visible={isPausedModalVisible}
            onClose={() => setIsPausedModalVisible(false)}
            onResume={handlePressResumeRecurring}
            loading={isRecurringLoading}
          />

          <StopRecurringModal
            visible={isStopModalVisible}
            onClose={() => setIsStopModalVisible(false)}
            onConfirmStop={handleConfirmStopRecurring}
            loading={isRecurringLoading}
          />
        </>
      )}
    </View>
  );
};

export default JobDetailsScreen;
