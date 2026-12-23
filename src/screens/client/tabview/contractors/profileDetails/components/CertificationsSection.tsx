import React from 'react';
import { View } from 'react-native';
import AppText from '@components/AppText';
import { Toast } from '@utils/ToastManager';
import strings from '@constants/strings';
import styles from '../styles';
import CertificateItem from './CertificateItem';

export interface CertificationsSectionProps {
  certifications?: any[];
  onOpenDocument?: (url: string, name: string) => void;
}

const getStatusFromCert = (cert: any): string => {
  if (cert.isExpired === true) return 'expired';
  if (cert.isExpiringSoon === true) return 'expiring_soon';
  if (cert.status) return cert.status;
  if (cert.verificationStatus) return cert.verificationStatus;
  if (cert.isActive !== undefined) return cert.isActive ? 'active' : 'expired';
  return 'valid';
};

const CertificationsSection: React.FC<CertificationsSectionProps> = ({
  certifications,
  onOpenDocument,
}) => {
  return (
    <View style={styles.section}>
      <AppText style={styles.sectionTitle}>
        {strings.client.contractorProfile.certifications}
      </AppText>
      {certifications && certifications.length > 0 ? (
        certifications.map((cert: any, index: number) => {
          const certName =
            typeof cert === 'object'
              ? cert.name ||
                cert.type ||
                cert.certificateDetails?.name ||
                strings.client.contractorProfile.certified
              : String(cert || strings.client.contractorProfile.certified);
          const certUrl = typeof cert === 'object' ? cert.url : null;
          const certExpiryDate =
            typeof cert === 'object'
              ? cert.expiryDate ||
                cert.expiresAt ||
                cert.validUntil ||
                cert.certificateExpiryDate
              : undefined;
          const certStatus =
            typeof cert === 'object' ? getStatusFromCert(cert) : undefined;

          return (
            <CertificateItem
              key={cert._id || cert.certificateId || index}
              name={certName}
              url={certUrl}
              expiryDate={certExpiryDate}
              status={certStatus}
              onPress={() => {
                if (certUrl && typeof certUrl === 'string' && certUrl.trim()) {
                  if (onOpenDocument) {
                    onOpenDocument(certUrl, certName);
                  }
                } else {
                  Toast.show({
                    type: 'error',
                    text2: strings.client.contractorProfile.urlNotFound,
                  });
                }
              }}
            />
          );
        })
      ) : (
        <View style={styles.infoCard}>
          <AppText style={styles.certText}>
            {strings.client.contractorProfile.noCertifications}
          </AppText>
        </View>
      )}
    </View>
  );
};

export default CertificationsSection;
