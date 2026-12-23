import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Platform,
  useWindowDimensions,
  TextStyle,
  ViewStyle
} from 'react-native';
import fonts from '@assets/Fonts';
import { verticalScale, horizontalScale, fontSize } from '@styles/mixins';
import colors from '@styles/colors';
import AppText from '@components/AppText';

interface SegmentedControlProps {
  options: string[];
  onSelect: (value: string) => void;
  initialOption?: string;
  containerStyle?: ViewStyle;
}

const SegmentedControl: React.FC<SegmentedControlProps> = ({
  options,
  onSelect,
  initialOption,
  containerStyle,
}) => {
  const { width } = useWindowDimensions();
  const [active, setActive] = useState(initialOption || options[0]);
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const defaultWidth = width - horizontalScale(40);
  const effectiveWidth = measuredWidth > 0 ? measuredWidth : defaultWidth;
  const segmentWidth = options.length > 0 ? effectiveWidth / options.length : effectiveWidth;

  useEffect(() => {
    if (initialOption && initialOption !== active) {
      setActive(initialOption);
    }
  }, [initialOption]);

  useEffect(() => {
    if (measuredWidth === 0) return;
    const index = options.indexOf(active);
    Animated.spring(translateX, {
      toValue: (index === -1 ? 0 : index) * segmentWidth,
      useNativeDriver: Platform.OS !== 'web',
      bounciness: 0,
    }).start();
  }, [active, measuredWidth, segmentWidth]);

  const handlePress = (option: string) => {
    setActive(option);
    onSelect(option);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={styles.wrapper}
        onLayout={(e) => {
          const rawW = e.nativeEvent.layout.width;
          if (rawW > 0 && Math.abs(rawW - measuredWidth) > 0.5) {
            setMeasuredWidth(rawW);
          }
        }}
      >
        <Animated.View
          style={[
            styles.slider,
            {
              width: segmentWidth,
              transform: [{ translateX }],
            },
          ]}
        />
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            style={styles.button}
            activeOpacity={1}
            onPress={() => handlePress(option)}
          >
            <AppText
              style={[
                styles.text,
                active === option && styles.activeText,
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {option}
            </AppText>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: verticalScale(16),
    width: '100%',
  },
  wrapper: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: horizontalScale(30),
    borderWidth: 1,
    borderColor: '#EFEFEF',
    width: '100%',
    height: verticalScale(48),
    position: 'relative',
    overflow: 'hidden',
  },
  slider: {
    position: 'absolute',
    height: '100%',
    backgroundColor: colors.primary || '#1B00A6',
    borderRadius: horizontalScale(25),
    zIndex: 1,
    elevation: 1,
  },
  button: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    elevation: 2,
  },
  text: {
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: colors.primary,
  },
  activeText: {
    color: '#FFFFFF',
    fontFamily: fonts.regular,
  },
});

export default SegmentedControl;
