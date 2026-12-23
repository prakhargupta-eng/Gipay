import React from 'react';
import { View, ScrollView, RefreshControl, StatusBar } from 'react-native';
import TopHeader from '@components/TopHeader';
import ToggleSwitch from '@components/ToggleSwitch';
import colors from '@styles/colors';
import strings from '@constants/strings';
import styles from './styles';
import useClientFeedbackViewModel from './useClientFeedbackViewModel';
import ClientReceivedTab from './components/ClientReceivedTab';
import ClientSubmittedTab from './components/ClientSubmittedTab';
import ClientFeedbackSkeleton from './components/ClientFeedbackSkeleton';

const ClientFeedbackScreen: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    isLoading,
    refreshing,
    onRefresh,
    totalReviewsReceived,
    performanceOverview,
    contractorReviewsList,
    clientSubmittedList,
    handleEditReview,
    goBack,
  } = useClientFeedbackViewModel();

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
          <ClientFeedbackSkeleton />
        ) : activeTab === strings.feedbackRating.receivedRatingTab ? (
          <ClientReceivedTab
            totalData={totalReviewsReceived}
            reviewList={contractorReviewsList}
          />
        ) : (
          <ClientSubmittedTab
            overviewData={performanceOverview}
            reviewList={clientSubmittedList}
            onEditReview={handleEditReview}
          />
        )}
      </ScrollView>
    </View>
  );
};

export default ClientFeedbackScreen;
