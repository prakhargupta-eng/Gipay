import React, { useState } from 'react';
import { View, ViewStyle, StyleProp, LayoutChangeEvent } from 'react-native';
import Svg, { Line } from 'react-native-svg';

interface DashedDividerProps {
  orientation?: 'horizontal' | 'vertical';
  color?: string;
  strokeWidth?: number;
  dashArray?: string;
  style?: StyleProp<ViewStyle>;
}

export const DashedDivider: React.FC<DashedDividerProps> = ({
  orientation = 'horizontal',
  color = '#E5E7EB',
  strokeWidth = 1.2,
  dashArray = '4, 4',
  style,
}) => {
  const [layout, setLayout] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (Math.round(width) !== Math.round(layout.width) || Math.round(height) !== Math.round(layout.height)) {
      setLayout({ width, height });
    }
  };

  if (orientation === 'vertical') {
    return (
      <View
        onLayout={handleLayout}
        style={[{ width: strokeWidth * 2, height: '100%', alignItems: 'center' }, style]}
      >
        <Svg height={layout.height || '100%'} width={strokeWidth * 2}>
          <Line
            x1={strokeWidth}
            y1={0}
            x2={strokeWidth}
            y2={layout.height || '100%'}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
          />
        </Svg>
      </View>
    );
  }

  return (
    <View
      onLayout={handleLayout}
      style={[{ width: '100%', height: strokeWidth * 2, justifyContent: 'center' }, style]}
    >
      <Svg height={strokeWidth * 2} width={layout.width || '100%'}>
        <Line
          x1={0}
          y1={strokeWidth}
          x2={layout.width || '100%'}
          y2={strokeWidth}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={dashArray}
        />
      </Svg>
    </View>
  );
};

export default DashedDivider;
