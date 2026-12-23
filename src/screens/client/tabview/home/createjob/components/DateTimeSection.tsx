// src/screens/client/tabview/home/createjob/components/DateTimeSection.tsx

import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import DatePicker from 'react-native-date-picker';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import colors from '@styles/colors';
import styles from '../styles';
import { getMinJobDate } from '../useCreateJobViewModel';

interface DateTimeSectionProps {
  startDate: Date;
  endDate: Date;
  startTime: Date;
  endTime: Date;
  openStart: boolean;
  openEnd: boolean;
  openStartTime: boolean;
  openEndTime: boolean;
  setOpenStart: (open: boolean) => void;
  setOpenEnd: (open: boolean) => void;
  setOpenStartTime: (open: boolean) => void;
  setOpenEndTime: (open: boolean) => void;
  onConfirmStartDate: (date: Date) => void;
  onConfirmEndDate: (date: Date) => void;
  onConfirmStartTime: (date: Date) => void;
  onConfirmEndTime: (date: Date) => void;
  formatDate: (date: Date) => string;
  formatTime: (date: Date) => string;
  errors: Record<string, string>;
  isEdit: boolean;
  isEditable: boolean;
}

export const DateTimeSection: React.FC<DateTimeSectionProps> = ({
  startDate,
  endDate,
  startTime,
  endTime,
  openStart,
  openEnd,
  openStartTime,
  openEndTime,
  setOpenStart,
  setOpenEnd,
  setOpenStartTime,
  setOpenEndTime,
  onConfirmStartDate,
  onConfirmEndDate,
  onConfirmStartTime,
  onConfirmEndTime,
  formatDate,
  formatTime,
  errors,
  isEdit,
  isEditable,
}) => {
  return (
    <>
      {/* Date Row */}
      <View style={styles.row}>
        <View style={styles.halfField}>
          <AppText style={styles.fieldLabel}>{strings.client.createJob.startDate}</AppText>
          <TouchableOpacity
            style={[
              styles.pickerButton,
              errors.startDate && { borderColor: colors.red },
              isEdit && !isEditable && { opacity: 0.6, backgroundColor: '#f5f5f5' }
            ]}
            onPress={() => setOpenStart(true)}
            disabled={isEdit && !isEditable}
          >
            <AppText style={styles.pickerText}>
              {startDate ? formatDate(startDate) : strings.client.createJob.selectPlaceholder}
            </AppText>
            <Image source={require('@assets/images/common/calander.png')} style={styles.pickerIcon} />
          </TouchableOpacity>
        </View>

        <View style={styles.halfField}>
          <AppText style={styles.fieldLabel}>{strings.client.createJob.endDate}</AppText>
          <TouchableOpacity
            style={[
              styles.pickerButton,
              errors.endDate && { borderColor: colors.red },
              isEdit && !isEditable && { opacity: 0.6, backgroundColor: '#f5f5f5' }
            ]}
            onPress={() => setOpenEnd(true)}
            disabled={isEdit && !isEditable}
          >
            <AppText style={styles.pickerText}>
              {endDate ? formatDate(endDate) : strings.client.createJob.selectPlaceholder}
            </AppText>
            <Image source={require('@assets/images/common/calander.png')} style={styles.pickerIcon} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Time Row */}
      <View style={styles.row}>
        <View style={styles.halfField}>
          <AppText style={styles.fieldLabel}>{strings.client.createJob.startTime}</AppText>
          <TouchableOpacity
            style={[
              styles.pickerButton,
              errors.startTime && { borderColor: colors.red },
              isEdit && !isEditable && { opacity: 0.6, backgroundColor: '#f5f5f5' }
            ]}
            onPress={() => setOpenStartTime(true)}
            disabled={isEdit && !isEditable}
          >
            <AppText style={styles.pickerText}>
              {startTime ? formatTime(startTime) : strings.client.createJob.selectPlaceholder}
            </AppText>
            <Image source={require('@assets/images/common/blackClock.png')} style={styles.pickerIcon} />
          </TouchableOpacity>
        </View>

        <View style={styles.halfField}>
          <AppText style={styles.fieldLabel}>{strings.client.createJob.endTime}</AppText>
          <TouchableOpacity
            style={[
              styles.pickerButton,
              errors.endTime && { borderColor: colors.red },
              isEdit && !isEditable && { opacity: 0.6, backgroundColor: '#f5f5f5' }
            ]}
            onPress={() => setOpenEndTime(true)}
            disabled={isEdit && !isEditable}
          >
            <AppText style={styles.pickerText}>
              {endTime ? formatTime(endTime) : strings.client.createJob.selectPlaceholder}
            </AppText>
            <Image source={require('@assets/images/common/blackClock.png')} style={styles.pickerIcon} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Date Pickers */}
      <DatePicker
        modal
        open={openStart}
        date={startDate}
        mode="date"
        minimumDate={isEdit ? undefined : getMinJobDate()}
        onConfirm={onConfirmStartDate}
        onCancel={() => setOpenStart(false)}
      />

      <DatePicker
        modal
        open={openEnd}
        date={endDate}
        mode="date"
        minimumDate={startDate}
        onConfirm={onConfirmEndDate}
        onCancel={() => setOpenEnd(false)}
      />

      <DatePicker
        modal
        open={openStartTime}
        date={startTime}
        mode="time"
        onConfirm={onConfirmStartTime}
        onCancel={() => setOpenStartTime(false)}
      />

      <DatePicker
        modal
        open={openEndTime}
        date={endTime}
        mode="time"
        onConfirm={onConfirmEndTime}
        onCancel={() => setOpenEndTime(false)}
      />
    </>
  );
};

export default DateTimeSection;
