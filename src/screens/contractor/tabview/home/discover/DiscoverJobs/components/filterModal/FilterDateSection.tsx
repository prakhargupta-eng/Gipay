// src/screens/contractor/tabview/home/discover/DiscoverJobs/components/filterModal/FilterDateSection.tsx

import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import DatePicker from 'react-native-date-picker';
import AppText from '@components/AppText';
import { Toast } from '@utils/ToastManager';
import strings from '@constants/strings';
import styles from './styles';

interface FilterDateSectionProps {
  startDate: Date | null;
  endDate: Date | null;
  onSelectStartDate: (date: Date) => void;
  onSelectEndDate: (date: Date) => void;
}

export const FilterDateSection: React.FC<FilterDateSectionProps> = ({
  startDate,
  endDate,
  onSelectStartDate,
  onSelectEndDate,
}) => {
  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);
  const t = strings.auth.contractor.discover;

  const formatDate = (date: Date | null) => {
    if (!date) return t.selectDate;
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
  };

  return (
    <View style={styles.dateRow}>
      {/* Start Date */}
      <View style={styles.dateInputContainer}>
        <AppText style={styles.sectionLabel}>{t.startDate}</AppText>
        <TouchableOpacity
          style={styles.dateInput}
          onPress={() => setOpenStart(true)}
          activeOpacity={0.7}
        >
          <AppText style={[styles.dateText, !startDate && styles.placeholderText]}>
            {formatDate(startDate)}
          </AppText>
          <Image
            source={require('@assets/images/common/calanderGray.png')}
            style={styles.inputIcon}
          />
        </TouchableOpacity>
      </View>

      {/* End Date */}
      <View style={styles.dateInputContainer}>
        <AppText style={styles.sectionLabel}>{t.endDate}</AppText>
        <TouchableOpacity
          style={styles.dateInput}
          onPress={() => {
            if (!startDate) {
              Toast.showError(t.startDateRequired);
              return;
            }
            setOpenEnd(true);
          }}
          activeOpacity={0.7}
        >
          <AppText style={[styles.dateText, !endDate && styles.placeholderText]}>
            {formatDate(endDate)}
          </AppText>
          <Image
            source={require('@assets/images/common/calanderGray.png')}
            style={styles.inputIcon}
          />
        </TouchableOpacity>
      </View>

      {/* Date Pickers */}
      <DatePicker
        modal
        mode="date"
        open={openStart}
        date={startDate || new Date()}
        maximumDate={endDate || undefined}
        onConfirm={(date) => {
          setOpenStart(false);
          onSelectStartDate(date);
        }}
        onCancel={() => setOpenStart(false)}
      />

      <DatePicker
        modal
        mode="date"
        open={openEnd}
        date={endDate || startDate || new Date()}
        minimumDate={startDate || undefined}
        onConfirm={(date) => {
          setOpenEnd(false);
          onSelectEndDate(date);
        }}
        onCancel={() => setOpenEnd(false)}
      />
    </View>
  );
};

export default FilterDateSection;
