// src/screens/client/tabview/home/createjob/components/PayRateSection.tsx

import React from 'react';
import AppText from '@components/AppText';
import InputField from '@components/InputField';
import strings, { CURRENCY } from '@constants/strings';
import styles from '../styles';

import { sanitizeDecimalInput } from '@utils/validation';

interface PayRateSectionProps {
  payRate: string;
  onChangePayRate: (val: string) => void;
  error?: string;
  isEdit: boolean;
}

export const PayRateSection: React.FC<PayRateSectionProps> = ({
  payRate,
  onChangePayRate,
  error,
  isEdit,
}) => {
  return (
    <InputField
      label={strings.client.createJob.hourlyPayRate}
      placeholder={strings.client.createJob.payRatePlaceholder}
      value={payRate}
      maxLength={10}
      onChangeText={(val) => onChangePayRate(sanitizeDecimalInput(val, '', 3))}
      error={error}
      keyboardType="decimal-pad"
      wrapperStyle={styles.fieldWrapper}
      renderLeftIcon={() => (
        payRate ? <AppText style={styles.dollarSign}>{CURRENCY.trim()}</AppText> : null
      )}
      editable={!isEdit}
    />
  );
};

export default PayRateSection;
