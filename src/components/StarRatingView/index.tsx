import React, { useRef, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Image,
  PanResponder,
  StyleSheet,
  Animated,
  StyleProp,
  ViewStyle,
} from 'react-native';
import colors from '@styles/colors';
import { horizontalScale } from '@styles/mixins';

export interface StarRatingViewProps {
  rating: number; // 1 to 5
  onRatingChange: (rating: number) => void;
  maxStars?: number;
  starSize?: number;
  spacing?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const StarRatingView: React.FC<StarRatingViewProps> = ({
  rating = 0,
  onRatingChange,
  maxStars = 5,
  starSize = horizontalScale(32),
  spacing = horizontalScale(14),
  disabled = false,
  style,
}) => {
  const containerRef = useRef<View>(null);
  const containerXRef = useRef<number | null>(null);

  const ratingRef = useRef(rating);
  ratingRef.current = rating;

  const onRatingChangeRef = useRef(onRatingChange);
  onRatingChangeRef.current = onRatingChange;

  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  // Individual star scale animation values
  const scales = useRef(
    Array.from({ length: maxStars }, () => new Animated.Value(1))
  ).current;

  // Juicy spring bounce for the tapped/selected star
  const animateStar = useCallback(
    (index: number) => {
      if (index < 0 || index >= maxStars) return;
      const scale = scales[index];
      if (!scale) return;
      scale.stopAnimation();
      scale.setValue(1);
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.3,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 140,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [maxStars, scales]
  );

  // Trigger bounce if rating changes from external props
  const prevRatingPropRef = useRef(rating);
  useEffect(() => {
    if (rating !== prevRatingPropRef.current) {
      if (rating > 0 && rating !== ratingRef.current) {
        animateStar(rating - 1);
      }
      prevRatingPropRef.current = rating;
    }
  }, [rating, animateStar]);

  const calculateRatingFromTouch = useCallback(
    (pageX: number, containerPx: number, isDirectTap = false) => {
      const touchRelativeX = pageX - containerPx;
      const totalStarWidth = maxStars * starSize + (maxStars - 1) * spacing;
      const starSlotWidth = totalStarWidth / maxStars;
      let nextRating = Math.ceil(touchRelativeX / starSlotWidth);

      if (nextRating < 1) nextRating = 1;
      if (nextRating > maxStars) nextRating = maxStars;

      const changed = nextRating !== ratingRef.current;
      if (changed) {
        ratingRef.current = nextRating;
        onRatingChangeRef.current?.(nextRating);
        animateStar(nextRating - 1);
      } else if (isDirectTap) {
        animateStar(nextRating - 1);
      }
    },
    [maxStars, starSize, spacing, animateStar]
  );

  const measureAndCalculate = useCallback(
    (pageX: number, isDirectTap = false) => {
      if (containerXRef.current !== null) {
        calculateRatingFromTouch(pageX, containerXRef.current, isDirectTap);
      } else {
        containerRef.current?.measure((_fx, _fy, width, _height, px) => {
          if (width > 0) {
            containerXRef.current = px;
            calculateRatingFromTouch(pageX, px, isDirectTap);
          }
        });
      }
    },
    [calculateRatingFromTouch]
  );

  const onLayout = useCallback(() => {
    containerRef.current?.measure((_fx, _fy, width, _height, px) => {
      if (width > 0) {
        containerXRef.current = px;
      }
    });
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabledRef.current,
        onStartShouldSetPanResponderCapture: () => !disabledRef.current,
        onMoveShouldSetPanResponder: () => !disabledRef.current,
        onMoveShouldSetPanResponderCapture: () => !disabledRef.current,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          measureAndCalculate(evt.nativeEvent.pageX, true);
        },
        onPanResponderMove: (evt) => {
          if (containerXRef.current !== null) {
            calculateRatingFromTouch(evt.nativeEvent.pageX, containerXRef.current, false);
          } else {
            measureAndCalculate(evt.nativeEvent.pageX, false);
          }
        },
        onPanResponderRelease: (evt) => {
          if (containerXRef.current !== null) {
            calculateRatingFromTouch(evt.nativeEvent.pageX, containerXRef.current, false);
          }
        },
      }),
    [calculateRatingFromTouch, measureAndCalculate]
  );

  return (
    <View
      ref={containerRef}
      onLayout={onLayout}
      {...panResponder.panHandlers}
      style={[styles.container, { gap: spacing }, style]}
      collapsable={false}
    >
      {Array.from({ length: maxStars }).map((_, index) => {
        const starNumber = index + 1;
        const isFilled = starNumber <= rating;
        const scale = scales[index] || new Animated.Value(1);

        return (
          <Animated.View
            key={starNumber}
            style={[
              styles.starWrapper,
              {
                transform: [{ scale }],
              },
            ]}
          >
            <Image
              source={require('@assets/images/common/starIcon.png')}
              style={[
                styles.starIcon,
                {
                  width: starSize,
                  height: starSize,
                  tintColor: isFilled
                    ? colors.ratingStarFilled || colors.starYellow || '#FFC107'
                    : colors.ratingStarEmpty || colors.border || '#E5E7EB',
                },
              ]}
              resizeMode="contain"
            />
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingRight: 50,
    borderRadius: 6,
  },
  starWrapper: {
    padding: horizontalScale(2),
  },
  starIcon: {
    width: horizontalScale(32),
    height: horizontalScale(32),
  },
});

export default StarRatingView;
