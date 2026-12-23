import React from 'react';
import { View } from 'react-native';

export const SafeAreaProvider = ({ children, style }) => <View style={[{ flex: 1 }, style]}>{children}</View>;
export const SafeAreaView = ({ children, style, edges }) => <View style={[{ flex: 1 }, style]}>{children}</View>;
export const useSafeAreaInsets = () => ({ top: 0, right: 0, bottom: 0, left: 0 });
export const SafeAreaInsetsContext = React.createContext({ top: 0, right: 0, bottom: 0, left: 0 });
export const useSafeAreaFrame = () => ({ x: 0, y: 0, width: 0, height: 0 });
export const initialWindowMetrics = null;
