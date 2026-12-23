// src/screens/contractor/tabview/home/discover/DiscoverJobs/components/filterModal/FilterRateSlider.tsx

import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
} from 'react-native';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import styles from './styles';

interface FilterRateSliderProps {
  minRate: number;
  maxRate: number;
  onChangeRate: (min: number, max: number) => void;
}

export const MIN_RATE_LIMIT = 0;
export const MAX_RATE_LIMIT = 100;
export const DEFAULT_MIN_RATE = 0;
export const DEFAULT_MAX_RATE = 20;
export const RATE_TICKS = [0, 20, 40, 60, 80, 100];
const RATE_RANGE = MAX_RATE_LIMIT - MIN_RATE_LIMIT;
const THUMB_TOUCH_SIZE = 28;
const THUMB_OFFSET = THUMB_TOUCH_SIZE / 2; // 14
const MIN_RATE_DIFF = 10;

export const FilterRateSlider: React.FC<FilterRateSliderProps> = ({
  minRate,
  maxRate,
  onChangeRate,
}) => {
  const [sliderWidth, setSliderWidth] = useState(0);
  const [activeThumb, setActiveThumb] = useState<'low' | 'high' | null>(null);

  const minRateRef = useRef(minRate);
  minRateRef.current = minRate;
  const maxRateRef = useRef(maxRate);
  maxRateRef.current = maxRate;

  const onChangeRateRef = useRef(onChangeRate);
  onChangeRateRef.current = onChangeRate;

  const usableWidth = Math.max(0, sliderWidth - THUMB_TOUCH_SIZE);
  const usableWidthRef = useRef(usableWidth);
  usableWidthRef.current = usableWidth;

  const startLowPos = useRef(0);
  const startHighPos = useRef(0);

  const lowPos = usableWidth > 0 ? ((minRate - MIN_RATE_LIMIT) / RATE_RANGE) * usableWidth : 0;
  const highPos = usableWidth > 0 ? ((maxRate - MIN_RATE_LIMIT) / RATE_RANGE) * usableWidth : usableWidth;

  // PanResponder for Low Thumb
  const lowPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: () => true,
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
        onPanResponderGrant: () => {
          setActiveThumb('low');
          const currentWidth = usableWidthRef.current;
          if (currentWidth > 0) {
            startLowPos.current =
              ((minRateRef.current - MIN_RATE_LIMIT) / RATE_RANGE) * currentWidth;
          }
        },
        onPanResponderMove: (_: GestureResponderEvent, gestureState: PanResponderGestureState) => {
          const currentWidth = usableWidthRef.current;
          if (currentWidth <= 0) return;
          const targetX = startLowPos.current + gestureState.dx;
          const clampedX = Math.max(0, Math.min(currentWidth, targetX));
          const ratio = clampedX / currentWidth;
          const rawVal = MIN_RATE_LIMIT + ratio * RATE_RANGE;
          const snapped = Math.round(rawVal / 5) * 5;
          const maxAllowed = Math.max(MIN_RATE_LIMIT, maxRateRef.current - MIN_RATE_DIFF);
          const newRate = Math.max(MIN_RATE_LIMIT, Math.min(maxAllowed, snapped));
          onChangeRateRef.current(newRate, maxRateRef.current);
        },
        onPanResponderRelease: () => {
          setActiveThumb(null);
        },
        onPanResponderTerminate: () => {
          setActiveThumb(null);
        },
      }),
    []
  );

  // PanResponder for High Thumb
  const highPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: () => true,
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
        onPanResponderGrant: () => {
          setActiveThumb('high');
          const currentWidth = usableWidthRef.current;
          if (currentWidth > 0) {
            startHighPos.current =
              ((maxRateRef.current - MIN_RATE_LIMIT) / RATE_RANGE) * currentWidth;
          }
        },
        onPanResponderMove: (_: GestureResponderEvent, gestureState: PanResponderGestureState) => {
          const currentWidth = usableWidthRef.current;
          if (currentWidth <= 0) return;
          const targetX = startHighPos.current + gestureState.dx;
          const clampedX = Math.max(0, Math.min(currentWidth, targetX));
          const ratio = clampedX / currentWidth;
          const rawVal = MIN_RATE_LIMIT + ratio * RATE_RANGE;
          const snapped = Math.round(rawVal / 5) * 5;
          const minAllowed = Math.min(MAX_RATE_LIMIT, minRateRef.current + MIN_RATE_DIFF);
          const newRate = Math.max(minAllowed, Math.min(MAX_RATE_LIMIT, snapped));
          onChangeRateRef.current(minRateRef.current, newRate);
        },
        onPanResponderRelease: () => {
          setActiveThumb(null);
        },
        onPanResponderTerminate: () => {
          setActiveThumb(null);
        },
      }),
    []
  );

  const handleTrackTouch = (event: GestureResponderEvent) => {
    const currentWidth = usableWidthRef.current;
    if (currentWidth <= 0) return;
    const touchX = event.nativeEvent.locationX;
    const clampedX = Math.max(0, Math.min(currentWidth, touchX));
    const ratio = clampedX / currentWidth;
    const rawVal = MIN_RATE_LIMIT + ratio * RATE_RANGE;
    const touchedRate = Math.round(rawVal / 5) * 5;

    const distToMin = Math.abs(touchedRate - minRate);
    const distToMax = Math.abs(touchedRate - maxRate);

    if (distToMin <= distToMax) {
      const maxAllowed = Math.max(MIN_RATE_LIMIT, maxRate - MIN_RATE_DIFF);
      onChangeRate(Math.min(touchedRate, maxAllowed), maxRate);
    } else {
      const minAllowed = Math.min(MAX_RATE_LIMIT, minRate + MIN_RATE_DIFF);
      onChangeRate(minRate, Math.max(touchedRate, minAllowed));
    }
  };

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeaderRow}>
        <AppText style={styles.sectionLabel}>{strings.auth.contractor.discover.selectHourlyRateRange}</AppText>
        <AppText style={styles.rateRangeValueText}>
          {strings.auth.contractor.discover.rateRange(minRate, maxRate)}
        </AppText>
      </View>

      {/* Range Slider Container */}
      <View
        style={styles.sliderContainer}
        onLayout={(e) => {
          const width = e.nativeEvent.layout.width;
          if (width > 0) setSliderWidth(width);
        }}
      >
        {/* Track Background & Active Track */}
        <TouchableWithoutFeedback onPress={handleTrackTouch}>
          <View style={styles.sliderTrackWrapper}>
            <View style={styles.sliderTrackBackground} />
            <View
              style={[
                styles.sliderActiveTrack,
                {
                  left: lowPos,
                  width: Math.max(0, highPos - lowPos),
                },
              ]}
            />
          </View>
        </TouchableWithoutFeedback>

        {/* Low Thumb */}
        <View
          style={[
            styles.thumbTouchTarget,
            {
              left: lowPos,
              zIndex: activeThumb === 'low' ? 30 : 20,
            },
          ]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          {...lowPanResponder.panHandlers}
        >
          <View style={styles.thumb} />
        </View>

        {/* High Thumb */}
        <View
          style={[
            styles.thumbTouchTarget,
            {
              left: highPos,
              zIndex: activeThumb === 'high' ? 30 : 20,
            },
          ]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          {...highPanResponder.panHandlers}
        >
          <View style={styles.thumb} />
        </View>
      </View>

      {/* Ticks and scale labels */}
      <View style={styles.tickLabelsRow}>
        {sliderWidth > 0 &&
          RATE_TICKS.map((tick) => {
            const tickCenter =
              THUMB_OFFSET + ((tick - MIN_RATE_LIMIT) / RATE_RANGE) * usableWidth;
            return (
              <TouchableOpacity
                key={tick}
                onPress={() => {
                  const distLow = Math.abs(tick - minRate);
                  const distHigh = Math.abs(tick - maxRate);
                  if (distLow <= distHigh) {
                    const maxAllowed = Math.max(MIN_RATE_LIMIT, maxRate - MIN_RATE_DIFF);
                    onChangeRate(Math.min(tick, maxAllowed), maxRate);
                  } else {
                    const minAllowed = Math.min(MAX_RATE_LIMIT, minRate + MIN_RATE_DIFF);
                    onChangeRate(minRate, Math.max(tick, minAllowed));
                  }
                }}
                activeOpacity={0.7}
                style={[
                  styles.tickItem,
                  {
                    position: 'absolute',
                    left: tickCenter - 25,
                    width: 50,
                  },
                ]}
              >
                <View style={styles.tickMark} />
                <AppText style={styles.tickText}>
                  {tick === 100 ? '$100+' : `$${tick}`}
                </AppText>
              </TouchableOpacity>
            );
          })}
      </View>
    </View>
  );
};

export default FilterRateSlider;
