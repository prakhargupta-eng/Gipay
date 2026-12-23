import React from 'react';
import { View } from 'react-native';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import styles from '../styles';

interface JobContractorCountSectionProps {
  requiredContractors: number | string;
}

const JobContractorCountSection: React.FC<JobContractorCountSectionProps> = ({ requiredContractors }) => {
  return (
    <View style={styles.requiredContractorRow}>
      <AppText style={styles.sectionTitle}>{strings.client.jobDetails.requiredContractor}</AppText>
      <View style={styles.countBadge}>
        <AppText style={styles.countText}>{requiredContractors}</AppText>
      </View>
    </View>
  );
};

export default JobContractorCountSection;
