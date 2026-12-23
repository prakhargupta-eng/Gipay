import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import strings from '@constants/strings';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import { PerformanceOverviewData } from '../types';

interface PerformanceOverviewCardProps {
  data: PerformanceOverviewData;
}

const PerformanceOverviewCard: React.FC<PerformanceOverviewCardProps> = ({ data }) => {
  const metrics = [
    {
      key: 'work',
      icon: require('@assets/images/common/settings.png'),
      score: (data?.qualityOfWork ?? 0).toFixed(1),
      label: strings.feedbackRating.qualityOfWork,
      iconStyle: styles.iconSettings,
    },
    {
      key: 'punctuality',
      icon: require('@assets/images/common/clock.png'),
      score: (data?.punctuality ?? 0).toFixed(1),
      label: strings.feedbackRating.punctuality,
      iconStyle: styles.iconClock,
    },
    {
      key: 'communication',
      icon: require('@assets/images/common/chat.png'),
      score: (data?.communication ?? 0).toFixed(1),
      label: strings.feedbackRating.communication,
      iconStyle: styles.iconChat,
    },
    {
      key: 'responsiveness',
      icon: require('@assets/images/common/group.png'),
      score: (data?.responsiveness ?? 0).toFixed(1),
      label: strings.feedbackRating.responsiveness,
      iconStyle: styles.iconGroup,
    },
  ];

  return (
    <View style={styles.card}>
      <AppText style={styles.title}>{strings.feedbackRating.performanceOverview}</AppText>
      <View style={styles.row}>
        {metrics.map((item) => (
          <View key={item.key} style={styles.metricItem}>
            <View style={styles.circle}>
              <Image
                source={item.icon}
                style={[styles.iconBase, item.iconStyle]}
                resizeMode="contain"
              />
            </View>
            <AppText style={styles.score}>{item.score}</AppText>
            <AppText style={styles.label} numberOfLines={1} adjustsFontSizeToFit>
              {item.label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.feedbackCardBg,
    borderRadius: horizontalScale(20),
    paddingHorizontal: horizontalScale(14),
    paddingTop: verticalScale(18),
    paddingBottom: verticalScale(20),
    borderWidth: 1,
    borderColor: colors.feedbackBorder,
    marginBottom: verticalScale(18),
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize(18),
    color: colors.feedbackDarkTitle,
    marginBottom: verticalScale(18),
    paddingHorizontal: horizontalScale(4),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: horizontalScale(2),
  },
  circle: {
    width: horizontalScale(46),
    height: horizontalScale(46),
    borderRadius: horizontalScale(23),
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(10),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },
  iconBase: {
    tintColor: colors.primary,
  },
  iconSettings: {
    width: horizontalScale(18),
    height: horizontalScale(18),
  },
  iconClock: {
    width: horizontalScale(18),
    height: horizontalScale(18),
  },
  iconChat: {
    width: horizontalScale(18),
    height: horizontalScale(17),
  },
  iconGroup: {
    width: horizontalScale(19),
    height: horizontalScale(16),
  },
  score: {
    fontFamily: fonts.bold,
    fontSize: fontSize(20),
    color: colors.feedbackDarkTitle,
    marginBottom: verticalScale(5),
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: fontSize(11.5),
    color: '#71717A',
    textAlign: 'center',
    lineHeight: verticalScale(15),
  },
});

export default PerformanceOverviewCard;
