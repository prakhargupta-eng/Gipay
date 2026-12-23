import { useState, useEffect, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import AuthService from '@config/authService';
import ContractorService from '@config/contractorService';
import strings from '@constants/strings';
import { getLocalDateTime, getTimeAgo, formatReviewDate } from '@utils/dateUtils';
import { devDebugger } from '@utils/devDebugger';
import {
  ContractorFeedbackTab,
  PerformanceOverviewData,
  TotalReviewsGivenData,
  ClientFeedbackItem,
  ContractorSubmittedReviewItem,
  RatingCategoryItem,
} from './types';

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

const getCategoryRating = (
  item: any,
  category: 'work' | 'punctuality' | 'communication' | 'responsiveness'
): number => {
  if (!item) return 5;
  const catRatings = item.categoryRatings || {};
  const ratingsArr: any[] = Array.isArray(item.ratings)
    ? item.ratings
    : Array.isArray(item.categories)
    ? item.categories
    : [];

  const findInArray = (keywords: string[]) => {
    const match = ratingsArr.find((r) => {
      const name = (r.name || r.category || r.label || '').toLowerCase();
      return keywords.some((k) => name.includes(k));
    });
    return match ? Number(match.stars ?? match.rating ?? match.score) : undefined;
  };

  switch (category) {
    case 'work': {
      if (item.qualityOfWork != null && !isNaN(Number(item.qualityOfWork))) {
        return Number(item.qualityOfWork);
      }
      if (catRatings['Quality of Work'] != null && !isNaN(Number(catRatings['Quality of Work']))) {
        return Number(catRatings['Quality of Work']);
      }
      if (catRatings.qualityOfWork != null && !isNaN(Number(catRatings.qualityOfWork))) {
        return Number(catRatings.qualityOfWork);
      }
      const inArr = findInArray(['quality', 'professional']);
      if (inArr != null && !isNaN(inArr)) return inArr;
      return Number(item.overallRating ?? item.rating ?? item.stars ?? 5);
    }
    case 'punctuality': {
      if (item.punctuality != null && !isNaN(Number(item.punctuality))) {
        return Number(item.punctuality);
      }
      if (catRatings['Punctuality'] != null && !isNaN(Number(catRatings['Punctuality']))) {
        return Number(catRatings['Punctuality']);
      }
      if (catRatings.punctuality != null && !isNaN(Number(catRatings.punctuality))) {
        return Number(catRatings.punctuality);
      }
      const inArr = findInArray(['punctual', 'reliab', 'time']);
      if (inArr != null && !isNaN(inArr)) return inArr;
      return Number(item.overallRating ?? item.rating ?? item.stars ?? 5);
    }
    case 'communication': {
      if (item.communication != null && !isNaN(Number(item.communication))) {
        return Number(item.communication);
      }
      if (catRatings['Communication'] != null && !isNaN(Number(catRatings['Communication']))) {
        return Number(catRatings['Communication']);
      }
      if (catRatings.communication != null && !isNaN(Number(catRatings.communication))) {
        return Number(catRatings.communication);
      }
      const inArr = findInArray(['communicat']);
      if (inArr != null && !isNaN(inArr)) return inArr;
      return Number(item.overallRating ?? item.rating ?? item.stars ?? 5);
    }
    case 'responsiveness': {
      if (item.responsiveness != null && !isNaN(Number(item.responsiveness))) {
        return Number(item.responsiveness);
      }
      if (catRatings['Responsiveness'] != null && !isNaN(Number(catRatings['Responsiveness']))) {
        return Number(catRatings['Responsiveness']);
      }
      if (catRatings.responsiveness != null && !isNaN(Number(catRatings.responsiveness))) {
        return Number(catRatings.responsiveness);
      }
      if (item.teamworkCollaboration != null && !isNaN(Number(item.teamworkCollaboration))) {
        return Number(item.teamworkCollaboration);
      }
      const inArr = findInArray(['responsiv', 'collab', 'teamwork']);
      if (inArr != null && !isNaN(inArr)) return inArr;
      return Number(item.overallRating ?? item.rating ?? item.stars ?? 5);
    }
  }
};

export const useContractorFeedbackViewModel = () => {
  const navigation = useNavigation<any>();

  const [activeTab, setActiveTab] = useState<ContractorFeedbackTab>(
    strings.feedbackRating.receivedRatingTab as ContractorFeedbackTab
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Performance Overview state - initialized dynamically
  const [performanceOverview, setPerformanceOverview] = useState<PerformanceOverviewData>({
    qualityOfWork: 0,
    punctuality: 0,
    communication: 0,
    responsiveness: 0,
  });

  // Total Reviews Given state - initialized dynamically
  const [totalReviewsGiven, setTotalReviewsGiven] = useState<TotalReviewsGivenData>({
    totalCount: 0,
    averageRating: 0,
    subtitle: strings.feedbackRating.clientsYouHaveReviewed,
  });

  // Feedback received from clients (empty by default, populated via API)
  const [clientFeedbackList, setClientFeedbackList] = useState<ClientFeedbackItem[]>([]);

  // Reviews submitted by contractor (empty by default, populated via API)
  const [submittedReviewList, setSubmittedReviewList] = useState<ContractorSubmittedReviewItem[]>([]);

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
          // Contractor receives reviews from clients
          const res = await ContractorService.getReceivedRatings(1, 20);
          devDebugger.log('Contractor Received Ratings Response:', res);

          if (res?.success) {
            const raw = extractList(res);
            if (raw.length > 0) {
              const mapped: ClientFeedbackItem[] = raw.map((item: any, idx: number) => {
                const id = item._id || item.id || `received-${idx}`;
                const rater = item.ratedBy || {};
                const name =
                  item.name ||
                  item.raterName ||
                  (typeof rater === 'object' && (rater.fullname || rater.name || rater.companyName)) ||
                  item.clientName ||
                  'Client';
                const timeAgo = item.timeAgo || (item.createdAt ? getTimeAgo(item.createdAt) : '');
                const date = item.formattedDate || item.date || (item.createdAt ? formatReviewDate(item.createdAt) : '');
                const avatarUrl = extractAvatarUrl(item);
                const rating = Number(item.overallRating ?? item.rating ?? item.stars ?? item.overallSatisfaction ?? 5);
                const comment = item.comment || item.review || item.feedback || '';

                const workQuality = getCategoryRating(item, 'work');
                const punctuality = getCategoryRating(item, 'punctuality');
                const communication = getCategoryRating(item, 'communication');

                const rawRatings = Array.isArray(item.ratings)
                  ? item.ratings
                  : Array.isArray(item.categories)
                  ? item.categories
                  : [];

                let ratingsList: RatingCategoryItem[] = [];

                if (rawRatings.length > 0) {
                  ratingsList = rawRatings.map((r: any) => ({
                    label: r.name || r.category || r.label || 'Rating',
                    rating: Number(r.stars ?? r.rating ?? r.score ?? 5),
                  }));
                } else if (
                  item.categoryRatings &&
                  typeof item.categoryRatings === 'object' &&
                  Object.keys(item.categoryRatings).length > 0
                ) {
                  ratingsList = Object.entries(item.categoryRatings).map(([label, val]) => ({
                    label,
                    rating: Number(val ?? 5),
                  }));
                } else {
                  ratingsList = [
                    { label: strings.feedbackRating.workQuality, rating: workQuality },
                    { label: strings.feedbackRating.punctuality, rating: punctuality },
                    { label: strings.feedbackRating.communication, rating: communication },
                  ];
                  if (item.responsiveness != null) {
                    ratingsList.push({
                      label: strings.feedbackRating.responsiveness,
                      rating: Number(item.responsiveness),
                    });
                  }
                  if (item.teamworkCollaboration != null) {
                    ratingsList.push({
                      label: 'Teamwork & Collaboration',
                      rating: Number(item.teamworkCollaboration),
                    });
                  }
                  if (item.overallSatisfaction != null) {
                    ratingsList.push({
                      label: strings.feedbackRating.overallSatisfaction,
                      rating: Number(item.overallSatisfaction),
                    });
                  }
                }

                const wouldHire = item.badge?.value ?? item.badge?.raw ?? item.wouldHireAgain ?? item.wouldWorkAgain;
                const workAgainStatus: 'yes' | 'not_sure' | 'no' =
                  wouldHire === 'no'
                    ? 'no'
                    : wouldHire === 'maybe' || wouldHire === 'not_sure'
                    ? 'not_sure'
                    : 'yes';
                const badgeStatus: 'would_hire_again' | 'maybe' =
                  workAgainStatus === 'yes' ? 'would_hire_again' : 'maybe';

                return {
                  id,
                  name,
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
                  badgeStatus,
                  workAgainStatus,
                  jobTitle: item.jobTitle || item.job?.title || item.job?.jobTitle || '',
                  createdAt: item.createdAt,
                };
              });

              setClientFeedbackList(mapped);

              const resAny = res as any;
              const overviewItems =
                resAny.results?.overview?.items ||
                resAny.data?.overview?.items ||
                resAny.overview?.items;

              if (Array.isArray(overviewItems) && overviewItems.length > 0) {
                const getScore = (key: string) => {
                  const found = overviewItems.find((it: any) =>
                    (it.name || '').toLowerCase().includes(key)
                  );
                  return found ? Number(found.score ?? found.rating ?? found.stars ?? 0) : 0;
                };

                setPerformanceOverview({
                  qualityOfWork: getScore('quality') || getScore('work'),
                  punctuality: getScore('punctual'),
                  communication: getScore('communication'),
                  responsiveness: getScore('responsive'),
                });
              } else {
                const perfOverview =
                  resAny.results?.performanceOverview ||
                  resAny.data?.performanceOverview ||
                  resAny.results?.performance ||
                  resAny.data?.performance;

                if (perfOverview) {
                  setPerformanceOverview({
                    qualityOfWork: Number(perfOverview.qualityOfWork ?? perfOverview.workQuality ?? 0),
                    punctuality: Number(perfOverview.punctuality ?? 0),
                    communication: Number(perfOverview.communication ?? 0),
                    responsiveness: Number(perfOverview.responsiveness ?? 0),
                  });
                } else {
                  // Calculate performance metrics dynamically from received ratings
                  const avg = (category: 'work' | 'punctuality' | 'communication' | 'responsiveness') => {
                    const sum = raw.reduce((acc: number, curr: any) => acc + getCategoryRating(curr, category), 0);
                    return Math.round((sum / raw.length) * 10) / 10;
                  };

                  setPerformanceOverview({
                    qualityOfWork: avg('work'),
                    punctuality: avg('punctuality'),
                    communication: avg('communication'),
                    responsiveness: avg('responsiveness'),
                  });
                }
              }
            } else {
              setClientFeedbackList([]);
              setPerformanceOverview({
                qualityOfWork: 0,
                punctuality: 0,
                communication: 0,
                responsiveness: 0,
              });
            }
          } else {
            setClientFeedbackList([]);
          }
        } else {
          // Contractor submitted reviews about clients
          const res = await ContractorService.getSubmittedRatings(1, 20);
          devDebugger.log('Contractor Submitted Ratings Response:', res);

          if (res?.success) {
            const raw = extractList(res);
            if (raw.length > 0) {
              const mapped: ContractorSubmittedReviewItem[] = raw.map((item: any, idx: number) => {
                const id = item._id || item.id || `submitted-${idx}`;
                const rated = item.ratedTo || {};
                const clientName =
                  item.name ||
                  item.clientName ||
                  (typeof rated === 'object' && (rated.fullname || rated.name || rated.companyName)) ||
                  item.ratedName ||
                  'Client';
                const clientRole =
                  item.subtitle ||
                  (typeof rated === 'object' && rated.role) ||
                  item.jobTitle ||
                  strings.feedbackRating.clientRoleFallback;
                const date = item.date || item.formattedDate || (item.createdAt ? formatReviewDate(item.createdAt) : '');
                const avatarUrl = extractAvatarUrl(item);

                const rawCategories = Array.isArray(item.categories)
                  ? item.categories
                  : Array.isArray(item.ratings)
                  ? item.ratings
                  : [];

                let ratingsList: RatingCategoryItem[] = [];
                if (rawCategories.length > 0) {
                  ratingsList = rawCategories.map((c: any) => ({
                    label: c.name || c.category || c.label || 'Rating',
                    rating: Number(c.stars ?? c.rating ?? c.score ?? 5),
                  }));
                } else {
                  const cat = item.categoryRatings || {};
                  const comm = Number(
                    item.communication ?? cat['Communication'] ?? cat.communication ?? item.stars ?? 5
                  );
                  const prof = Number(
                    item.professionalismRespect ??
                      item.professionalism ??
                      cat['Professionalism & Respect'] ??
                      cat.professionalism ??
                      item.stars ??
                      5
                  );
                  const pay = Number(
                    item.paymentReliability ??
                      item.paymentProcess ??
                      cat['Payment Reliability'] ??
                      cat.paymentReliability ??
                      item.stars ??
                      5
                  );
                  const clar = Number(
                    item.jobRequirementsClarity ??
                      item.jobClarity ??
                      cat['Job Requirements & Clarity'] ??
                      cat.jobRequirementsClarity ??
                      item.stars ??
                      5
                  );
                  const coop = Number(
                    item.cooperationCoordination ??
                      cat['Cooperation & Coordination'] ??
                      cat.cooperationCoordination ??
                      item.stars ??
                      5
                  );
                  const sat = Number(
                    item.overallSatisfaction ??
                      cat['Overall Satisfaction'] ??
                      cat.overallSatisfaction ??
                      item.stars ??
                      5
                  );

                  ratingsList = [
                    { label: strings.feedbackRating.communication, rating: comm },
                    { label: strings.feedbackRating.paymentProcess, rating: pay },
                    { label: strings.feedbackRating.cooperationCoordination, rating: coop },
                    { label: strings.feedbackRating.professionalism, rating: prof },
                    { label: strings.feedbackRating.jobClarity, rating: clar },
                    { label: strings.feedbackRating.overallSatisfaction, rating: sat },
                  ];
                }

                const reviewText = item.review || item.comment || item.feedback || '';
                const overallRating = Number(item.rating ?? item.stars ?? item.overallSatisfaction ?? 5);
                const workAgainRaw = String(item.wouldWorkAgain ?? item.wouldHireAgain ?? '').toLowerCase().trim();
                const workAgainStatus: 'yes' | 'not_sure' | 'no' =
                  workAgainRaw === 'no'
                    ? 'no'
                    : workAgainRaw === 'maybe' || workAgainRaw === 'not_sure'
                    ? 'not_sure'
                    : 'yes';
                const badgeStatus: 'would_hire_again' | 'would_not_hire_again' | 'maybe' =
                  workAgainStatus === 'yes'
                    ? 'would_hire_again'
                    : workAgainStatus === 'no'
                    ? 'would_not_hire_again'
                    : 'maybe';

                return {
                  id,
                  clientName,
                  clientRole,
                  date,
                  avatarUrl,
                  rating: overallRating,
                  ratings: ratingsList,
                  reviewText,
                  workAgainStatus,
                  badgeStatus,
                  jobTitle: item.jobTitle || item.job?.title || item.job?.jobTitle || '',
                  createdAt: item.createdAt,
                };
              });

              setSubmittedReviewList(mapped);

              const resAny = res as any;
              const overview = resAny.results?.overview || resAny.data?.overview;
              const totalCount =
                overview?.totalReviews ??
                resAny.results?.totalSubmitted ??
                resAny.results?.pagination?.totalCount ??
                resAny.data?.pagination?.total ??
                mapped.length;
              const sumStars = raw.reduce(
                (acc: number, curr: any) =>
                  acc + Number(curr.rating ?? curr.stars ?? curr.overallSatisfaction ?? 5),
                0
              );
              const averageRating =
                overview?.averageRating ??
                overview?.stars ??
                (raw.length > 0 ? Math.round((sumStars / raw.length) * 10) / 10 : 0);
              const subtitle = overview?.totalReviewsLabel || strings.feedbackRating.clientsYouHaveReviewed;

              setTotalReviewsGiven({
                totalCount: Number(totalCount),
                averageRating: Number(averageRating),
                subtitle,
              });
            } else {
              setSubmittedReviewList([]);
              setTotalReviewsGiven({
                totalCount: 0,
                averageRating: 0,
                subtitle: strings.feedbackRating.clientsYouHaveReviewed,
              });
            }
          } else {
            setSubmittedReviewList([]);
            setTotalReviewsGiven({
              totalCount: 0,
              averageRating: 0,
              subtitle: strings.feedbackRating.clientsYouHaveReviewed,
            });
          }
        }
      } catch (err) {
        devDebugger.error('Error fetching contractor feedback:', err);
        if (activeTab === strings.feedbackRating.receivedRatingTab) {
          setClientFeedbackList([]);
        } else {
          setSubmittedReviewList([]);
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

  const handleEditReview = (item: ContractorSubmittedReviewItem) => {
    navigation.navigate('RateClient', { jobId: item.id });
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
    performanceOverview,
    totalReviewsGiven,
    clientFeedbackList,
    submittedReviewList,
    handleEditReview,
    goBack,
  };
};

export default useContractorFeedbackViewModel;
