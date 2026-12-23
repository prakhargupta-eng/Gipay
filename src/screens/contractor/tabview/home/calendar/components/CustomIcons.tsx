import React from 'react';
import { View, StyleSheet } from 'react-native';

export const ChevronLeft: React.FC<{ size?: number; color?: string; strokeWidth?: number }> = ({
  size = 20,
  color = '#1C1C1E',
  strokeWidth = 2.2,
}) => {
  const armLength = size * 0.55;
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <View
        style={{
          width: armLength,
          height: armLength,
          borderLeftWidth: strokeWidth,
          borderBottomWidth: strokeWidth,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginLeft: 4,
        }}
      />
    </View>
  );
};

export const ChevronDown: React.FC<{ size?: number; color?: string; strokeWidth?: number }> = ({
  size = 14,
  color = '#6B7280',
  strokeWidth = 2,
}) => {
  const armLength = size * 0.45;
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <View
        style={{
          width: armLength,
          height: armLength,
          borderBottomWidth: strokeWidth,
          borderRightWidth: strokeWidth,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginBottom: 3,
        }}
      />
    </View>
  );
};

export const CalendarOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = '#8E8E93',
}) => {
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      {/* Top hanging rings */}
      <View style={{ flexDirection: 'row', width: size - 3, justifyContent: 'space-around', zIndex: 2 }}>
        <View style={{ width: 2, height: 3, backgroundColor: color, borderRadius: 1 }} />
        <View style={{ width: 2, height: 3, backgroundColor: color, borderRadius: 1 }} />
      </View>
      {/* Calendar body */}
      <View
        style={{
          width: size - 1,
          height: size - 3,
          borderWidth: 1.2,
          borderColor: color,
          borderRadius: 3.5,
          marginTop: -1,
          overflow: 'hidden',
        }}
      >
        {/* Header bar */}
        <View style={{ height: 3, borderBottomWidth: 1, borderColor: color }} />
        {/* Grid dots */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 1.5 }}>
          <View style={{ width: 1.5, height: 1.5, borderRadius: 0.75, backgroundColor: color }} />
          <View style={{ width: 1.5, height: 1.5, borderRadius: 0.75, backgroundColor: color }} />
          <View style={{ width: 1.5, height: 1.5, borderRadius: 0.75, backgroundColor: color }} />
        </View>
      </View>
    </View>
  );
};

export const ClockOutlineIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = '#8E8E93',
}) => {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.2,
        borderColor: color,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Minute hand (pointing up) */}
      <View
        style={{
          position: 'absolute',
          width: 1.2,
          height: size * 0.32,
          backgroundColor: color,
          top: size * 0.18,
          borderRadius: 0.6,
        }}
      />
      {/* Hour hand (pointing right) */}
      <View
        style={{
          position: 'absolute',
          width: size * 0.24,
          height: 1.2,
          backgroundColor: color,
          left: size * 0.46,
          borderRadius: 0.6,
        }}
      />
    </View>
  );
};
