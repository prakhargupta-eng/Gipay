import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import strings from '@constants/strings';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import StarRow from './StarRow';
import { TotalReviewsReceivedData } from '../types';

interface TotalReviewsReceivedCardProps {
  data: TotalReviewsReceivedData;
}

const TotalReviewsReceivedCard: React.FC<TotalReviewsReceivedCardProps> = ({ data }) => {
  return (
    <View style={styles.card}>
      <AppText style={styles.title}>{strings.feedbackRating.totalReviewsReceived}</AppText>
      <View style={styles.contentRow}>
        {/* Left Col: Doc Icon + Review Count */}
        <View style={styles.leftCol}>
          <View style={styles.iconBox}>
            <Image
              source={require('@assets/images/common/docIcons.png')}
              style={styles.docIcon}
              resizeMode="contain"
            />
          </View>
          <View style={styles.countWrap}>
            <AppText style={styles.countNum}>{data.totalCount}</AppText>
            <AppText style={styles.subtitle} numberOfLines={2}>
              {data.subtitle}
            </AppText>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Right Col: Average Rating */}
        <View style={styles.rightCol}>
          <AppText style={styles.avgLabel}>{strings.feedbackRating.averageRatingGiven}</AppText>
          <View style={styles.avgRatingRow}>
            <AppText style={styles.avgScore}>{(data?.averageRating ?? 0).toFixed(1)}</AppText>
            <StarRow rating={data?.averageRating ?? 0} starSize={horizontalScale(13)} />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.feedbackCardBg,
    borderRadius: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    borderWidth: 1,
    borderColor: colors.feedbackBorder,
    marginBottom: verticalScale(18),
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize(16),
    color: colors.feedbackDarkTitle,
    marginBottom: verticalScale(14),
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: horizontalScale(8),
  },
  iconBox: {
    width: horizontalScale(42),
    height: horizontalScale(42),
    borderRadius: horizontalScale(12),
    backgroundColor: '#F0EDFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: horizontalScale(10),
  },
  docIcon: {
    width: horizontalScale(22),
    height: horizontalScale(22),
    tintColor: colors.primary,
  },
  countWrap: {
    flex: 1,
  },
  countNum: {
    fontFamily: fonts.bold,
    fontSize: fontSize(22),
    color: colors.feedbackDarkTitle,
    marginBottom: verticalScale(2),
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSize(11),
    color: colors.statusDefault,
    lineHeight: verticalScale(15),
  },
  divider: {
    width: 1,
    height: '75%',
    backgroundColor: colors.feedbackBorder,
    marginHorizontal: horizontalScale(10),
  },
  rightCol: {
    flex: 1,
    paddingLeft: horizontalScale(6),
    justifyContent: 'center',
  },
  avgLabel: {
    fontFamily: fonts.regular,
    fontSize: fontSize(12),
    color: colors.statusDefault,
    marginBottom: verticalScale(4),
  },
  avgRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avgScore: {
    fontFamily: fonts.bold,
    fontSize: fontSize(22),
    color: colors.feedbackDarkTitle,
    marginRight: horizontalScale(6),
  },
});

export default TotalReviewsReceivedCard;
