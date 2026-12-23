import React from 'react';
import { View } from 'react-native';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import styles from '../styles';

interface JobCertificationsSectionProps {
  certifications: string[];
}

const JobCertificationsSection: React.FC<JobCertificationsSectionProps> = ({ certifications }) => {
  return (
    <View style={styles.section}>
      <AppText style={styles.sectionTitle}>{strings.client.jobDetails.requiredCertification}</AppText>
      <View style={styles.cardBox}>
        {certifications && certifications.length > 0 ? (
          certifications.map((cert: string) => (
            <AppText key={cert} style={styles.certificationText}>
              {cert.startsWith('•') ? cert : `• ${cert}`}
            </AppText>
          ))
        ) : (
          <AppText style={styles.certificationText}>{strings.client.createJob.noCertifications}</AppText>
        )}
      </View>
    </View>
  );
};

export default JobCertificationsSection;
