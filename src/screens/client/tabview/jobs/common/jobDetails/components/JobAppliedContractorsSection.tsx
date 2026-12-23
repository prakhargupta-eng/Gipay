import React from 'react';
import { View } from 'react-native';
import AppText from '@components/AppText';
import AppliedContractorCard from '../../AppliedContractorCard/AppliedContractorCard';
import { formatCurrency } from '@utils/currencyUtils';
import strings from '@constants/strings';
import styles from '../styles';

interface JobAppliedContractorsSectionProps {
  contractorList: any[];
  displayData: any;
  initialStatus?: string;
  getContractorStatus: (contractor: any) => string;
}

const JobAppliedContractorsSection: React.FC<JobAppliedContractorsSectionProps> = ({
  contractorList,
  displayData,
  initialStatus,
  getContractorStatus,
}) => {
  return (
    <View style={styles.section}>
      <AppText style={styles.sectionTitle}>{strings.client.jobDetails.appliedContractor}</AppText>
      {contractorList && contractorList.length > 0 ? (
        contractorList.map((contractor: any, index: number) => {
          const isContractorCancelled =
            Boolean(displayData.isCancelledJob) ||
            displayData.status?.toLowerCase() === 'cancelled' ||
            displayData.status?.toLowerCase() === 'canceled' ||
            initialStatus?.toLowerCase() === 'cancelled' ||
            initialStatus?.toLowerCase() === 'canceled' ||
            contractor.contractorStatus?.toLowerCase() === 'cancelled' ||
            contractor.contractorStatus?.toLowerCase() === 'canceled';

          const isMovingFromUpcomming =
            initialStatus?.toLowerCase() !== 'upcoming' &&
            (initialStatus?.toLowerCase() === 'active' ||
              initialStatus?.toLowerCase() === 'completed' ||
              displayData.status?.toLowerCase() === 'active' ||
              displayData.status?.toLowerCase() === 'completed');

          return (
            <AppliedContractorCard
              key={contractor.contractorId || index}
              contractorId={contractor.contractorId}
              contractorName={contractor.contractorName}
              contractorRate={`${formatCurrency(contractor.hourlyRate)}/h`}
              status={getContractorStatus(contractor)}
              jobStatus={displayData.status}
              tabStaus={initialStatus || ''}
              jobData={displayData}
              contractorImageUrl={contractor.profileImageUrl}
              contractorPhone={
                contractor.phoneNumber ||
                (contractor.countryCode && contractor.mobile
                  ? `+${contractor.countryCode}${contractor.mobile}`
                  : contractor.mobile)
              }
              contractorData={contractor}
              isCancelled={isContractorCancelled}
              isMovingFromUpcomming={isMovingFromUpcomming}
            />
          );
        })
      ) : (
        <View style={styles.cardBox}>
          <AppText style={styles.descriptionText}>{strings.client.jobDetails.noContractors}</AppText>
        </View>
      )}
    </View>
  );
};

export default JobAppliedContractorsSection;
