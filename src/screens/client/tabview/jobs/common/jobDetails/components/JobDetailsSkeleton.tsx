import React from 'react';
import { View, ScrollView } from 'react-native';
import SkeletonFrame from '@components/SkeletonFrame';
import styles from '../styles';

const JobDetailsSkeleton: React.FC = () => (
  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
    <View style={styles.headerSection}>
      <View style={styles.titleRow}>
        <SkeletonFrame width={200} height={28} />
        <SkeletonFrame width={80} height={24} borderRadius={12} />
      </View>
      <View style={[styles.companyRow, { marginTop: 10 }]}>
        <SkeletonFrame width={150} height={20} />
        <SkeletonFrame width={50} height={20} />
      </View>
      <View style={[styles.detailsGrid, { marginTop: 20 }]}>
        <SkeletonFrame width="100%" height={20} style={{ marginBottom: 10 }} />
        <SkeletonFrame width="100%" height={20} style={{ marginBottom: 10 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <SkeletonFrame width="45%" height={20} />
          <SkeletonFrame width="45%" height={20} />
        </View>
      </View>
    </View>

    <View style={styles.section}>
      <SkeletonFrame width={100} height={22} style={{ marginBottom: 10 }} />
      <SkeletonFrame width="100%" height={80} borderRadius={12} />
    </View>

    <View style={styles.section}>
      <SkeletonFrame width={150} height={22} style={{ marginBottom: 10 }} />
      <SkeletonFrame width="100%" height={100} borderRadius={12} />
    </View>

    <View style={[styles.requiredContractorRow, { marginTop: 20 }]}>
      <SkeletonFrame width={150} height={22} />
      <SkeletonFrame width={40} height={24} borderRadius={12} />
    </View>

    <View style={styles.section}>
      <SkeletonFrame width={150} height={22} style={{ marginBottom: 10 }} />
      <SkeletonFrame width="100%" height={100} borderRadius={12} style={{ marginBottom: 10 }} />
      <SkeletonFrame width="100%" height={100} borderRadius={12} />
    </View>
  </ScrollView>
);

export default JobDetailsSkeleton;
