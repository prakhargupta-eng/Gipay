import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, TextInput, FlatList, TouchableOpacity, Image, ScrollView, StatusBar, RefreshControl, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContractorAppStackParamList } from '@navigation/contractor/ContractorAppStack';
import TopHeader from '@components/TopHeader';
import strings from '@constants/strings';
import DiscoverJobCard from './components/DiscoverJobCard';
import DiscoverSkeleton from './components/DiscoverSkeleton';
import ContractorService from '@config/contractorService';
import JobService from '@config/jobService';
import styles from './styles';
import colors from '@styles/colors';
import DiscoverFilterModal, { DiscoverFilterValues } from './components/DiscoverFilterModal';
import AppText from '@components/AppText';
import EmptyState from '@components/EmptyState';
import { verticalScale } from '@styles/mixins';
import { getLocalDateTime } from '@utils/dateUtils';
import { devDebugger } from '@utils/devDebugger';

type NavigationProp = NativeStackNavigationProp<ContractorAppStackParamList, 'DiscoverJobs'>;

const CATEGORIES = [
    strings.auth.contractor.discover.all,
    strings.auth.contractor.discover.nearby,
    strings.auth.contractor.discover.highestPay,
    strings.auth.contractor.discover.mostRecent
];

const LIMIT = 10;

const EMPTY_FILTERS: DiscoverFilterValues = {
    startDate: null,
    endDate: null,
    minHourlyRate: null,
    maxHourlyRate: null,
    clientRating: null,
    certificationId: null,
    certificationName: null,
};

const DiscoverJobsScreen = () => {
    const navigation = useNavigation<NavigationProp>();
    const [selectedCategory, setSelectedCategory] = useState(strings.auth.contractor.discover.all);
    const [searchQuery, setSearchQuery] = useState('');

    // API State
    const [jobs, setJobs] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [filters, setFilters] = useState<DiscoverFilterValues>(EMPTY_FILTERS);
    const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

    // Fetch certificates once when discover job screen opens
    useEffect(() => {
        JobService.getCertificates().catch((err) => {
            devDebugger.error('Error fetching certificates in DiscoverJobs:', err);
        });
    }, []);

    /**
     * Main Data Fetcher
     */
    const fetchJobs = useCallback(async (pageNum: number, shouldRefresh = false, currentSearch = '', currentFilter = '') => {
        try {
            if (pageNum === 1 && !isRefreshing) setIsLoading(true);

            const res = await ContractorService.discoverJobs({
                filter: currentFilter || selectedCategory,
                limit: LIMIT,
                page: pageNum,
                search: currentSearch || undefined,
                fromDate: filters.startDate ? filters.startDate.toISOString().split('T')[0] : undefined,
                toDate: (filters.startDate && filters.endDate) ? filters.endDate.toISOString().split('T')[0] : undefined,
                minHourlyRate: filters.minHourlyRate !== null ? filters.minHourlyRate : undefined,
                maxHourlyRate: filters.maxHourlyRate !== null ? filters.maxHourlyRate : undefined,
                minRating: filters.clientRating ?? undefined,
                certificationId: filters.certificationId ?? undefined,
            });

            if (res.success && res.data) {
                const newJobs = res.data.data || (Array.isArray(res.data) ? res.data : []);

                if (shouldRefresh) {
                    setJobs(newJobs);
                } else {
                    setJobs(prev => [...prev, ...newJobs]);
                }


                setHasMore(newJobs.length === LIMIT);
            } else {
                setHasMore(false);
            }
        } catch (error) {
            devDebugger.error('Error fetching discover jobs:', error);
            setHasMore(false);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
            setIsLoadingMore(false);
        }
    }, [selectedCategory, filters]);

    /**
     * Unified Effect for Search and Filter
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            // Trigger API only if search is 0 or >= 3
            if (searchQuery.length === 0 || searchQuery.length >= 3) {
                setPage(1);
                setHasMore(true);
                fetchJobs(1, true, searchQuery, selectedCategory);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [searchQuery, selectedCategory, filters]);

    const onRefresh = () => {
        setIsRefreshing(true);
        setPage(1);
        setHasMore(true);
        fetchJobs(1, true, searchQuery, selectedCategory);
    };

    const onLoadMore = () => {
        if (!isLoadingMore && hasMore && !isLoading) {
            setIsLoadingMore(true);
            const nextPage = page + 1;
            setPage(nextPage);
            fetchJobs(nextPage, false, searchQuery, selectedCategory);
        }
    };

    const renderFooter = () => {
        if (!isLoadingMore) return <View style={{ height: 20 }} />;
        return (
            <View style={styles.loaderFooter}>
                <ActivityIndicator size="small" color={colors.primary} />
            </View>
        );
    };

    const renderEmpty = () => {
        if (isLoading) return null;
        return (
            <View style={{ paddingTop: verticalScale(40) }}>
                <EmptyState
                    imageSource={require('@assets/images/common/noData.png')}
                    title={strings.auth.contractor.discover.noJobsFound}
                    description={strings.auth.contractor.discover.noJobsFoundDesc}
                />
            </View>
        );
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="dark-content" backgroundColor={colors.white} translucent={false} />
            <TopHeader
                title={strings.auth.contractor.discover.screenTitle}
                onBack={() => navigation.goBack()}
            />

            <View style={styles.content}>
                {/* Search Bar & Filter */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchInputWrapper}>
                        <Image
                            source={require('@assets/images/common/searchIcon.png')}
                            style={styles.searchIcon}
                        />
                        <TextInput allowFontScaling={false} placeholder={strings.auth.contractor.discover.searchPlaceholder}
                            returnKeyType="done"
                            style={styles.searchInput}
                            placeholderTextColor={colors.textSecondary}
                            value={searchQuery}
                            onChangeText={(text) => setSearchQuery(text)}
                        />
                        {isLoading && (
                            <ActivityIndicator
                                size="small"
                                color={colors.primary}
                                style={styles.searchLoader}
                            />
                        )}
                        <TouchableOpacity
                            style={styles.filterBtn}
                            activeOpacity={0.7}
                            onPress={() => setIsFilterModalVisible(true)}
                        >
                            <Image
                                source={require('@assets/images/common/settingIcon.png')}
                                style={[
                                    styles.filterIcon,
                                    {
                                        tintColor: (
                                            filters.startDate ||
                                            filters.endDate ||
                                            (filters.minHourlyRate !== null && filters.minHourlyRate > 0) ||
                                            (filters.maxHourlyRate !== null && filters.maxHourlyRate < 100) ||
                                            filters.clientRating !== null ||
                                            filters.certificationId
                                        ) ? colors.primary : colors.gray
                                    }
                                ]}
                            />
                        </TouchableOpacity>
                    </View>

                </View>

                {/* Categories */}
                <View style={styles.categoryWrapper}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.categoryScroll}
                    >
                        {CATEGORIES.map((cat) => (
                            <TouchableOpacity
                                key={cat}
                                style={[
                                    styles.categoryTab,
                                    selectedCategory === cat && styles.activeCategoryTab
                                ]}
                                onPress={() => {
                                    setSelectedCategory(cat);
                                    setSearchQuery(''); // Clear search when switching categories
                                }}
                                activeOpacity={0.7}
                            >
                                <AppText style={[
                                    styles.categoryText,
                                    selectedCategory === cat && styles.activeCategoryText
                                ]}>
                                    {cat}
                                </AppText>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Job List or Skeleton */}
                {isLoading && page === 1 && jobs.length === 0 ? (
                    <DiscoverSkeleton />
                ) : (
                    <FlatList
                        data={jobs}
                        keyExtractor={(item, index) => `${item.id}-${index}`}
                        contentContainerStyle={styles.jobList}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <DiscoverJobCard
                                id={item.id}
                                title={item.title}
                                company={item.organizationName}
                                rating={item.rating?.toString() || '0.0'}
                                distance={item.distance || '0km'}
                                dateRange={`${getLocalDateTime(item.startDate).date} - ${getLocalDateTime(item.endDate).date}`}
                                time={`${getLocalDateTime(item.startDate).time} - ${getLocalDateTime(item.endDate).time}`}
                                rate={item.hourlyRate}
                                address={item.location}
                                status={item.status}
                                onPress={() => navigation.navigate('JobDetails', { jobId: item.id })}
                            />
                        )}
                        refreshControl={
                            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={colors.primary} />
                        }
                        onEndReached={onLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={renderFooter}
                        ListEmptyComponent={renderEmpty}
                    />
                )}
            </View>
            <DiscoverFilterModal
                visible={isFilterModalVisible}
                onClose={() => setIsFilterModalVisible(false)}
                initialFilters={filters}
                onApply={(newFilters) => {
                    setFilters(newFilters);
                    setIsFilterModalVisible(false);
                }}
                onClear={() => {
                    setFilters(EMPTY_FILTERS);
                    setIsFilterModalVisible(false);
                }}
            />
        </View>
    );
};

export default DiscoverJobsScreen;
