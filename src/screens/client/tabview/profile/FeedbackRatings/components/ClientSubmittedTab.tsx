import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from '@components/AppText';
import EmptyState from '@components/EmptyState';
import fonts from '@assets/Fonts';
import colors from '@styles/colors';
import strings from '@constants/strings';
import { verticalScale, fontSize } from '@styles/mixins';
import ClientPerformanceOverviewCard from './ClientPerformanceOverviewCard';
import ClientSubmittedReviewCard from './ClientSubmittedReviewCard';
import { PerformanceOverviewData, ClientSubmittedReviewItem } from '../types';

interface ClientSubmittedTabProps {
  overviewData: PerformanceOverviewData;
  reviewList: ClientSubmittedReviewItem[];
  onEditReview?: (item: ClientSubmittedReviewItem) => void;
}

const ClientSubmittedTab: React.FC<ClientSubmittedTabProps> = ({
  overviewData,
  reviewList,
  onEditReview,
}) => {
  return (
    <View style={styles.container}>
      {/* Performance Overview */}
      <ClientPerformanceOverviewCard data={overviewData} />

      {/* Section Title */}
      <AppText style={styles.sectionTitle}>{strings.feedbackRating.reviewsYouSubmitted}</AppText>

      {/* Submitted Reviews List or EmptyState */}
      {reviewList.length === 0 ? (
        <EmptyState
          imageSource={require('@assets/images/common/noData.png')}
          title={strings.feedbackRating.noReviewsSubmittedTitle}
          description={strings.feedbackRating.noReviewsSubmittedDesc}
        />
      ) : (
        reviewList.map((item, index) => (
          <ClientSubmittedReviewCard
            key={item.id}
            item={item}
            index={index}
            onEdit={onEditReview}
          />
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

export default ClientSubmittedTab;
