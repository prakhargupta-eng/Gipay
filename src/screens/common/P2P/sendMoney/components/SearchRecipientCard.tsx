// src/screens/common/QRCode/sendMoney/components/SearchRecipientCard.tsx

import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import AppText from '@components/AppText';
import { P2PUser } from '@config/p2pService';
import styles from './styles';

interface SearchRecipientCardProps {
  user: P2PUser;
  onPress: () => void;
}

const getInitials = (name?: string) => {
  if (!name) return 'GP';
  const parts = name.trim().split(' ');
  if (parts.length > 1) {
    return (parts[0][0] + (parts.at(-1)?.[0] ?? '')).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

export const SearchRecipientCard: React.FC<SearchRecipientCardProps> = ({
  user,
  onPress,
}) => {
  const [imageError, setImageError] = useState(false);
  const profileImage = user.avatar || (user as any).profileImage || (user as any).image;

  const roleText = user.role || (user as any).userType || '';
  const gigpayId =
    user.gigpayId ||
    (user.tag ? (user.tag.startsWith('@') ? user.tag.slice(1) : user.tag) : '');

  const subtitle =
    roleText && gigpayId
      ? `${roleText}  |  ${gigpayId}`
      : roleText || gigpayId || '';

  return (
    <TouchableOpacity
      style={styles.recipientCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Avatar in squarish rounded box matching UI */}
      <View style={styles.avatarContainer}>
        {profileImage && !imageError ? (
          <Image
            source={{ uri: profileImage }}
            style={styles.avatarImage}
            onError={() => setImageError(true)}
          />
        ) : (
          <AppText style={styles.avatarText} numberOfLines={1}>
            {getInitials(user.name)}
          </AppText>
        )}
      </View>

      {/* Center Details: Top side Name, Below side Role | GigPay ID */}
      <View style={styles.metaCol}>
        <AppText style={styles.nameTitle} numberOfLines={1} ellipsizeMode="tail">
          {user.name}
        </AppText>
        {!!subtitle && (
          <View style={styles.subtitleRow}>
            <AppText
              style={styles.subtitleText}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {subtitle}
            </AppText>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default SearchRecipientCard;
