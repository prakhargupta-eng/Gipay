import React, { useState, useCallback } from 'react';
import { View, TouchableOpacity, Image, TextInput, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import styles from './styles';
import colors from '@styles/colors';
import TopHeader from '@components/TopHeader';
import ToggleSwitch from '@components/ToggleSwitch';
import FilterModal from '@components/FilterModal';
import RaiseDisputeModal from '@screens/client/tabview/jobs/common/RaiseDispute/RaiseDisputeModal';
import ActiveJobsList from './active/ActiveJobsList';
import UpcomingJobsList from './upcoming/UpcomingJobsList';
import CompletedJobsList from './completed/CompletedJobsList';
import { useUserStore } from '@store/useUserStore';
import { devDebugger } from '@utils/devDebugger';
import { isSameDay } from '@utils/dateUtils';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContractorAppStackParamList } from '@navigation/contractor/ContractorAppStack';
import strings from '@constants/strings';

const jobStrings = strings.auth.contractor.jobs;

const MainJobsScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ContractorAppStackParamList>>();
  const { jobsActiveSegment, setJobsActiveSegment } = useUserStore();
  const [renderedTab, setRenderedTab] = useState<'Active' | 'Upcoming' | 'Completed'>(jobsActiveSegment as any);
  const [mountedTabs, setMountedTabs] = useState<Set<string>>(new Set([jobsActiveSegment]));
  const [searchQuery, setSearchQuery] = useState('');
  const [isDisputeVisible, setIsDisputeVisible] = useState(false);
  const [disputeJob, setDisputeJob] = useState<any>(null);
  const [isRateVisible, setIsRateVisible] = useState(false);
  const [rateJob, setRateJob] = useState<any>(null);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState<Date | null>(null);
  const [filterEndDate, setFilterEndDate] = useState<Date | null>(null);
  const [tabDataState, setTabDataState] = useState<Record<string, { isEmpty: boolean; isLoading: boolean }>>({
    [jobStrings.activeTab]: { isEmpty: false, isLoading: true },
    [jobStrings.upcomingTab]: { isEmpty: false, isLoading: true },
    [jobStrings.completedTab]: { isEmpty: false, isLoading: true },
  });
  const [ratedJobIds, setRatedJobIds] = useState<string[]>([]);
  const [disputedJobIds, setDisputedJobIds] = useState<string[]>([]);

  const handleInitialEmpty = useCallback((tab: string, isEmpty: boolean) => {
    setTabDataState(prev => ({
      ...prev,
      [tab]: { ...prev[tab], isEmpty },
    }));
  }, []);

  const handleLoadingChange = useCallback((tab: string, isLoading: boolean) => {
    setTabDataState(prev => ({
      ...prev,
      [tab]: { ...prev[tab], isLoading },
    }));
  }, []);

  const currentTabState = tabDataState[renderedTab] ?? { isEmpty: false, isLoading: true };
  const hasNoData = currentTabState.isEmpty;
  const isApiCalling = currentTabState.isLoading;
  const isFilterDisabled = hasNoData || isApiCalling;

  React.useEffect(() => {
    if (isFilterDisabled && isFilterVisible) {
      setIsFilterVisible(false);
    }
  }, [isFilterDisabled, isFilterVisible]);

  const handleDispute = (job: any) => {
    setDisputeJob(job);
    setIsDisputeVisible(true);
  };

  const handleRateClient = (job: any) => {
    setRateJob(job);
    navigation.navigate('RateClient' as any, {
      jobId: job.id || job._id,
      job,
      onRated: (rating: number) => {
        setRatedJobIds(prev => [...prev, job.id || job._id]);
      },
    });
  };

  React.useEffect(() => {
    setMountedTabs(prev => new Set(prev).add(jobsActiveSegment));
    const timer = setTimeout(() => {
      setRenderedTab(jobsActiveSegment as any);
    }, 50); // small debounce for smooth UI transition
    return () => clearTimeout(timer);
  }, [jobsActiveSegment]);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      {/* Header */}
      <TopHeader
        title={jobStrings.screenTitle}
        hideBackButton={true}
      />

      {/* Tabs */}
      <View style={{ marginHorizontal: 20, marginTop: 20 }}>
        <ToggleSwitch
          options={[jobStrings.activeTab, jobStrings.upcomingTab, jobStrings.completedTab]}
          initialOption={jobsActiveSegment}
          onSelect={(val) => {
            setJobsActiveSegment(val as any);
            setSearchQuery('');
            setFilterStartDate(null);
            setFilterEndDate(null);
            setIsFilterVisible(false);
            setTabDataState(prev => ({
              ...prev,
              [val]: { ...prev[val], isLoading: true },
            }));
          }}
          containerStyle={{ marginVertical: 0, marginBottom: 20 }}
          wrapperStyle={{
            backgroundColor: colors.white,
            borderColor: colors.border,
            borderWidth: 1,
            height: 40,
            borderRadius: 24,
          }}
          sliderStyle={{
            backgroundColor: colors.primary,
            height: 40,
            borderRadius: 24,
          }}
          textStyle={{
            color: colors.primary,
            fontSize: 14,
          }}
          activeTextStyle={{
            color: colors.white,
            fontSize: 14,
          }}
        />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Image source={require('@assets/images/common/searchIcon.png')} style={styles.searchIcon} />
        <TextInput allowFontScaling={false} style={[styles.searchInput, isFilterDisabled && { opacity: 0.5 }]}
          returnKeyType="done"
          placeholder={jobStrings.searchPlaceholder}
          placeholderTextColor={colors.gray}
          value={searchQuery}
          onChangeText={setSearchQuery}
          editable={!isFilterDisabled}
        />
        <TouchableOpacity
          onPress={() => {
            if (isFilterDisabled) return;
            setIsFilterVisible(true);
          }}
          disabled={isFilterDisabled}
          activeOpacity={isFilterDisabled ? 1 : 0.7}
          style={isFilterDisabled ? { opacity: 0.5 } : {}}
        >
          <Image source={require('@assets/images/common/settingIcon.png')} style={[styles.filterIcon, { tintColor: (filterStartDate || filterEndDate) ? colors.primary : colors.gray }]} />
        </TouchableOpacity>
      </View>

      {/* Lists */}
      {renderedTab === jobStrings.activeTab && (
        <ActiveJobsList
          searchQuery={searchQuery}
          startDate={filterStartDate}
          endDate={filterEndDate}
          onDispute={handleDispute}
          onInitialEmpty={(empty) => handleInitialEmpty(jobStrings.activeTab, empty)}
          onLoadingChange={(loading) => handleLoadingChange(jobStrings.activeTab, loading)}
          ratedJobIds={ratedJobIds}
          disputedJobIds={disputedJobIds}
        />
      )}
      {renderedTab === jobStrings.upcomingTab && (
        <UpcomingJobsList
          searchQuery={searchQuery}
          startDate={filterStartDate}
          endDate={filterEndDate}
          onInitialEmpty={(empty) => handleInitialEmpty(jobStrings.upcomingTab, empty)}
          onLoadingChange={(loading) => handleLoadingChange(jobStrings.upcomingTab, loading)}
          ratedJobIds={ratedJobIds}
          disputedJobIds={disputedJobIds}
        />
      )}
      {renderedTab === jobStrings.completedTab && (
        <CompletedJobsList
          searchQuery={searchQuery}
          startDate={filterStartDate}
          endDate={filterEndDate}
          onDispute={handleDispute}
          onRateClient={handleRateClient}
          onInitialEmpty={(empty) => handleInitialEmpty(jobStrings.completedTab, empty)}
          onLoadingChange={(loading) => handleLoadingChange(jobStrings.completedTab, loading)}
          ratedJobIds={ratedJobIds}
          disputedJobIds={disputedJobIds}
        />
      )}
      <RaiseDisputeModal
        visible={isDisputeVisible}
        onClose={() => setIsDisputeVisible(false)}
        onSubmit={(data) => {
          if (disputeJob) {
            setDisputedJobIds(prev => [...prev, disputeJob.id || disputeJob._id]);
          }
          devDebugger.log('Dispute Submitted:', data);
          setIsDisputeVisible(false);
        }}
        jobId={disputeJob?.id}
        attendanceId={disputeJob?.attendanceId}
        commingFromContractore={true} 
        hideOption={renderedTab === jobStrings.completedTab || isSameDay(disputeJob?.startDate, disputeJob?.endDate)}
      />
      <FilterModal
        visible={isFilterVisible}
        onClose={() => setIsFilterVisible(false)}
        onApply={(start, end) => {
          setFilterStartDate(start);
          setFilterEndDate(end);
          setIsFilterVisible(false);
          devDebugger.log('Applied filter:', start, end);
        }}
        onClear={() => {
          setFilterStartDate(null);
          setFilterEndDate(null);
          setIsFilterVisible(false);
          devDebugger.log('Cleared filter');
        }}
        initialStartDate={filterStartDate}
        initialEndDate={filterEndDate}
      />
    </KeyboardAvoidingView>

  );
};

export default MainJobsScreen;
