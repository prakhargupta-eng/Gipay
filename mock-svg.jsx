import React from 'react';
import { View } from 'react-native';

const createMockComponent = (name) => ({ style, children }) => <View style={style} data-mock={name}>{children}</View>;

export const Svg = createMockComponent('Svg');
export const Path = createMockComponent('Path');
export const Circle = createMockComponent('Circle');
export const Rect = createMockComponent('Rect');
export const Defs = createMockComponent('Defs');
export const Stop = createMockComponent('Stop');
export const LinearGradient = createMockComponent('LinearGradient');
export const G = createMockComponent('G');
export const Text = createMockComponent('Text');
export const TSpan = createMockComponent('TSpan');
export const TextPath = createMockComponent('TextPath');
export const Polygon = createMockComponent('Polygon');
export const Polyline = createMockComponent('Polyline');
export const Line = createMockComponent('Line');
export const Ellipse = createMockComponent('Ellipse');
export const Use = createMockComponent('Use');
export const Symbol = createMockComponent('Symbol');
export const Pattern = createMockComponent('Pattern');
export const Mask = createMockComponent('Mask');
export const ClipPath = createMockComponent('ClipPath');
export const Marker = createMockComponent('Marker');
export const ForeignObject = createMockComponent('ForeignObject');
export const Image = createMockComponent('Image');

export default Svg;
