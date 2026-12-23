import React from 'react';
import { View } from 'react-native';

export default function LottieView({ style, children }) {
  // Return a safe React Native View instead of trying to render native animations on the web
  return <View style={style}>{children}</View>;
}
