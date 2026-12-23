// src/screens/common/QRCode/sendMoney/components/RecipientCard.tsx

import React, { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import strings from '@constants/strings';
import { formatCurrency } from '@utils/currencyUtils';
import { P2PUser } from '@config/p2pService';
import styles from './styles';

interface RecipientCardProps {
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

export const RecipientCard: React.FC<RecipientCardProps> = ({
  user,
  onPress,
}) => {
  const [imageError, setImageError] = useState(false);
  const profileImage = user.avatar || (user as any).profileImage || (user as any).image;

  // Title: Company / Role (or User Name if no company/role)
  const titleText = user.role || (user as any).companyName || user.name || '';

  const personName = user.name || '';
  const timeAgo = user.timeAgo || '';

  const status = (user.status || 'Sent').toLowerCase();
  const isReceived =
    status === 'received' ||
    (user as any).type === 'credit' ||
    (user as any).type === 'received';

  const amount = user.amount !== undefined && user.amount !== null ? user.amount : 0;

  return (
    <TouchableOpacity
      style={styles.recipientCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Avatar in squircle rounded box */}
      <View style={styles.avatarContainer}>
        {profileImage && !imageError ? (
          <Image
            source={{ uri: profileImage }}
            style={styles.avatarImage}
            onError={() => setImageError(true)}
          />
        ) : (
          <AppText style={styles.avatarText} numberOfLines={1}>
            {getInitials(personName || titleText)}
          </AppText>
        )}
      </View>

      {/* Center Details: Role / Company on top, Name | timeAgo below */}
      <View style={styles.metaCol}>
        <AppText style={styles.roleTitle} numberOfLines={1} ellipsizeMode="tail">
          {personName || titleText}
        </AppText>
        <View style={styles.subtitleRow}>
          <AppText
            style={styles.personSubtitle}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {strings.p2p.you}
          </AppText>
          {!!timeAgo && (
            <AppText style={styles.subtitleAgo} numberOfLines={1}>
              {`  |  ${timeAgo}`}
            </AppText>
          )}
        </View>
      </View>

      {/* Right Column: Amount & Status Badge with arrow */}
      <View style={styles.rightCol}>
        <AppText
          style={styles.amountValue}
          numberOfLines={1}
          ellipsizeMode="tail"
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {formatCurrency(amount)}
        </AppText>

        {isReceived ? (
          <View style={[styles.statusBadge, styles.badgeReceived]}>
            <Svg width={10} height={10} viewBox="0 0 12 12" fill="none" style={styles.badgeIcon}>
              <Path
                d="M9.5 2.5L2.5 9.5M2.5 9.5H7.5M2.5 9.5V4.5"
                stroke={colors.p2pReceivedText}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <AppText style={[styles.badgeText, styles.badgeTextReceived]}>
              {strings.p2p.statusReceived}
            </AppText>
          </View>
        ) : (
          <View style={[styles.statusBadge, styles.badgeSent]}>
            <Svg width={10} height={10} viewBox="0 0 12 12" fill="none" style={styles.badgeIcon}>
              <Path
                d="M2.5 9.5L9.5 2.5M9.5 2.5H4.5M9.5 2.5V7.5"
                stroke={colors.p2pSentText}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <AppText style={[styles.badgeText, styles.badgeTextSent]}>
              {strings.p2p.statusSent}
            </AppText>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default RecipientCard;

