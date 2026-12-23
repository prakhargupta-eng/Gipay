// src/components/GradientHeader.tsx

import React from 'react';
import { StyleSheet, StyleProp, ViewStyle, ImageStyle, TextStyle, View } from 'react-native';
import RNLinearGradient from 'react-native-linear-gradient';
import TopHeader from '@components/TopHeader';
import { horizontalScale, verticalScale } from '@styles/mixins';

const BACK_ROUND_ICON = require('@assets/images/common/backQrcode.png');

export interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  gradientColors?: string[];
  gradientHeight?: number;
  backIconSource?: any;
  backIconStyle?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  rightComponent?: React.ReactNode;
}

const GradientHeader: React.FC<GradientHeaderProps> = ({
  title,
  subtitle,
  onBack,
  gradientColors = ['#DBFBEA', 'rgba(219, 251, 234, 0)'],
  gradientHeight = verticalScale(189),
  backIconSource = BACK_ROUND_ICON,
  backIconStyle,
  containerStyle,
  titleStyle,
  rightComponent,
}) => {
  return (
    <View style={styles.headerWrapper}>
      <RNLinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.topGradient, { height: gradientHeight }]}
        pointerEvents="none"
      />
      <TopHeader
        title={title}
        subtitle={subtitle}
        onBack={onBack}
        backgroundColor="transparent"
        backIconSource={backIconSource}
        backIconStyle={[styles.defaultBackIcon, backIconStyle]}
        containerStyle={containerStyle}
        titleStyle={titleStyle}
        rightComponent={rightComponent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  headerWrapper: {
    position: 'relative',
    width: '100%',
    zIndex: 10,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  defaultBackIcon: {
    width: horizontalScale(42),
    height: horizontalScale(42),
  },
});

export default GradientHeader;
