import React, { useEffect, useRef } from 'react';
import { Platform, Animated, View } from 'react-native';
import Skeleton from 'react-native-reanimated-skeleton';

const SkeletonFrame = ({ width, height, borderRadius = 8, style }: {
  width: any;
  height: any;
  borderRadius?: number;
  style?: any;
}) => {
  const fadeAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (Platform.OS === 'web') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 0.7,
            duration: 800,
            useNativeDriver: false,
          }),
          Animated.timing(fadeAnim, {
            toValue: 0.3,
            duration: 800,
            useNativeDriver: false,
          }),
        ])
      ).start();
    }
  }, [fadeAnim]);

  if (Platform.OS === 'web') {
    return (
      <Animated.View
        style={[
          {
            width,
            height,
            borderRadius,
            backgroundColor: '#E5E7EB',
            opacity: fadeAnim,
          },
          style,
        ]}
      />
    );
  }

  return (
    <Skeleton
      containerStyle={[{ width, height, borderRadius }, style]}
      isLoading={true}
      layout={[{ key: 'shimmer-frame', width, height, borderRadius }]}
    />
  );
};

export { Skeleton };
export default SkeletonFrame;
