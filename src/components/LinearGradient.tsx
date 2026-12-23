import React, { useState } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, Platform, LayoutChangeEvent } from 'react-native';
import Svg, { Defs, LinearGradient as SVGLinearGradient, Stop, Rect } from 'react-native-svg';

interface LinearGradientProps {
  colors: string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  locations?: number[];
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

const LinearGradient: React.FC<LinearGradientProps> = ({
  colors,
  start = { x: 0, y: 0 },
  end = { x: 0, y: 1 },
  locations,
  style,
  children,
}) => {
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  // Safe check for colors array
  if (!colors || colors.length === 0) {
    colors = ['#transparent', '#transparent'];
  } else if (colors.length === 1) {
    colors = [colors[0], colors[0]];
  }

  if (Platform.OS === 'web') {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;

    const colorStops = colors.map((c, index) => {
      const loc = locations && locations[index] !== undefined
        ? `${locations[index] * 100}%`
        : `${(index / (colors.length - 1)) * 100}%`;
      return `${c} ${loc}`.trim();
    }).join(', ');

    const backgroundImage = `linear-gradient(${angle}deg, ${colorStops})`;
    const flattenedStyle = StyleSheet.flatten([styles.container, style]) || {};

    return (
      <div style={{ ...(flattenedStyle as any), backgroundImage, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    );
  }

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (Math.round(width) !== Math.round(dimensions.width) || Math.round(height) !== Math.round(dimensions.height)) {
      setDimensions({ width, height });
    }
  };

  return (
    <View style={[styles.container, style]} onLayout={handleLayout}>
      <View style={StyleSheet.absoluteFill}>
        {dimensions.width > 0 && dimensions.height > 0 && (
          <Svg
            key={`grad-${Math.round(dimensions.width)}-${Math.round(dimensions.height)}`}
            width="100%"
            height="100%"
          >
            <Defs>
              <SVGLinearGradient
                id={`svg-linear-grad-${Math.round(dimensions.width)}`}
                x1={`${start.x * 100}%`}
                y1={`${start.y * 100}%`}
                x2={`${end.x * 100}%`}
                y2={`${end.y * 100}%`}
              >
                {colors.map((color, index) => {
                  const offset = locations && locations[index] !== undefined
                    ? `${locations[index] * 100}%`
                    : `${(index / (colors.length - 1)) * 100}%`;
                  return (
                    <Stop
                      key={index}
                      offset={offset}
                      stopColor={color}
                    />
                  );
                })}
              </SVGLinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#svg-linear-grad-${Math.round(dimensions.width)})`} />
          </Svg>
        )}
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});

export default LinearGradient;
