import React from 'react';
import { View } from 'react-native';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import styles from '../styles';

interface JobDescriptionSectionProps {
  description: string;
}

const JobDescriptionSection: React.FC<JobDescriptionSectionProps> = ({ description }) => {
  return (
    <View style={styles.section}>
      <AppText style={styles.sectionTitle}>{strings.client.jobDetails.description}</AppText>
      <View style={styles.cardBox}>
        <AppText style={styles.descriptionText}>{description}</AppText>
      </View>
    </View>
  );
};

export default JobDescriptionSection;
