// src/screens/client/tabview/home/createjob/components/RecurringJobSection.tsx

import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import AppText from '@components/AppText';
import InputField from '@components/InputField';
import strings from '@constants/strings';
import styles from '../styles';

interface RecurringJobSectionProps {
  isRecurring: boolean;
  toggleRecurring: () => void;
  nDays: string;
  setNDays: (val: string) => void;
  error?: string;
  isEdit?: boolean;
  isDisable?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  maxDays?: number;
  minDays?: number;
}

export const RecurringJobSection: React.FC<RecurringJobSectionProps> = ({
  isRecurring,
  toggleRecurring,
  nDays,
  setNDays,
  error,
  isEdit = false,
  isDisable = false,
  onFocus,
  onBlur,
  maxDays = 30,
  minDays = 1,
}) => {
  const isDisabled = isEdit || isDisable;

  return (
    <View
      style={[styles.recurringSection, isDisabled && { opacity: 0.6 }]}
      pointerEvents={isDisabled ? 'none' : 'auto'}
    >
      {/* Checkbox Header */}
      <TouchableOpacity
        style={styles.recurringHeaderRow}
        onPress={toggleRecurring}
        disabled={isDisabled}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.checkboxSquare,
            isRecurring && styles.checkboxSquareActive,
            isDisabled && isRecurring && { backgroundColor: '#9CA3AF', borderColor: '#9CA3AF' },
          ]}
        >
          {isRecurring && (
            <Image
              source={require('@assets/images/common/checkPlain.png')}
              style={styles.checkboxCheckIcon}
            />
          )}
        </View>
        <AppText style={[styles.recurringTitle, isDisabled && { color: '#6B7280' }]}>
          {strings.common.recurringJobs}
        </AppText>
      </TouchableOpacity>

      {/* Expanded Recurring Options */}
      {isRecurring && (
        <View style={styles.recurringContent}>
          <InputField
            label={strings.client.createJob.repeatEveryDays}
            placeholder={strings.client.createJob.repeatEveryDaysPlaceholder(maxDays, minDays)}
            value={nDays}
            onChangeText={(val) => {
              if (isDisabled) return;
              const cleaned = val.replace(/[^0-9]/g, '');
              setNDays(cleaned);
            }}
            onFocus={isDisabled ? undefined : onFocus}
            onBlur={isDisabled ? undefined : onBlur}
            keyboardType="number-pad"
            maxLength={maxDays ? String(maxDays).length + 1 : 4}
            error={error}
            editable={!isDisabled}
            disabled={isDisabled}
            containerStyle={isDisabled ? { backgroundColor: '#F5F5F5' } : undefined}
            inputStyle={isDisabled ? { color: '#6B7280' } : undefined}
            wrapperStyle={styles.fieldWrapper}
          />
        </View>
      )}
    </View>
  );
};

export default RecurringJobSection;
