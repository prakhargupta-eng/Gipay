import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonFrame from '@components/SkeletonFrame';
import { horizontalScale, verticalScale } from '@styles/mixins';

export const CalendarCardSkeleton = () => {
  return (
    <View style={styles.card}>
      {/* Header Row: Title & Status Badge */}
      <View style={styles.headerRow}>
        <SkeletonFrame
          width={horizontalScale(160)}
          height={verticalScale(18)}
          borderRadius={4}
        />
        <SkeletonFrame
          width={horizontalScale(70)}
          height={verticalScale(22)}
          borderRadius={horizontalScale(8)}
        />
      </View>

      {/* Company Name */}
      <SkeletonFrame
        width={horizontalScale(120)}
        height={verticalScale(14)}
        borderRadius={4}
        style={{ marginTop: verticalScale(8), marginBottom: verticalScale(14) }}
      />

      {/* Date Range Row */}
      <View style={styles.metaRow}>
        <SkeletonFrame
          width={horizontalScale(16)}
          height={horizontalScale(16)}
          borderRadius={horizontalScale(8)}
          style={{ marginRight: horizontalScale(8) }}
        />
        <SkeletonFrame
          width={horizontalScale(150)}
          height={verticalScale(13)}
          borderRadius={4}
        />
      </View>

      {/* Time Range Row */}
      <View style={[styles.metaRow, { marginTop: verticalScale(8) }]}>
        <SkeletonFrame
          width={horizontalScale(16)}
          height={horizontalScale(16)}
          borderRadius={horizontalScale(8)}
          style={{ marginRight: horizontalScale(8) }}
        />
        <SkeletonFrame
          width={horizontalScale(140)}
          height={verticalScale(13)}
          borderRadius={4}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: horizontalScale(18),
    borderWidth: 1,
    borderColor: '#ECECED',
    paddingHorizontal: horizontalScale(18),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(16),
    marginBottom: verticalScale(14),
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default CalendarCardSkeleton;
