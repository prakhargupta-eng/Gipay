import React from 'react';
import { View } from 'react-native';

export default function MockComponent(props) {
  // Extract style and children, ignore other custom props that would pollute the DOM
  return <View style={props.style}>{props.children}</View>;
}
export const GooglePlacesAutocomplete = MockComponent;
export const BlurView = MockComponent;
export const VibrancyView = MockComponent;
export const Camera = MockComponent;
export const CameraType = { Front: 'front', Back: 'back' };
