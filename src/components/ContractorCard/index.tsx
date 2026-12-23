import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import colors from '@styles/colors';
import strings from '@constants/strings';
import AppText from '@components/AppText';
import DashedDivider from './components/DashedDivider';

export interface Contractor {
  _id?: string;
  id?: string;
  contractorId?: string;
  fullName?: string;
  name?: string;
  jobTitle?: string;
  role?: string;
  workCategory?: string;
  hourlyRate?: number;
  profileImageUrl?: string;
  profilePicture?: string;
  image?: string;
  rating?: number;
  experience?: number;
  reliabilityScore?: number | string;
  ratingsScore?: number | string;
  attendanceScore?: number | string;
  isNew?: boolean;
}

export interface ContractorCardProps {
  item: Contractor;
  onPress: (item: Contractor) => void;
  showCheckbox?: boolean;
  isSelected?: boolean;
  onToggle?: (id: string) => void;
  isNew?: boolean;
}

const ContractorCard: React.FC<ContractorCardProps> = ({
  item,
  onPress,
  showCheckbox = false,
  isSelected = false,
  onToggle,
  isNew: propIsNew,
}) => {
  const profileImageUrl = item.profileImageUrl || item.profilePicture || item.image;
  const profileSource = profileImageUrl && profileImageUrl.trim() !== ''
    ? { uri: profileImageUrl }
    : require('@assets/images/common/dummyUser.png');

  const contractorName = item.fullName || item.name || `${item.fullName || ''} `.trim() || 'N/A';
  const contractorRole = item.jobTitle || item.role || item.workCategory || 'Contractor';
  const ratingValue = item.rating ? item.rating.toFixed(1) : '0.0';

  const reliabilityScore =
    item.reliabilityScore ??
    item.ratingsScore;

  const attendanceScore =
    item.attendanceScore;

  const isNew =
    propIsNew !== undefined
      ? propIsNew
      : Boolean(item.isNew);

  const formattedReliability =
    reliabilityScore !== undefined && reliabilityScore !== null && reliabilityScore !== ''
      ? typeof reliabilityScore === 'number'
        ? `${reliabilityScore}%`
        : `${reliabilityScore}`.includes('%')
        ? reliabilityScore
        : `${reliabilityScore}%`
      : '0%';

  const formattedAttendance =
    attendanceScore !== undefined && attendanceScore !== null && attendanceScore !== ''
      ? typeof attendanceScore === 'number'
        ? `${attendanceScore}%`
        : `${attendanceScore}`.includes('%')
        ? attendanceScore
        : `${attendanceScore}%`
      : '0%';

  return (
    <View style={styles.card}>
      <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={() => onPress(item)}
      >
        <View style={styles.cardHeader}>
          <FastImage source={profileSource} style={styles.profileImg} />
          <View style={[styles.cardMainInfo, { flex: 1, paddingRight: showCheckbox ? 32 : 0 }]}>
            <AppText style={[styles.contractorName, { flexShrink: 1 }]} numberOfLines={1}>
              {contractorName}
            </AppText>
            <View style={styles.roleRatingRow}>
              <AppText style={[styles.contractorRole, { flexShrink: 1 }]} numberOfLines={1}>
                {contractorRole}
              </AppText>
              {ratingValue !== '0.0' ? (
                <>
                  <View style={styles.ratingDivider} />
                  <Image source={require('@assets/images/common/star.png')} style={styles.starIcon} />
                  <AppText style={styles.ratingText}>{ratingValue}</AppText>
                </>
              ) : isNew ? (
                <View style={styles.newTag}>
                  <AppText style={styles.newTagText}>
                    {strings.client.contractors.newTag}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>

          {showCheckbox && onToggle && (
            <TouchableOpacity 
              style={styles.checkboxContainer} 
              onPress={() => onToggle(item.contractorId || item._id || item.id || '')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image 
                source={isSelected 
                  ? require('@assets/images/common/checkMark.png') 
                  : require('@assets/images/common/unCheck.png')} 
                style={styles.checkboxImage} 
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.cardDetailsRow}>
          <View style={styles.detailItem}>
            <Image source={require('@assets/images/common/doller.png')} style={styles.detailIcon} />
            <AppText style={styles.detailText} numberOfLines={1}>
              {strings.client.contractors.hourlyRate(item.hourlyRate || 0)}
            </AppText>
          </View>
          <View style={styles.verticalDivider} />
          <View style={styles.detailItem}>
            <Image source={require('@assets/images/common/userstar.png')} style={styles.detailIcon} />
            <AppText style={styles.detailText} numberOfLines={1}> 
              {strings.client.contractors.experience(item.experience || 0)}
            </AppText>
          </View>
        </View>

        <View style={styles.dashedDividerContainer}>
          <DashedDivider orientation="horizontal" color={colors.contractorCardDashedLine} strokeWidth={1.2} dashArray="4, 4" />
        </View>

        <View style={styles.scoresRow}>
          <View style={[styles.scoreItem, styles.scoreItemLeft]}>
            <AppText style={styles.scoreValue}>{formattedReliability}</AppText>
            <AppText style={styles.scoreLabel}>
              {strings.client.contractors.reliabilityScore}
            </AppText>
          </View>
          <View style={styles.verticalDashedContainer}>
            <DashedDivider orientation="vertical" color={colors.contractorCardDashedLine} strokeWidth={1.2} dashArray="4, 4" />
          </View>
          <View style={[styles.scoreItem, styles.scoreItemRight]}>
            <AppText style={styles.scoreValue}>{formattedAttendance}</AppText>
            <AppText style={styles.scoreLabel}>
              {strings.client.contractors.attendanceScore}
            </AppText>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default ContractorCard;
