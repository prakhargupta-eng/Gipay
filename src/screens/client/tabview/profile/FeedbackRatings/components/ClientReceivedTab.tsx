import React from 'react';
import { View, StyleSheet } from 'react-native';
import EmptyState from '@components/EmptyState';
import strings from '@constants/strings';
import TotalReviewsReceivedCard from './TotalReviewsReceivedCard';
import ContractorReviewCard from './ContractorReviewCard';
import { TotalReviewsReceivedData, ContractorReceivedReviewItem } from '../types';

interface ClientReceivedTabProps {
  totalData: TotalReviewsReceivedData;
  reviewList: ContractorReceivedReviewItem[];
}

const ClientReceivedTab: React.FC<ClientReceivedTabProps> = ({
  totalData,
  reviewList,
}) => {
  return (
    <View style={styles.container}>
      {/* Total Reviews Received */}
      <TotalReviewsReceivedCard data={totalData} />

      {/* Contractor Reviews List or EmptyState */}
      {reviewList.length === 0 ? (
        <EmptyState
          imageSource={require('@assets/images/common/noData.png')}
          title={strings.feedbackRating.noReviewsReceivedTitle}
          description={strings.feedbackRating.noReviewsReceivedDesc}
        />
      ) : (
        reviewList.map((item, index) => (
          <ContractorReviewCard key={item.id} item={item} index={index} />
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

export default ClientReceivedTab;
