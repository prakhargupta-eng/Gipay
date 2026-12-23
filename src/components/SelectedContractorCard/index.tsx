import React from 'react';
import { View, StyleSheet, Image, StyleProp, ViewStyle } from 'react-native';
import FastImage from 'react-native-fast-image';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

export interface SelectedContractorCardProps {
  profileImage?: string;
  name?: string;
  role?: string;
  hourlyRateText?: string;
  dateRangeText?: string;
  timeRangeText?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export const SelectedContractorCard: React.FC<SelectedContractorCardProps> = ({
  profileImage,
  name,
  role,
  hourlyRateText,
  dateRangeText,
  timeRangeText,
  containerStyle,
}) => {
  return (
    <View style={[styles.card, containerStyle]}>
      {/* Top Header: Avatar + Name & Role */}
      <View style={styles.headerRow}>
        <FastImage
          source={
            profileImage
              ? { uri: profileImage }
              : require('@assets/images/common/dummyUser.png')
          }
          style={styles.avatar}
          resizeMode={FastImage.resizeMode.cover}
        />
        <View style={styles.nameRoleCol}>
          {!!name && (
            <AppText style={styles.nameText} numberOfLines={1}>
              {name}
            </AppText>
          )}
          {!!role && (
            <AppText style={styles.roleText} numberOfLines={1}>
              {role}
            </AppText>
          )}
        </View>
      </View>

      {/* Row 1: Hourly Rate */}
      {!!hourlyRateText && (
        <View style={styles.rateRow}>
          <Image
            source={require('@assets/images/common/doller.png')}
            style={styles.metaIcon}
            resizeMode="contain"
          />
          <AppText style={styles.metaText}>{hourlyRateText}</AppText>
        </View>
      )}

      {/* Row 2: Date Range & Time Range side by side */}
      {(!!dateRangeText || !!timeRangeText) && (
        <View style={styles.dateTimeRow}>
          {!!dateRangeText && (
            <View style={styles.metaItem}>
              <Image
                source={require('@assets/images/common/calanderGray.png')}
                style={styles.metaIcon}
                resizeMode="contain"
              />
              <AppText style={styles.metaText}>{dateRangeText}</AppText>
            </View>
          )}

          {!!timeRangeText && (
            <View style={[styles.metaItem, !!dateRangeText && styles.timeItem]}>
              <Image
                source={require('@assets/images/common/clockGray.png')}
                style={styles.metaIcon}
                resizeMode="contain"
              />
              <AppText style={styles.metaText}>{timeRangeText}</AppText>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(24),
    borderWidth: 1,
    borderColor: colors.ratingBorder || '#ECECED',
    paddingHorizontal: horizontalScale(18),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(18),
    marginBottom: verticalScale(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(14),
  },
  avatar: {
    width: horizontalScale(56),
    height: horizontalScale(56),
    borderRadius: horizontalScale(28),
    marginRight: horizontalScale(14),
    backgroundColor: '#F3F4F6',
  },
  nameRoleCol: {
    flex: 1,
    justifyContent: 'center',
  },
  nameText: {
    fontSize: fontSize(18),
    fontFamily: fonts.bold,
    color: colors.ratingCardTextDark || '#1C1C1E',
  },
  roleText: {
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: colors.ratingLabelGray || '#8E8E93',
    marginTop: verticalScale(3),
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeItem: {
    marginLeft: horizontalScale(18),
  },
  metaIcon: {
    width: horizontalScale(15),
    height: horizontalScale(15),
    tintColor: colors.ratingLabelGray || '#8E8E93',
    marginRight: horizontalScale(6),
  },
  metaText: {
    fontSize: fontSize(13),
    fontFamily: fonts.regular,
    color: colors.ratingLabelGray || '#8E8E93',
  },
});

export default SelectedContractorCard;
