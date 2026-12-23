import React, { useRef, useEffect, useState } from 'react';
import { View, Image, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import FastImage from 'react-native-fast-image';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import strings from '@constants/strings';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import { getLocalDateTime, formatReviewDate, formatReviewDateTime } from '@utils/dateUtils';
import StarRow from './StarRow';
import { ClientSubmittedReviewItem, RatingCategoryItem } from '../types';

interface ClientSubmittedReviewCardProps {
  item: ClientSubmittedReviewItem;
  index?: number;
  onEdit?: (item: ClientSubmittedReviewItem) => void;
}

const ClientSubmittedReviewCard: React.FC<ClientSubmittedReviewCardProps> = ({
  item,
  index = 0,
  onEdit,
}) => {
  const isYes = item.workAgainStatus === 'yes';
  const isNo = item.workAgainStatus === 'no';

  const [imageError, setImageError] = useState(false);
  const hasValidAvatar =
    !imageError &&
    Boolean(item.avatarUrl && typeof item.avatarUrl === 'string' && item.avatarUrl.trim().length > 0);

  const reviewText = item.comment || (item as any).review || (item as any).feedback || '';
  const [isExpanded, setIsExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(() => reviewText.length > 100);

  const displayRatings: RatingCategoryItem[] =
    item.ratings && item.ratings.length > 0
      ? item.ratings
      : [
          { label: strings.feedbackRating.workQuality, rating: item.subRatings.workQuality },
          { label: strings.feedbackRating.punctuality, rating: item.subRatings.punctuality },
          { label: strings.feedbackRating.communication, rating: item.subRatings.communication },
        ];

  const displayDate = item.createdAt
    ? formatReviewDateTime(item.createdAt)
    : formatReviewDate(item.date) || item.date;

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
      {/* Header: User Info, Date, Edit button */}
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
            <AppText style={styles.userName} numberOfLines={1}>{item.contractorName}</AppText>
            {Boolean(item.jobTitle || item.contractorRole || item.timeAgo) && (
              <AppText style={styles.timeAgo} numberOfLines={1}>
                {item.jobTitle || item.contractorRole || item.timeAgo}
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
        </View>
      </View>

      {/* Review Comment with Read More / Read Less */}
      {reviewText ? (
        <View style={styles.commentWrap}>
          <AppText
            style={[styles.comment, styles.hiddenMeasureText]}
            onTextLayout={(e) => {
              if (e.nativeEvent.lines && e.nativeEvent.lines.length > 3) {
                setCanExpand(true);
              }
            }}
          >
            {reviewText}
          </AppText>
          <AppText
            style={styles.comment}
            numberOfLines={isExpanded ? undefined : 3}
          >
            {reviewText}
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
      ) : null}

      {/* Divider */}
      <View style={styles.headerDivider} />

      {/* All Sub-ratings */}
      <View style={styles.subRatingsSection}>
        {displayRatings.map((cat, idx) => (
          <View key={idx} style={styles.subRatingRow}>
            <AppText style={styles.subRatingLabel}>{cat.label}</AppText>
            <StarRow rating={cat.rating} starSize={horizontalScale(11)} spacing={horizontalScale(2)} />
          </View>
        ))}
      </View>

      {/* Action Box */}
      <View
        style={[
          styles.actionBox,
          isYes
            ? styles.actionBoxGreen
            : isNo
            ? styles.actionBoxRed
            : styles.actionBoxAmber,
        ]}
      >
        <View style={styles.actionLeft}>
          <View
            style={[
              styles.circleIconWrap,
              isYes
                ? styles.circleGreen
                : isNo
                ? styles.circleRed
                : styles.circleAmber,
            ]}
          >
            <Image
              source={
                isNo
                  ? require('@assets/images/common/cancle.png')
                  : require('@assets/images/common/doubleTickIcons.png')
              }
              style={[
                styles.actionIcon,
                isYes
                  ? { tintColor: colors.feedbackGreenIcon }
                  : isNo
                  ? { tintColor: colors.feedbackRedIcon }
                  : { tintColor: colors.feedbackAmberIcon },
              ]}
              resizeMode="contain"
            />
          </View>
          <AppText style={styles.actionPrompt}>
            {strings.feedbackRating.workWithClientAgainQuestion}
          </AppText>
        </View>

        {isYes && (
          <View style={styles.pillGreen}>
            <Image
              source={require('@assets/images/common/RightGreen.png')}
              style={styles.pillIcon}
              resizeMode="contain"
            />
            <AppText style={styles.pillGreenText}>{strings.feedbackRating.yes}</AppText>
          </View>
        )}

        {item.workAgainStatus === 'not_sure' && (
          <View style={styles.pillAmber}>
            <Image
              source={require('@assets/images/common/restricted.png')}
              style={styles.pillIcon}
              resizeMode="contain"
            />
            <AppText style={styles.pillAmberText}>{strings.feedbackRating.notSure}</AppText>
          </View>
        )}

        {isNo && (
          <View style={styles.pillRed}>
            <Image
              source={require('@assets/images/common/cancle.png')}
              style={styles.pillIcon}
              resizeMode="contain"
            />
            <AppText style={styles.pillRedText}>{strings.feedbackRating.no}</AppText>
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
    marginBottom: verticalScale(12),
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: horizontalScale(8),
  },
  avatar: {
    width: horizontalScale(44),
    height: horizontalScale(44),
    borderRadius: horizontalScale(22),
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
  timeAgo: {
    fontFamily: fonts.regular,
    fontSize: fontSize(13),
    color: colors.statusDefault,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  commentWrap: {
    position: 'relative',
    marginBottom: verticalScale(14),
  },
  comment: {
    fontFamily: fonts.regular,
    fontSize: fontSize(14),
    color: colors.feedbackDarkTitle,
    lineHeight: verticalScale(21),
  },
  hiddenMeasureText: {
    position: 'absolute',
    opacity: 0,
    zIndex: -1,
    left: 0,
    right: 0,
    top: 0,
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
  headerDivider: {
    height: 1,
    backgroundColor: colors.feedbackLightBorder,
    marginBottom: verticalScale(14),
  },
  subRatingsSection: {
    marginBottom: verticalScale(14),
  },
  subRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  subRatingLabel: {
    width: horizontalScale(165),
    marginRight: horizontalScale(12),
    fontFamily: fonts.regular,
    fontSize: fontSize(13),
    color: colors.statusDefault,
  },
  actionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
    borderRadius: horizontalScale(12),
  },
  actionBoxGreen: {
    backgroundColor: '#F0FAF5',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  actionBoxAmber: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  actionBoxRed: {
    backgroundColor: colors.feedbackRedBg,
    borderWidth: 1,
    borderColor: colors.feedbackRedBorder,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: horizontalScale(8),
  },
  circleIconWrap: {
    width: horizontalScale(28),
    height: horizontalScale(28),
    borderRadius: horizontalScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: horizontalScale(8),
    overflow: 'hidden',
  },
  circleGreen: {
    backgroundColor: '#D1FAE5',
  },
  circleAmber: {
    backgroundColor: '#FEF3C7',
  },
  circleRed: {
    backgroundColor: colors.feedbackRedCircle,
  },
  actionIcon: {
    width: horizontalScale(14),
    height: horizontalScale(14),
  },
  actionPrompt: {
    fontFamily: fonts.medium,
    fontSize: fontSize(12.5),
    color: colors.feedbackDarkTitle,
    flex: 1,
  },
  pillGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: horizontalScale(14),
  },
  pillGreenText: {
    fontFamily: fonts.bold,
    fontSize: fontSize(12),
    color: '#059669',
    marginLeft: horizontalScale(3),
  },
  pillAmber: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: horizontalScale(14),
  },
  pillAmberText: {
    fontFamily: fonts.bold,
    fontSize: fontSize(12),
    color: '#D97706',
    marginLeft: horizontalScale(3),
  },
  pillRed: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.feedbackRedCircle,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: horizontalScale(14),
  },
  pillRedText: {
    fontFamily: fonts.bold,
    fontSize: fontSize(12),
    color: colors.feedbackRedText,
    marginLeft: horizontalScale(3),
  },
  pillIcon: {
    width: horizontalScale(12),
    height: horizontalScale(12),
  },
});

export default ClientSubmittedReviewCard;
