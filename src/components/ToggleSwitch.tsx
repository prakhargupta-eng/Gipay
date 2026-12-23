import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Platform,
  useWindowDimensions,
  TextStyle,
  ViewStyle,
} from 'react-native';
import fonts from '@assets/Fonts';
import { verticalScale, fontSize } from '@styles/mixins';
import colors from '@styles/colors';
import AppText from '@components/AppText';

const ToggleSwitch = ({
  options,
  onSelect,
  textStyle,
  sliderStyle,
  activeTextStyle,
  wrapperStyle,
  containerStyle,
  initialOption,
}: {
  options: string[];
  onSelect: (value: string) => void;
  textStyle?: TextStyle;
  sliderStyle?: ViewStyle;
  containerStyle?: ViewStyle;
  activeTextStyle?: TextStyle;
  wrapperStyle?: ViewStyle;
  initialOption?: string;
}) => {
  const { width } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);

  // Fallback initial width before onLayout fires
  const fallbackWidth = width - 40;
  const effectiveWidth = measuredWidth > 0 ? measuredWidth : fallbackWidth;
  const segmentWidth = options.length > 0 ? effectiveWidth / options.length : effectiveWidth;

  const initialIndex = initialOption ? options.indexOf(initialOption) : 0;
  const [active, setActive] = useState(initialOption || options[0]);
  const translateX = useRef(
    new Animated.Value((initialIndex === -1 ? 0 : initialIndex) * segmentWidth)
  ).current;

  // Sync state when initialOption prop changes externally
  useEffect(() => {
    if (initialOption && initialOption !== active) {
      setActive(initialOption);
    }
  }, [initialOption]);

  // Animate whenever active option or segmentWidth changes
  useEffect(() => {
    const index = options.indexOf(active);
    const targetX = (index === -1 ? 0 : index) * segmentWidth;
    Animated.spring(translateX, {
      toValue: targetX,
      useNativeDriver: Platform.OS !== 'web',
      bounciness: 0,
    }).start();
  }, [active, segmentWidth]);

  const toggle = (value: string) => {
    setActive(value);
    onSelect(value);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[styles.wrapper, wrapperStyle]}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0 && Math.abs(w - measuredWidth) > 0.5) {
            setMeasuredWidth(w);
          }
        }}
      >
        <Animated.View
          style={[
            styles.slider,
            sliderStyle,
            {
              width: segmentWidth,
              transform: [{ translateX }],
            },
          ]}
        />

        {options.map((item) => {
          const isActive = active === item;
          return (
            <TouchableOpacity
              key={item}
              style={styles.button}
              activeOpacity={0.8}
              onPress={() => toggle(item)}
            >
              <AppText
                style={[
                  styles.text,
                  textStyle,
                  isActive && styles.activeText,
                  isActive && activeTextStyle,
                ]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default ToggleSwitch;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: verticalScale(16),
    width: '100%',
  },
  wrapper: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.white,
    borderRadius: verticalScale(30),
    overflow: 'hidden',
    height: verticalScale(48),
    backgroundColor: 'transparent',
    position: 'relative',
    width: '100%',
  },
  slider: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: verticalScale(27),
    zIndex: 1,
    elevation: 1,
  },
  button: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    elevation: 2,
    paddingHorizontal: 4,
  },
  text: {
    color: '#FFFFFF',
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    textAlign: 'center',
  },
  activeText: {
    color: '#000000',
    fontFamily: fonts.semiBold,
  },
});