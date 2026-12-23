import React, { useRef, useEffect, useState } from 'react';
import { View, Image, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import FastImage from 'react-native-fast-image';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import strings from '@constants/strings';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import { formatReviewDate, formatReviewDateTime } from '@utils/dateUtils';
import StarRow from './StarRow';
import { ContractorSubmittedReviewItem } from '../types';

interface ContractorSubmittedReviewCardProps {
  item: ContractorSubmittedReviewItem;
  index?: number;
  onEdit?: (item: ContractorSubmittedReviewItem) => void;
}

const ContractorSubmittedReviewCard: React.FC<ContractorSubmittedReviewCardProps> = ({
  item,
  index = 0,
}) => {
  const rating = Number(item.rating ?? 5);
  const isHireAgain = item.workAgainStatus === 'yes' || item.badgeStatus === 'would_hire_again';
  const isNo = item.workAgainStatus === 'no' || item.badgeStatus === 'would_not_hire_again';

  // Order: Communication, Payment, Cooperation, followed by Professionalism, Requirements, Satisfaction below Cooperation
  const orderKeys = [
    'communication',
    'payment',
    'cooperation',
    'professional',
    'requirement',
    'clarity',
    'satisfaction',
  ];
  const displayRatings: typeof item.ratings = [];

  orderKeys.forEach((key) => {
    const match = item.ratings.find((c) =>
      (c.label || '').toLowerCase().includes(key)
    );
    if (match && !displayRatings.includes(match)) {
      displayRatings.push(match);
    }
  });

  item.ratings.forEach((cat) => {
    if (!displayRatings.includes(cat)) {
      displayRatings.push(cat);
    }
  });

  const [isExpanded, setIsExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(
    () => (item.reviewText || '').length > 130
  );
  const [imageError, setImageError] = useState(false);
  const hasValidAvatar =
    !imageError &&
    Boolean(item.avatarUrl && typeof item.avatarUrl === 'string' && item.avatarUrl.trim().length > 0);

  const displayDate = item.createdAt
    ? formatReviewDateTime(item.createdAt)
    : item.date
    ? formatReviewDate(item.date) || item.date
    : '';

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        delay: index * 70,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        delay: index * 70,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim, index]);

  return (
    <Animated.View
      style={[
        styles.card,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Header: User Info, Date, Rating */}
      <View style={styles.header}>
        <View style={styles.userRow}>
          <FastImage
            source={
              hasValidAvatar
                ? { uri: item.avatarUrl!.trim(), priority: FastImage.priority.normal }
                : require('@assets/images/common/dummyUser.png')
            }
            style={styles.avatar}
            resizeMode={FastImage.resizeMode.cover}
            onError={() => setImageError(true)}
          />
          <View style={styles.nameBlock}>
            <AppText style={styles.userName} numberOfLines={1}>{item.clientName}</AppText>
            {Boolean(item.jobTitle || item.clientRole) && (
              <AppText style={styles.roleText} numberOfLines={1}>
                {item.jobTitle || item.clientRole}
              </AppText>
            )}
          </View>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.dateRow}>
            <Image
              source={require('@assets/images/common/calander.png')}
              style={styles.calIcon}
              resizeMode="contain"
            />
            <AppText style={styles.dateText}>{displayDate}</AppText>
          </View>
          <View style={styles.ratingBadge}>
            <AppText style={styles.ratingNum}>{rating.toFixed(1)}</AppText>
            <StarRow
              rating={rating}
              starSize={horizontalScale(13)}
              spacing={horizontalScale(2)}
            />
          </View>
        </View>
      </View>

      {/* Header Divider Line */}
      <View style={styles.headerDivider} />

      {/* Ratings Single Line List */}
      <View style={styles.ratingsSection}>
        <AppText style={styles.sectionTitle}>{strings.feedbackRating.ratingsTitle}</AppText>
        <View style={styles.ratingsList}>
          {displayRatings.map((cat, i) => (
            <View key={i} style={styles.catRow}>
              <AppText style={styles.catLabel}>{cat.label}</AppText>
              <StarRow
                rating={cat.rating}
                starSize={horizontalScale(12)}
                spacing={horizontalScale(2.5)}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Your Review Box with Read More / Read Less */}
      <View style={styles.reviewBoxContainer}>
        <AppText style={styles.reviewLabel}>{strings.feedbackRating.yourReview}</AppText>
        <View style={styles.reviewBubble}>
          {/* Hidden text measuring lines */}
          <AppText
            style={[styles.reviewText, styles.hiddenMeasureText]}
            onTextLayout={(e) => {
              if (e.nativeEvent.lines && e.nativeEvent.lines.length > 3) {
                setCanExpand(true);
              }
            }}
          >
            {item.reviewText}
          </AppText>

          <AppText
            style={styles.reviewText}
            numberOfLines={isExpanded ? undefined : 3}
          >
            {item.reviewText}
          </AppText>

          {canExpand && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setIsExpanded((prev) => !prev)}
              style={styles.readMoreBtn}
            >
              <AppText style={styles.readMoreText}>
                {isExpanded ? strings.feedbackRating.readLess : strings.feedbackRating.readMore}
              </AppText>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Bottom Badge */}
      <View style={styles.badgeRow}>
        {isHireAgain ? (
          <View style={[styles.badge, styles.greenBadge]}>
            <Image
              source={require('@assets/images/common/RightGreen.png')}
              style={styles.badgeIcon}
              resizeMode="contain"
            />
            <AppText style={styles.greenText}>{strings.feedbackRating.wouldHireAgain}</AppText>
          </View>
        ) : isNo ? (
          <View style={[styles.badge, styles.redBadge]}>
            <Image
              source={require('@assets/images/common/cancle.png')}
              style={styles.badgeIcon}
              resizeMode="contain"
            />
            <AppText style={styles.redText}>{strings.feedbackRating.wouldNotHireAgain}</AppText>
          </View>
        ) : (
          <View style={[styles.badge, styles.amberBadge]}>
            <Image
              source={require('@assets/images/common/restricted.png')}
              style={styles.badgeIcon}
              resizeMode="contain"
            />
            <AppText style={styles.amberText}>{strings.feedbackRating.maybe}</AppText>
          </View>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    padding: horizontalScale(16),
    borderWidth: 1,
    borderColor: colors.feedbackLightBorder,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: verticalScale(16),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: horizontalScale(8),
  },
  avatar: {
    width: horizontalScale(46),
    height: horizontalScale(46),
    borderRadius: horizontalScale(23),
    backgroundColor: colors.border,
    marginRight: horizontalScale(12),
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  nameBlock: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    fontFamily: fonts.bold,
    fontSize: fontSize(16),
    color: colors.feedbackDarkTitle,
    marginBottom: verticalScale(2),
  },
  roleText: {
    fontFamily: fonts.regular,
    fontSize: fontSize(13),
    color: colors.statusDefault,
  },
  headerRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    flexShrink: 0,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  calIcon: {
    width: horizontalScale(13),
    height: horizontalScale(13),
    tintColor: colors.statusDefault,
    marginRight: horizontalScale(4),
  },
  dateText: {
    fontFamily: fonts.regular,
    fontSize: fontSize(12),
    color: colors.statusDefault,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingNum: {
    fontFamily: fonts.bold,
    fontSize: fontSize(18),
    color: colors.feedbackDarkTitle,
    marginRight: horizontalScale(6),
  },
  headerDivider: {
    height: 1,
    backgroundColor: colors.feedbackLightBorder,
    marginTop: verticalScale(14),
    marginBottom: verticalScale(14),
  },
  ratingsSection: {
    marginBottom: verticalScale(12),
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSize(14),
    color: colors.feedbackDarkTitle,
    marginBottom: verticalScale(8),
  },
  ratingsList: {
    marginTop: verticalScale(2),
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  catLabel: {
    width: horizontalScale(165),
    marginRight: horizontalScale(12),
    fontFamily: fonts.regular,
    fontSize: fontSize(13),
    color: colors.statusDefault,
  },
  reviewBoxContainer: {
    marginTop: verticalScale(4),
    marginBottom: verticalScale(12),
  },
  reviewLabel: {
    fontFamily: fonts.bold,
    fontSize: fontSize(14),
    color: colors.feedbackDarkTitle,
    marginBottom: verticalScale(6),
  },
  reviewBubble: {
    backgroundColor: '#F7F8FA',
    borderRadius: horizontalScale(14),
    padding: horizontalScale(14),
    borderWidth: 1,
    borderColor: '#ECEEF2',
    position: 'relative',
  },
  reviewText: {
    fontFamily: fonts.regular,
    fontSize: fontSize(13.5),
    color: colors.statusDefault,
    lineHeight: verticalScale(20),
  },
  hiddenMeasureText: {
    position: 'absolute',
    opacity: 0,
    zIndex: -1,
    left: horizontalScale(14),
    right: horizontalScale(14),
    top: verticalScale(14),
  },
  readMoreBtn: {
    marginTop: verticalScale(6),
    alignSelf: 'flex-start',
  },
  readMoreText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(12.5),
    color: colors.primary,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: horizontalScale(16),
  },
  greenBadge: {
    backgroundColor: colors.feedbackGreenBg,
  },
  greenText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(12),
    color: colors.feedbackGreenText,
    marginLeft: horizontalScale(5),
  },
  amberBadge: {
    backgroundColor: colors.feedbackAmberBg,
  },
  amberText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(12),
    color: colors.feedbackAmberText,
    marginLeft: horizontalScale(5),
  },
  redBadge: {
    backgroundColor: colors.feedbackRedBg,
  },
  redText: {
    fontFamily: fonts.semiBold,
    fontSize: fontSize(12),
    color: colors.feedbackRedText,
    marginLeft: horizontalScale(5),
  },
  badgeIcon: {
    width: horizontalScale(13),
    height: horizontalScale(13),
  },
});

export default ContractorSubmittedReviewCard;
