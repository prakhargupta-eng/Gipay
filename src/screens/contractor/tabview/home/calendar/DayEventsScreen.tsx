import React, { useCallback } from 'react';
import { View, FlatList, TouchableOpacity, Image } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContractorAppStackParamList } from '@navigation/contractor/ContractorAppStack';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import { styles } from './styles';

type DayEventsRouteProp = RouteProp<ContractorAppStackParamList, 'DayEvents'>;

const calendarStrings = strings.auth.contractor.calendar;
const keyExtractor = (item: any) => String(item.id);

export const DayEventsScreen = () => {
  const route = useRoute<DayEventsRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<ContractorAppStackParamList>>();
  const { date, events = [] } = route.params || {};

  const handleEventPress = useCallback(
    (item: any) => {
      if (item.jobId) {
        navigation.navigate('MyJobDetails', { jobId: item.jobId });
      }
    },
    [navigation]
  );

  const renderEvent = useCallback(
    ({ item }: { item: any }) => (
      <TouchableOpacity
        style={styles.eventCard}
        activeOpacity={item.jobId ? 0.7 : 1}
        onPress={() => handleEventPress(item)}
      >
        <View style={styles.eventHeaderRow}>
          <AppText style={styles.eventTime}>{item.time}</AppText>
          {item.status && (
            <View style={styles.statusBadge}>
              <AppText style={styles.statusBadgeText}>{item.status}</AppText>
            </View>
          )}
        </View>
        <AppText style={styles.eventTitle}>{item.title}</AppText>
        <AppText style={styles.eventDescription}>{item.description}</AppText>

        {(item.location || item.jobId) && (
          <View style={styles.eventFooter}>
            {item.location ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
                <Image
                  source={require('@assets/images/common/locationPin.png')}
                  style={{ width: 14, height: 14, tintColor: '#9CA3AF', marginRight: 4 }}
                  resizeMode="contain"
                />
                <AppText style={styles.eventLocation} numberOfLines={1}>
                  {item.location}
                </AppText>
              </View>
            ) : (
              <View />
            )}
            {item.jobId && (
              <AppText style={styles.viewDetailsText}>{calendarStrings.viewDetails}</AppText>
            )}
          </View>
        )}
      </TouchableOpacity>
    ),
    [handleEventPress]
  );

  return (
    <View style={styles.container}>
      <TopHeader
        title={calendarStrings.scheduleForDate(date || calendarStrings.dayFallback)}
        onBack={() => navigation.goBack()}
      />

      <AppText style={styles.sectionTitle}>
        {calendarStrings.jobsScheduledCount(events.length)}
      </AppText>

      {events.length > 0 ? (
        <FlatList
          data={events}
          keyExtractor={keyExtractor}
          renderItem={renderEvent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          maxToRenderPerBatch={5}
          windowSize={7}
          removeClippedSubviews={true}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Image
            source={require('@assets/images/common/calanderGray.png')}
            style={styles.emptyCalendarIcon}
            resizeMode="contain"
          />
          <AppText style={styles.emptyText}>{calendarStrings.noEventsTitle}</AppText>
          <AppText style={styles.emptySubText}>{calendarStrings.noEventsDesc}</AppText>
        </View>
      )}
    </View>
  );
};

export default DayEventsScreen;
