import React from 'react';
import { View, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { itemStyles as styles } from '../styles';
import { getFileIcon } from '@utils/fileUtils';
import AppText from '@components/AppText';
import moment from 'moment-timezone';
import colors from '@styles/colors';

import strings from '@constants/strings';

export type CertificateStatus = 'valid' | 'expiring_soon' | 'expired';

interface CertificationItemProps {
    name: string;
    url?: string;
    onPress: () => void;
    onEdit?: () => void;
    isLoading?: boolean;
    expiryDate?: string;
    status?: string;
    isExpired?: boolean;
    isExpiringSoon?: boolean;
    isActive?: boolean;
}

export const getCertificateStatus = (
    expiryDate?: string | Date,
    explicitStatus?: string,
    isExpired?: boolean,
    isExpiringSoon?: boolean,
    isActive?: boolean
): CertificateStatus => {
    // 1. Direct API boolean flags
    if (isExpired === true) return 'expired';
    if (isExpiringSoon === true) return 'expiring_soon';
    if (isActive === false) return 'expired';

    // 2. Direct API status string
    if (explicitStatus && typeof explicitStatus === 'string' && explicitStatus.trim()) {
        const s = explicitStatus.trim().toLowerCase();
        if (s === 'expired' || s.includes('expired')) return 'expired';
        if (
            s === 'expiring_soon' ||
            s === 'expiring soon' ||
            s === 'expiringsoon' ||
            s.includes('expiring')
        ) {
            return 'expiring_soon';
        }
        if (s === 'valid' || s === 'approved' || s === 'active') return 'valid';
    }

    if (isActive === true) return 'valid';

    // 3. Fallback only if no API status provided
    if (!expiryDate) return 'valid';

    const expMoment = moment(expiryDate).local();
    if (!expMoment.isValid()) return 'valid';

    const now = moment();
    if (expMoment.isBefore(now)) {
        return 'expired';
    }

    return 'valid';
};

const formatExpiryDate = (dateStr?: string | Date): string => {
    if (!dateStr) return '';
    const m = moment(dateStr).local();
    if (m.isValid()) {
        return m.format('DD MMM YYYY');
    }
    return String(dateStr);
};

const CertificationItem: React.FC<CertificationItemProps> = ({
    name,
    url,
    onPress,
    onEdit,
    isLoading = false,
    expiryDate,
    status,
    isExpired,
    isExpiringSoon,
    isActive,
}) => {
    const certStatus = getCertificateStatus(expiryDate, status, isExpired, isExpiringSoon, isActive);
    const certStrings = strings.auth.contractor.certifications;

    const getBadgeConfig = () => {
        switch (certStatus) {
            case 'expired':
                return {
                    label: certStrings.expired,
                    badgeStyle: styles.badgeExpired,
                    textStyle: styles.badgeTextExpired,
                };
            case 'expiring_soon':
                return {
                    label: certStrings.expiringSoon,
                    badgeStyle: styles.badgeExpiringSoon,
                    textStyle: styles.badgeTextExpiringSoon,
                };
            case 'valid':
            default:
                return {
                    label: certStrings.valid,
                    badgeStyle: styles.badgeValid,
                    textStyle: styles.badgeTextValid,
                };
        }
    };

    const badgeConfig = getBadgeConfig();

    return (
        <TouchableOpacity 
            style={styles.card} 
            onPress={onPress} 
            activeOpacity={0.7}
        >
            <View style={styles.iconContainer}>
                <Image
                    source={getFileIcon(url)}
                    style={styles.certIcon}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.detailsContainer}>
                <AppText style={styles.name} numberOfLines={1} ellipsizeMode="tail">
                    {name}
                </AppText>
                {!!expiryDate && (
                    <AppText style={styles.expiryDateText} numberOfLines={1} ellipsizeMode="tail">
                        {certStrings.expires(formatExpiryDate(expiryDate))}
                    </AppText>
                )}
            </View>

            <View style={styles.rightActionContainer}>
                <View style={[styles.statusBadge, badgeConfig.badgeStyle]}>
                    <AppText style={[styles.statusText, badgeConfig.textStyle]} numberOfLines={1} ellipsizeMode="tail">
                        {badgeConfig.label}
                    </AppText>
                </View>

                {onEdit && certStatus === 'expired' && (
                    <TouchableOpacity 
                        onPress={onEdit} 
                        style={styles.editButton}
                        disabled={isLoading}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        {isLoading ? (
                            <ActivityIndicator size="small" color={colors.primary} />
                        ) : (
                            <Image
                                source={require('@assets/images/common/editPencil.png')}
                                style={styles.editIcon}
                                resizeMode="contain"
                            />
                        )}
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default CertificationItem;
