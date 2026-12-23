import React from 'react';
import { View, Image } from 'react-native';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import { getStatusStyles } from '@utils/statusUtils';
import { getLocalDateTime } from '@utils/dateUtils';
import strings from '@constants/strings';
import styles from '../styles';

interface JobSummaryHeaderProps {
  displayData: any;
}

const JobSummaryHeader: React.FC<JobSummaryHeaderProps> = ({
  displayData,
}) => {
  const statusStyles = getStatusStyles(displayData.status);

  return (
    <View style={styles.headerSection}>
      <View style={styles.titleRow}>
        <AppText style={styles.jobTitle} numberOfLines={2}>
          {displayData.title}
        </AppText>
        <View style={[styles.statusBadge, statusStyles.badge]}>
          <AppText style={[styles.statusText, statusStyles.text]}>
            {statusStyles.label}
          </AppText>
        </View>
      </View>

      <View style={styles.companyRow}>
        <AppText numberOfLines={1} adjustsFontSizeToFit style={[styles.companyName, { flex: 1, paddingRight: 10 }]}>
          {displayData.company}
        </AppText>
        {Number(displayData.rating) > 0 && (
          <View style={styles.ratingContainer}>
            <Image source={require('@assets/images/common/star.png')} style={styles.starIcon} />
            <AppText style={styles.ratingText}>{displayData.rating}</AppText>
          </View>
        )}
      </View>

      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Image source={require('@assets/images/common/doller.png')} style={styles.detailIcon} />
          <AppText style={styles.detailText}>{`${strings.client.jobDetails.jobRate} ${displayData.rate}`}</AppText>
        </View>
        <View style={[styles.detailItem, { alignItems: 'flex-start' }]}>
          <Image source={require('@assets/images/common/locationPin.png')} style={styles.detailIcon} />
          <AppText style={styles.detailText}>{displayData.location}</AppText>
        </View>
        <View style={styles.dateTimeRow}>
          <View style={styles.detailItem}>
            <Image source={require('@assets/images/common/calanderGray.png')} style={styles.detailIcon} />
            <AppText style={styles.detailText}>
              {`${getLocalDateTime(displayData.startDate).date} - ${getLocalDateTime(displayData.endDate).date}`}
            </AppText>
          </View>
          <View style={styles.detailItem}>
            <Image source={require('@assets/images/common/clockGray.png')} style={styles.detailIcon} />
            <AppText style={styles.detailText}>
              {`${getLocalDateTime(displayData.startDate).time} - ${getLocalDateTime(displayData.endDate).time}`}
            </AppText>
          </View>
        </View>
      </View>
    </View>
  );
};

export default JobSummaryHeader;
