import React from 'react';
import { StyleSheet } from 'react-native';

export default function LinearGradient({ colors = [], start = { x: 0.5, y: 0 }, end = { x: 0.5, y: 1 }, locations, style, children, ...props }) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;

  const colorStops = colors.map((c, i) => {
    const loc = locations && locations[i] !== undefined ? `${locations[i] * 100}%` : '';
    return `${c} ${loc}`.trim();
  }).join(', ');

  const backgroundImage = `linear-gradient(${angle}deg, ${colorStops})`;
  
  // Safely flatten React Native array styles so they don't crash the DOM
  const flattenedStyle = StyleSheet.flatten(style) || {};

  return (
    <div style={{ ...flattenedStyle, backgroundImage, display: 'flex' }} {...props}>
      {children}
    </div>
  );
}
