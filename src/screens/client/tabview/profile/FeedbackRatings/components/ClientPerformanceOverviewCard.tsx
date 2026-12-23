import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import strings from '@constants/strings';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import { PerformanceOverviewData } from '../types';

interface ClientPerformanceOverviewCardProps {
  data: PerformanceOverviewData;
}

const getIconForItem = (icon?: string, name?: string) => {
  const norm = (icon || name || '').toLowerCase();
  if (norm.includes('clock') || norm.includes('punctual')) {
    return {
      source: require('@assets/images/common/clock.png'),
      style: styles.iconClock,
    };
  }
  if (norm.includes('chat') || norm.includes('communicat')) {
    return {
      source: require('@assets/images/common/chat.png'),
      style: styles.iconChat,
    };
  }
  if (norm.includes('star') || norm.includes('satisfact')) {
    return {
      source: require('@assets/images/common/star.png'),
      style: styles.iconStar,
    };
  }
  if (
    norm.includes('user') ||
    norm.includes('group') ||
    norm.includes('team') ||
    norm.includes('collab') ||
    norm.includes('responsiv')
  ) {
    return {
      source: require('@assets/images/common/group.png'),
      style: styles.iconGroup,
    };
  }
  return {
    source: require('@assets/images/common/settings.png'),
    style: styles.iconSettings,
  };
};

const isExcludedOverviewMetric = (name?: string): boolean => {
  const norm = (name || '').toLowerCase();
  return (
    norm.includes('overall satisfaction') ||
    norm.includes('teamwork') ||
    norm.includes('collaboration')
  );
};

const ClientPerformanceOverviewCard: React.FC<ClientPerformanceOverviewCardProps> = ({ data }) => {
  const filteredItems = Array.isArray(data?.items)
    ? data.items.filter((it) => !isExcludedOverviewMetric(it.name))
    : [];
  const hasDynamicItems = filteredItems.length > 0;

  const metrics = hasDynamicItems
    ? filteredItems.map((it, idx) => {
        const iconData = getIconForItem(it.icon, it.name);
        return {
          key: `item-${idx}-${it.name}`,
          icon: iconData.source,
          score: (it.score ?? 0).toFixed(1),
          label: it.name,
          iconStyle: iconData.style,
        };
      })
    : [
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

  const isGrid = metrics.length > 4;

  return (
    <View style={styles.card}>
      <AppText style={styles.title}>
        {data?.title || strings.feedbackRating.performanceOverview}
      </AppText>
      <View style={[styles.row, isGrid && styles.rowGrid]}>
        {metrics.map((item) => (
          <View
            key={item.key}
            style={[styles.metricItem, isGrid && styles.metricItemGrid]}
          >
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
    paddingHorizontal: horizontalScale(10),
    paddingTop: verticalScale(18),
    paddingBottom: verticalScale(16),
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
  rowGrid: {
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: horizontalScale(2),
  },
  metricItemGrid: {
    flex: 0,
    width: '33.33%',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(4),
    marginBottom: verticalScale(14),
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
  iconStar: {
    width: horizontalScale(18),
    height: horizontalScale(18),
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
    fontSize: fontSize(11),
    color: '#71717A',
    textAlign: 'center',
    width: '100%',
  },
});

export default ClientPerformanceOverviewCard;
