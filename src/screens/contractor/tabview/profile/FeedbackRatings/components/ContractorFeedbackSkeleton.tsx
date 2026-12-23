import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { horizontalScale, verticalScale } from '@styles/mixins';
import colors from '@styles/colors';

const ContractorFeedbackSkeleton: React.FC = () => {
  const opacityAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, {
          toValue: 0.8,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0.3,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [opacityAnim]);

  return (
    <View style={styles.container}>
      {/* Header Card Skeleton */}
      <View style={styles.card}>
        <Animated.View
          style={[styles.line, { width: '45%', height: verticalScale(16), opacity: opacityAnim }]}
        />
        <View style={styles.metricsRow}>
          {Array.from({ length: 4 }).map((_, i) => (
            <View key={i} style={styles.metricItem}>
              <Animated.View style={[styles.circle, { opacity: opacityAnim }]} />
              <Animated.View
                style={[
                  styles.line,
                  { width: '60%', height: verticalScale(14), marginTop: 6, opacity: opacityAnim },
                ]}
              />
              <Animated.View
                style={[
                  styles.line,
                  { width: '80%', height: verticalScale(10), marginTop: 4, opacity: opacityAnim },
                ]}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Review Card Skeletons */}
      {Array.from({ length: 2 }).map((_, i) => (
        <View key={i} style={styles.card}>
          <View style={styles.cardHeader}>
            <Animated.View style={[styles.avatar, { opacity: opacityAnim }]} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Animated.View
                style={[styles.line, { width: '50%', height: verticalScale(14), opacity: opacityAnim }]}
              />
              <Animated.View
                style={[styles.line, { width: '30%', height: verticalScale(10), marginTop: 6, opacity: opacityAnim }]}
              />
            </View>
            <Animated.View
              style={[styles.line, { width: '25%', height: verticalScale(16), opacity: opacityAnim }]}
            />
          </View>
          <Animated.View
            style={[styles.line, { width: '90%', height: verticalScale(12), marginTop: 14, opacity: opacityAnim }]}
          />
          <Animated.View
            style={[styles.line, { width: '75%', height: verticalScale(12), marginTop: 6, opacity: opacityAnim }]}
          />
          <View style={{ marginTop: 16 }}>
            <Animated.View
              style={[
                styles.line,
                { width: '100%', height: verticalScale(36), borderRadius: 8, opacity: opacityAnim },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: verticalScale(6),
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    padding: horizontalScale(16),
    marginBottom: verticalScale(16),
    borderWidth: 1,
    borderColor: colors.feedbackLightBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    backgroundColor: colors.feedbackSkeletonHighlight,
    borderRadius: 4,
  },
  circle: {
    width: horizontalScale(38),
    height: horizontalScale(38),
    borderRadius: horizontalScale(19),
    backgroundColor: colors.feedbackSkeletonHighlight,
  },
  avatar: {
    width: horizontalScale(44),
    height: horizontalScale(44),
    borderRadius: horizontalScale(22),
    backgroundColor: colors.feedbackSkeletonHighlight,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(16),
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
});

export default ContractorFeedbackSkeleton;
