import React from 'react';
import { View, StyleSheet } from 'react-native';
import EmptyState from '@components/EmptyState';
import strings from '@constants/strings';
import TotalReviewsGivenCard from './TotalReviewsGivenCard';
import ContractorSubmittedReviewCard from './ContractorSubmittedReviewCard';
import { TotalReviewsGivenData, ContractorSubmittedReviewItem } from '../types';

interface ContractorSubmittedTabProps {
  totalData: TotalReviewsGivenData;
  reviewList: ContractorSubmittedReviewItem[];
  onEditReview?: (item: ContractorSubmittedReviewItem) => void;
}

const ContractorSubmittedTab: React.FC<ContractorSubmittedTabProps> = ({
  totalData,
  reviewList,
  onEditReview,
}) => {
  return (
    <View style={styles.container}>
      {/* Total Reviews Given */}
      <TotalReviewsGivenCard data={totalData} />

      {/* Submitted Reviews List or EmptyState */}
      {reviewList.length === 0 ? (
        <EmptyState
          imageSource={require('@assets/images/common/noData.png')}
          title={strings.feedbackRating.noContractorSubmittedTitle}
          description={strings.feedbackRating.noContractorSubmittedDesc}
        />
      ) : (
        reviewList.map((item, index) => (
          <ContractorSubmittedReviewCard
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
});

export default ContractorSubmittedTab;
