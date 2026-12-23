import React from 'react';
import { View, Image, ImageSourcePropType, StyleProp, ViewStyle, ImageStyle } from 'react-native';
import AppText from '@components/AppText';
import styles from '../styles';

export interface InfoRowItemProps {
  icon: ImageSourcePropType;
  label: string;
  value?: string | null;
  isLast?: boolean;
  iconBoxStyle?: StyleProp<ViewStyle>;
  iconStyle?: StyleProp<ImageStyle>;
  resizeMode?: 'contain' | 'cover' | 'stretch' | 'center';
}

const InfoRowItem: React.FC<InfoRowItemProps> = ({
  icon,
  label,
  value,
  isLast = false,
  iconBoxStyle,
  iconStyle,
  resizeMode,
}) => {
  return (
    <View style={[styles.infoRow, isLast && { borderBottomWidth: 0 }]}>
      <View style={[styles.infoIconBox, iconBoxStyle]}>
        <Image
          source={icon}
          style={[styles.infoIcon, iconStyle]}
          resizeMode={resizeMode}
        />
      </View>
      <View style={{ flex: 1 }}>
        <AppText style={styles.infoLabel}>{label}</AppText>
        <AppText style={styles.infoValue}>{value || 'N/A'}</AppText>
      </View>
    </View>
  );
};

export default InfoRowItem;
