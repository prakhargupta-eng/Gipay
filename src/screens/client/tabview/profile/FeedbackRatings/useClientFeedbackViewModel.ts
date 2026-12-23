import { useState, useEffect, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import AuthService from '@config/authService';
import strings from '@constants/strings';
import { getLocalDateTime, getTimeAgo, formatReviewDate } from '@utils/dateUtils';
import { devDebugger } from '@utils/devDebugger';
import {
  ClientFeedbackTab,
  TotalReviewsReceivedData,
  PerformanceOverviewData,
  PerformanceOverviewItem,
  ContractorReceivedReviewItem,
  ClientSubmittedReviewItem,
  RatingCategoryItem,
} from './types';

const getResultsObj = (res: any): any => {
  if (!res) return {};
  if (res.results?.overview || res.results?.data) return res.results;
  if (res.data?.overview || res.data?.data) return res.data;
  if (res.overview || res.data) return res;
  return res.data || res.results || res;
};

const extractList = (res: any): any[] => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.data)) return res.data.data;
  if (Array.isArray(res.data?.results)) return res.data.results;
  if (Array.isArray(res.data?.results?.data)) return res.data.results.data;
  if (Array.isArray(res.data?.ratings)) return res.data.ratings;
  if (Array.isArray(res.results?.data)) return res.results.data;
  if (Array.isArray(res.results?.ratings)) return res.results.ratings;
  if (Array.isArray(res.results)) return res.results;
  if (Array.isArray(res.ratings)) return res.ratings;
  return [];
};

const extractAvatarUrl = (item: any): string | undefined => {
  if (!item) return undefined;
  const userObj =
    (typeof item.ratedBy === 'object' && item.ratedBy) ||
    (typeof item.ratedTo === 'object' && item.ratedTo) ||
    (typeof item.contractor === 'object' && item.contractor) ||
    (typeof item.client === 'object' && item.client) ||
    (typeof item.user === 'object' && item.user) ||
    {};

  const possible =
    item.avatarUrl ||
    item.profileImage ||
    item.raterImage ||
    item.profileImageUrl ||
    item.profilePicture ||
    item.image ||
    item.avatar ||
    userObj.profileImageUrl ||
    userObj.profilePicture ||
    userObj.profileImage ||
    userObj.avatarUrl ||
    userObj.avatar ||
    userObj.image ||
    userObj.user?.profileImageUrl ||
    userObj.user?.avatar ||
    userObj.user?.profilePicture ||
    item.contractorProfilePicture ||
    item.contractorProfileImage ||
    item.contractorImageUrl ||
    item.clientProfilePicture ||
    item.clientProfileImage ||
    item.ratedNameAvatar ||
    item.raterAvatar;

  if (possible && typeof possible === 'string' && possible.trim().length > 0) {
    return possible.trim();
  }
  return undefined;
};

export const useClientFeedbackViewModel = () => {
  const navigation = useNavigation<any>();

  const [activeTab, setActiveTab] = useState<ClientFeedbackTab>(
    strings.feedbackRating.receivedRatingTab as ClientFeedbackTab
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Total Reviews Received state - initialized dynamically
  const [totalReviewsReceived, setTotalReviewsReceived] = useState<TotalReviewsReceivedData>({
    totalCount: 0,
    averageRating: 0,
    subtitle: strings.feedbackRating.contractorReviewsAboutYou,
  });

  // Performance Overview state - initialized dynamically
  const [performanceOverview, setPerformanceOverview] = useState<PerformanceOverviewData>({
    qualityOfWork: 0,
    punctuality: 0,
    communication: 0,
    responsiveness: 0,
  });

  // Contractor reviews about the client (empty by default, populated via API)
  const [contractorReviewsList, setContractorReviewsList] = useState<ContractorReceivedReviewItem[]>([]);

  // Reviews submitted by the client (empty by default, populated via API)
  const [clientSubmittedList, setClientSubmittedList] = useState<ClientSubmittedReviewItem[]>([]);

  // Real API Fetch with robust response parsing and overview calculations
  const fetchData = useCallback(
    async (isPullToRefresh = false) => {
      if (isPullToRefresh) {
        setRefreshing(true);
      } else {
        setIsLoading(true);
      }

      try {
        if (activeTab === strings.feedbackRating.receivedRatingTab) {
          // Client receives reviews from contractors
          const res = await AuthService.getClientReceivedRatings(1, 20);
          devDebugger.log('Client Received Ratings Response:', res);

          if (res?.success) {
            const raw = extractList(res);
            const resultsObj = getResultsObj(res);
            const overviewObj = resultsObj?.overview || {};

            if (raw.length > 0) {
              const mapped: ContractorReceivedReviewItem[] = raw.map((item: any, idx: number) => {
                const id = item._id || item.id || `received-${idx}`;
                const rater = item.ratedBy || {};
                const contractorName =
                  item.name ||
                  item.raterName ||
                  item.contractorName ||
                  (typeof rater === 'object' && (rater.fullname || rater.name)) ||
                  'Contractor Reviewer';
                const contractorRole =
                  item.subtitle ||
                  (item.role && item.workCategory ? `${item.role} | ${item.workCategory}` : '') ||
                  item.workCategory ||
                  item.role ||
                  (typeof rater === 'object' && (rater.category || rater.role)) ||
                  item.jobTitle ||
                  strings.feedbackRating.contractorRoleFallback;
                const date = item.date || (item.createdAt ? formatReviewDate(item.createdAt) : '');
                const avatarUrl = extractAvatarUrl(item);
                const rating = Number(item.rating ?? item.stars ?? item.overallSatisfaction ?? 5);

                let categoriesList: RatingCategoryItem[] = [];
                if (Array.isArray(item.categories) && item.categories.length > 0) {
                  categoriesList = item.categories.map((c: any) => ({
                    label: c.name || c.label || c.category || 'Rating',
                    rating: Number(c.stars ?? c.rating ?? c.score ?? rating),
                  }));
                } else if (item.categoryRatings && typeof item.categoryRatings === 'object') {
                  categoriesList = Object.entries(item.categoryRatings).map(([label, val]) => ({
                    label,
                    rating: Number(val ?? rating),
                  }));
                } else {
                  categoriesList = [
                    { label: strings.feedbackRating.communication, rating: Number(item.communication ?? rating) },
                    { label: strings.feedbackRating.professionalism, rating: Number(item.professionalism ?? rating) },
                    { label: strings.feedbackRating.payment, rating: Number(item.paymentReliability ?? rating) },
                    { label: strings.feedbackRating.requirements, rating: Number(item.jobRequirementsClarity ?? rating) },
                    { label: strings.feedbackRating.cooperation, rating: Number(item.cooperationCoordination ?? rating) },
                    { label: strings.feedbackRating.satisfaction, rating: Number(item.overallSatisfaction ?? rating) },
                  ];
                }

                const reviewText = item.review || item.comment || item.feedback || '';
                const workAgain = String(item.wouldWorkAgain ?? item.wouldHireAgain ?? 'yes').toLowerCase().trim();
                const badgeStatus: 'would_hire_again' | 'maybe' | 'no' =
                  workAgain === 'yes'
                    ? 'would_hire_again'
                    : workAgain === 'no'
                    ? 'no'
                    : 'maybe';

                return {
                  id,
                  contractorName,
                  contractorRole,
                  date,
                  rating,
                  avatarUrl,
                  categories: categoriesList,
                  reviewText,
                  badgeStatus,
                  reviewTitle: item.reviewTitle,
                  jobId: item.jobId,
                  jobTitle: item.jobTitle || item.job?.title || item.job?.jobTitle || '',
                  createdAt: item.createdAt,
                };
              });

              setContractorReviewsList(mapped);

              const totalCount =
                overviewObj.totalReviews ??
                resultsObj.totalReviews ??
                resultsObj.totalRatings ??
                resultsObj.pagination?.totalCount ??
                mapped.length;

              const sumStars = raw.reduce(
                (acc: number, curr: any) =>
                  acc + Number(curr.rating ?? curr.stars ?? curr.overallSatisfaction ?? 5),
                0
              );
              const computedAvg =
                raw.length > 0 ? Math.round((sumStars / raw.length) * 10) / 10 : 0;
              const averageRating = Number(
                overviewObj.averageRating ??
                resultsObj.averageRating ??
                computedAvg
              );

              const subtitle =
                overviewObj.totalReviewsLabel ||
                strings.feedbackRating.contractorReviewsAboutYou;

              setTotalReviewsReceived({
                totalCount,
                averageRating,
                subtitle,
              });
            } else {
              setContractorReviewsList([]);
              setTotalReviewsReceived({
                totalCount: 0,
                averageRating: 0,
                subtitle: strings.feedbackRating.contractorReviewsAboutYou,
              });
            }
          } else {
            setContractorReviewsList([]);
            setTotalReviewsReceived({
              totalCount: 0,
              averageRating: 0,
              subtitle: strings.feedbackRating.contractorReviewsAboutYou,
            });
          }
        } else {
          // Client submitted reviews about contractors
          const res = await AuthService.getClientSubmittedRatings(1, 20);
          devDebugger.log('Client Submitted Ratings Response:', res);

          if (res?.success) {
            const raw = extractList(res);
            const resultsObj = getResultsObj(res);
            const overviewObj = resultsObj?.overview || {};

            if (raw.length > 0) {
              const mapped: ClientSubmittedReviewItem[] = raw.map((item: any, idx: number) => {
                const id = item._id || item.id || `submitted-${idx}`;
                const rated = item.ratedTo || {};
                const contractorName =
                  item.name ||
                  item.ratedName ||
                  item.contractorName ||
                  (typeof rated === 'object' && (rated.fullname || rated.name)) ||
                  'Reviewed Contractor';
                const contractorRole =
                  item.subtitle ||
                  (item.role && item.workCategory ? `${item.role} | ${item.workCategory}` : '') ||
                  item.workCategory ||
                  item.role ||
                  (typeof rated === 'object' && (rated.category || rated.role)) ||
                  item.jobTitle ||
                  'Contractor';
                const timeAgo = item.createdAt ? getTimeAgo(item.createdAt) : '';
                const date = item.date || (item.createdAt ? formatReviewDate(item.createdAt) : '');
                const avatarUrl = extractAvatarUrl(item);
                const comment = item.review || item.comment || item.feedback || '';
                const rating = Number(item.rating ?? item.stars ?? item.overallSatisfaction ?? 5);

                let ratingsList: RatingCategoryItem[] = [];
                if (Array.isArray(item.categories) && item.categories.length > 0) {
                  ratingsList = item.categories.map((c: any) => ({
                    label: c.name || c.label || c.category || 'Rating',
                    rating: Number(c.stars ?? c.rating ?? c.score ?? rating),
                  }));
                } else if (Array.isArray(item.ratings) && item.ratings.length > 0) {
                  ratingsList = item.ratings.map((r: any) => ({
                    label: r.name || r.category || r.label || 'Rating',
                    rating: Number(r.stars ?? r.rating ?? r.score ?? rating),
                  }));
                } else if (item.categoryRatings && typeof item.categoryRatings === 'object') {
                  ratingsList = Object.entries(item.categoryRatings).map(([label, val]) => ({
                    label,
                    rating: Number(val ?? rating),
                  }));
                }

                const findCatRating = (key: string, fallback: number) => {
                  const f = ratingsList.find((r) => r.label.toLowerCase().includes(key));
                  return f ? f.rating : fallback;
                };

                const workQuality = findCatRating('quality', Number(item.qualityOfWork ?? rating));
                const punctuality = findCatRating('punctual', Number(item.punctuality ?? rating));
                const communication = findCatRating('communicat', Number(item.communication ?? rating));

                const wouldHire = String(item.wouldHireAgain ?? item.wouldWorkAgain ?? 'yes').toLowerCase().trim();
                const workAgainStatus: 'yes' | 'not_sure' | 'no' =
                  wouldHire === 'no'
                    ? 'no'
                    : wouldHire === 'maybe' || wouldHire === 'not_sure'
                    ? 'not_sure'
                    : 'yes';

                return {
                  id,
                  contractorName,
                  contractorRole,
                  timeAgo,
                  date,
                  avatarUrl,
                  rating,
                  comment,
                  ratings: ratingsList,
                  subRatings: {
                    workQuality,
                    punctuality,
                    communication,
                  },
                  workAgainStatus,
                  jobId: item.jobId,
                  jobTitle: item.jobTitle || item.job?.title || item.job?.jobTitle || '',
                  createdAt: item.createdAt,
                };
              });

              setClientSubmittedList(mapped);

              // Use overview.items if provided by backend, else compute dynamically
              if (Array.isArray(overviewObj.items) && overviewObj.items.length > 0) {
                const isExcludedMetric = (name: string): boolean => {
                  const norm = (name || '').toLowerCase();
                  return (
                    norm.includes('overall satisfaction') ||
                    norm.includes('teamwork') ||
                    norm.includes('collaboration')
                  );
                };

                const overviewItems: PerformanceOverviewItem[] = overviewObj.items
                  .filter((it: any) => !isExcludedMetric(it.name || it.label || ''))
                  .map((it: any) => ({
                    name: it.name || it.label || '',
                    score: Number(it.score ?? it.rating ?? it.stars ?? 0),
                    icon: it.icon,
                    count: it.count,
                  }));

                const findScore = (key: string) => {
                  const f = overviewItems.find((it) => it.name.toLowerCase().includes(key));
                  return f ? f.score : 0;
                };

                setPerformanceOverview({
                  title: overviewObj.title || strings.feedbackRating.performanceOverview,
                  items: overviewItems,
                  qualityOfWork: findScore('quality'),
                  punctuality: findScore('punctual'),
                  communication: findScore('communicat'),
                  responsiveness: findScore('responsiv'),
                });
              } else {
                const avg = (fn: (item: any) => number) => {
                  const sum = raw.reduce((acc: number, curr: any) => acc + fn(curr), 0);
                  return Math.round((sum / raw.length) * 10) / 10;
                };

                setPerformanceOverview({
                  title: overviewObj.title || strings.feedbackRating.performanceOverview,
                  qualityOfWork: avg(
                    (c) =>
                      Number(
                        c.qualityOfWork ?? c.categoryRatings?.['Quality of Work'] ?? c.stars ?? 5
                      )
                  ),
                  punctuality: avg(
                    (c) =>
                      Number(c.punctuality ?? c.categoryRatings?.['Punctuality'] ?? c.stars ?? 5)
                  ),
                  communication: avg(
                    (c) =>
                      Number(
                        c.communication ?? c.categoryRatings?.['Communication'] ?? c.stars ?? 5
                      )
                  ),
                  responsiveness: avg(
                    (c) =>
                      Number(
                        c.responsiveness ?? c.categoryRatings?.['Responsiveness'] ?? c.stars ?? 5
                      )
                  ),
                });
              }
            } else {
              setClientSubmittedList([]);
              setPerformanceOverview({
                qualityOfWork: 0,
                punctuality: 0,
                communication: 0,
                responsiveness: 0,
              });
            }
          } else {
            setClientSubmittedList([]);
            setPerformanceOverview({
              qualityOfWork: 0,
              punctuality: 0,
              communication: 0,
              responsiveness: 0,
            });
          }
        }
      } catch (err) {
        devDebugger.error('Error fetching client feedback:', err);
        if (activeTab === strings.feedbackRating.receivedRatingTab) {
          setContractorReviewsList([]);
        } else {
          setClientSubmittedList([]);
        }
      } finally {
        setIsLoading(false);
        setRefreshing(false);
      }
    },
    [activeTab]
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    fetchData(true);
  };

  const handleEditReview = (item: ClientSubmittedReviewItem) => {
    navigation.navigate('ClientRating', { jobId: item.id });
  };

  const goBack = () => {
    navigation.goBack();
  };

  return {
    activeTab,
    setActiveTab,
    isLoading,
    refreshing,
    onRefresh,
    totalReviewsReceived,
    performanceOverview,
    contractorReviewsList,
    clientSubmittedList,
    handleEditReview,
    goBack,
  };
};

export default useClientFeedbackViewModel;
