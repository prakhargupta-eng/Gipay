import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import AppText from '@components/AppText';
import { JobStatus } from '@constants/enums';
import strings from '@constants/strings';
import styles from '../styles';

interface JobDetailsFooterProps {
  effectiveStatus?: string | null;
  displayData: any;
  canRaiseDispute: boolean;
  canManualClockIn: boolean;
  allContractorsRated: boolean;
  onRaiseDispute: () => void;
  onPendingRating: () => void;
  onManualClockIn: () => void;
}

const JobDetailsFooter: React.FC<JobDetailsFooterProps> = ({
  effectiveStatus,
  displayData,
  canRaiseDispute,
  canManualClockIn,
  allContractorsRated,
  onRaiseDispute,
  onPendingRating,
  onManualClockIn,
}) => {
  if (!displayData) return null;

  const isExpired = effectiveStatus === JobStatus.EXPIRED || displayData?.status?.toLowerCase() === 'expired';

  if (effectiveStatus === JobStatus.COMPLETED) {
    const isDisputeDisabled = !canRaiseDispute || displayData.isCancelledJob;
    const isRatingDisabled = allContractorsRated || displayData.isCancelledJob || isExpired;

    return (
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.disputeBtn, isDisputeDisabled && { opacity: 0.5 }]}
          onPress={() => !isDisputeDisabled && onRaiseDispute()}
          disabled={isDisputeDisabled}
        >
          <AppText style={styles.disputeBtnText}>{strings.client.jobDetails.raiseDispute}</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.clockInBtn, isRatingDisabled && { opacity: 0.5 }]}
          onPress={() => !isRatingDisabled && onPendingRating()}
          disabled={isRatingDisabled}
        >
          <AppText style={styles.clockInBtnText}>{strings.client.jobDetails.pendingRating}</AppText>
        </TouchableOpacity>
      </View>
    );
  }

  if (effectiveStatus === JobStatus.ACTIVE) {
    const isDisputeDisabled = !canRaiseDispute;
    const isClockInDisabled = !canManualClockIn;

    return (
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.disputeBtn, isDisputeDisabled && { opacity: 0.5 }]}
          onPress={() => !isDisputeDisabled && onRaiseDispute()}
          disabled={isDisputeDisabled}
        >
          <AppText style={styles.disputeBtnText}>{strings.client.jobDetails.raiseDispute}</AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.clockInBtn, isClockInDisabled && { opacity: 0.5 }]}
          onPress={() => !isClockInDisabled && onManualClockIn()}
          disabled={isClockInDisabled}
        >
          <AppText style={styles.clockInBtnText}>{strings.client.jobDetails.manualClockIn}</AppText>
        </TouchableOpacity>
      </View>
    );
  }

  return null;
};

export default JobDetailsFooter;
