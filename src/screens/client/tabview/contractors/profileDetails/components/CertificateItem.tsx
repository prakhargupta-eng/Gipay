import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import AppText from '@components/AppText';
import { getFileIcon } from '@utils/fileUtils';
import moment from 'moment-timezone';
import strings from '@constants/strings';
import styles from '../styles';

export interface CertificateItemProps {
  name: string;
  url?: string | null;
  expiryDate?: string | Date;
  status?: string;
  onPress: () => void;
}

const formatExpiryDate = (dateStr?: string | Date): string => {
  if (!dateStr) return '';
  const m = moment(dateStr).local();
  if (m.isValid()) {
    return m.format('DD MMM YYYY');
  }
  return String(dateStr);
};

export const getBadgeConfigForStatus = (status?: string) => {
  const certStrings = strings.auth.contractor.certifications;
  if (!status || typeof status !== 'string' || !status.trim()) {
    return {
      label: certStrings.valid || 'Valid',
      badgeStyle: styles.badgeValid,
      textStyle: styles.badgeTextValid,
    };
  }

  const s = status.trim().toLowerCase();

  if (s === 'expired' || s.includes('expired')) {
    return {
      label: certStrings.expired || 'Expired',
      badgeStyle: styles.badgeExpired,
      textStyle: styles.badgeTextExpired,
    };
  }

  if (
    s === 'expiring_soon' ||
    s === 'expiring soon' ||
    s === 'expiringsoon' ||
    s.includes('expiring')
  ) {
    return {
      label: certStrings.expiringSoon || 'Expiring Soon',
      badgeStyle: styles.badgeExpiringSoon,
      textStyle: styles.badgeTextExpiringSoon,
    };
  }

  if (s === 'valid' || s === 'approved' || s === 'active') {
    return {
      label: certStrings.valid || 'Valid',
      badgeStyle: styles.badgeValid,
      textStyle: styles.badgeTextValid,
    };
  }

  if (s === 'rejected') {
    return {
      label: 'Rejected',
      badgeStyle: styles.badgeExpired,
      textStyle: styles.badgeTextExpired,
    };
  }

  if (s === 'pending') {
    return {
      label: 'Pending',
      badgeStyle: styles.badgeExpiringSoon,
      textStyle: styles.badgeTextExpiringSoon,
    };
  }

  // Format any custom status returned by API (e.g. "under_review" -> "Under Review")
  const formattedLabel = status
    .trim()
    .split(/[_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  return {
    label: formattedLabel,
    badgeStyle: styles.badgeValid,
    textStyle: styles.badgeTextValid,
  };
};

const CertificateItem: React.FC<CertificateItemProps> = ({
  name,
  url,
  expiryDate,
  status,
  onPress,
}) => {
  const certStrings = strings.auth.contractor.certifications;
  const badgeConfig = getBadgeConfigForStatus(status);

  return (
    <TouchableOpacity
      style={styles.certCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.certIconContainer}>
        <Image
          source={getFileIcon(url)}
          style={styles.certIcon}
          resizeMode="contain"
        />
      </View>

      <View style={styles.certDetailsContainer}>
        <AppText style={styles.certName} numberOfLines={1} ellipsizeMode="tail">
          {name}
        </AppText>
        {!!expiryDate && (
          <AppText style={styles.certExpiryText} numberOfLines={1} ellipsizeMode="tail">
            {certStrings.expires(formatExpiryDate(expiryDate))}
          </AppText>
        )}
      </View>

      <View style={[styles.certStatusBadge, badgeConfig.badgeStyle]}>
        <AppText
          style={[styles.certStatusText, badgeConfig.textStyle]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {badgeConfig.label}
        </AppText>
      </View>
    </TouchableOpacity>
  );
};

export default CertificateItem;
