import React from 'react';
import { View, ScrollView, RefreshControl, StatusBar } from 'react-native';
import TopHeader from '@components/TopHeader';
import ToggleSwitch from '@components/ToggleSwitch';
import colors from '@styles/colors';
import strings from '@constants/strings';
import styles from './styles';
import useContractorFeedbackViewModel from './useContractorFeedbackViewModel';
import ContractorReceivedTab from './components/ContractorReceivedTab';
import ContractorSubmittedTab from './components/ContractorSubmittedTab';
import ContractorFeedbackSkeleton from './components/ContractorFeedbackSkeleton';

const ContractorFeedbackScreen: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    isLoading,
    refreshing,
    onRefresh,
    performanceOverview,
    totalReviewsGiven,
    clientFeedbackList,
    submittedReviewList,
    handleEditReview,
    goBack,
  } = useContractorFeedbackViewModel();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} translucent={false} />

      {/* Top Header */}
      <TopHeader
        title={strings.feedbackRating.screenTitle}
        onBack={goBack}
      />

      {/* Toggle Switch */}
      <View style={styles.switchContainer}>
        <ToggleSwitch
          options={[strings.feedbackRating.receivedRatingTab, strings.feedbackRating.submittedRatingTab]}
          initialOption={activeTab}
          onSelect={(tab) => setActiveTab(tab as any)}
          wrapperStyle={styles.toggleWrapper}
          sliderStyle={styles.toggleSlider}
          textStyle={styles.toggleText}
          activeTextStyle={styles.toggleActiveText}
          containerStyle={styles.toggleContainer}
        />
      </View>

      {/* Scrollable Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {isLoading ? (
          <ContractorFeedbackSkeleton />
        ) : activeTab === strings.feedbackRating.receivedRatingTab ? (
          <ContractorReceivedTab
            overviewData={performanceOverview}
            feedbackList={clientFeedbackList}
          />
        ) : (
          <ContractorSubmittedTab
            totalData={totalReviewsGiven}
            reviewList={submittedReviewList}
            onEditReview={handleEditReview}
          />
        )}
      </ScrollView>
    </View>
  );
};

export default ContractorFeedbackScreen;
