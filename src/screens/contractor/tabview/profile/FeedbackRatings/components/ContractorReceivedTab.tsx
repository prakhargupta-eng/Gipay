import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from '@components/AppText';
import EmptyState from '@components/EmptyState';
import fonts from '@assets/Fonts';
import colors from '@styles/colors';
import strings from '@constants/strings';
import { verticalScale, fontSize } from '@styles/mixins';
import PerformanceOverviewCard from './PerformanceOverviewCard';
import ClientFeedbackCard from './ClientFeedbackCard';
import { PerformanceOverviewData, ClientFeedbackItem } from '../types';

interface ContractorReceivedTabProps {
  overviewData: PerformanceOverviewData;
  feedbackList: ClientFeedbackItem[];
}

const ContractorReceivedTab: React.FC<ContractorReceivedTabProps> = ({
  overviewData,
  feedbackList,
}) => {
  return (
    <View style={styles.container}>
      {/* Performance Overview */}
      <PerformanceOverviewCard data={overviewData} />

      {/* Section Title */}
      <AppText style={styles.sectionTitle}>{strings.feedbackRating.clientFeedback}</AppText>

      {/* Reviews or EmptyState */}
      {feedbackList.length === 0 ? (
        <EmptyState
          imageSource={require('@assets/images/common/noData.png')}
          title={strings.feedbackRating.noFeedbackYetTitle}
          description={strings.feedbackRating.noFeedbackYetDesc}
        />
      ) : (
        feedbackList.map((item, index) => (
          <ClientFeedbackCard key={item.id} item={item} index={index} />
        ))
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize(18),
    color: colors.feedbackDarkTitle,
    marginBottom: verticalScale(14),
    marginTop: verticalScale(4),
  },
});

export default ContractorReceivedTab;
