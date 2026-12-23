import React from 'react';
import { View } from 'react-native';

export const Marker = ({ style, children }) => <View style={style}>{children}</View>;
export const PROVIDER_GOOGLE = 'google';
export default function MapView({ style, children }) {
  return <View style={style}>{children}</View>;
}
