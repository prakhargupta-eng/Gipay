import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Keyboard, Platform, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import strings from '@constants/strings';
import { Toast } from '@utils/ToastManager';
import JobService from '@config/jobService';
import { formatLocalDateString, getLocalDateTime, formatTime } from '@utils/dateUtils';
import { devDebugger } from '@utils/devDebugger';

export interface ClientRatingCategory {
  id: string;
  label: string;
}

export const useClientRatingViewModel = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { jobId, contractorList = [], jobData: initialJobData, onRated } = route.params || {};

  const [jobData, setJobData] = useState<any>(initialJobData || null);
  const [contractors, setContractors] = useState<any[]>(contractorList || []);

  useEffect(() => {
    let isMounted = true;
    const fetchJobDetails = async () => {
      if (!jobId) return;
      try {
        const response = await JobService.getJobDetails(jobId);
        if (response && response.success && response.data && isMounted) {
          const details = response.data?.results ?? response.data?.data ?? response.data;
          setJobData((prev: any) => ({
            ...details,
            ...prev,
            startDate: prev?.startDate || details?.startDate,
            endDate: prev?.endDate || details?.endDate,
            startTime: prev?.startTime || details?.startTime,
            endTime: prev?.endTime || details?.endTime,
            hourlyRate:
              prev?.hourlyRate != null && prev?.hourlyRate !== ''
                ? prev.hourlyRate
                : details?.hourlyRate ?? details?.rate ?? details?.payRate,
            role: prev?.role || details?.role || details?.category || details?.title,
          }));

          setContractors((prevList) => {
            const resolvedRate = details?.hourlyRate ?? details?.rate ?? details?.payRate;
            if (!prevList || prevList.length === 0) {
              const list = details?.assignedContractors || details?.contractors || [];
              if (list.length > 0) {
                return list.map((c: any) => ({
                  contractorId: c.contractorId || c.userId || c._id || c.id,
                  contractorName: c.contractorName || c.name || c.user?.name || 'Contractor',
                  name: c.contractorName || c.name || c.user?.name || 'Contractor',
                  profileImage: c.profileImage || c.profileImageUrl || c.user?.profileImage,
                  profileImageUrl: c.profileImageUrl || c.profileImage || c.user?.profileImage,
                  role: c.role || details?.role || details?.title,
                  hourlyRate: c.hourlyRate || resolvedRate,
                }));
              }
              return prevList;
            }

            return prevList.map((c: any) => ({
              ...c,
              hourlyRate: c.hourlyRate || resolvedRate,
              role: c.role || details?.role || details?.title || c.role,
            }));
          });
        }
      } catch (error) {
        devDebugger.error('Error fetching job details for rating screen:', error);
      }
    };

    fetchJobDetails();
    return () => {
      isMounted = false;
    };
  }, [jobId]);

  // Categories definition
  const categories: ClientRatingCategory[] = useMemo(
    () => [
      { id: 'overall_satisfaction', label: strings.feedbackRating.overallSatisfaction },
      { id: 'responsiveness', label: strings.feedbackRating.responsiveness },
      { id: 'teamwork_collaboration', label: strings.feedbackRating.teamworkCollaboration },
      { id: 'communication', label: strings.feedbackRating.communication },
      { id: 'punctuality', label: strings.feedbackRating.punctuality },
      { id: 'quality_of_work', label: strings.feedbackRating.qualityOfWork },
    ],
    []
  );

  // Contractor dropdown options
  const contractorOptions = useMemo(() => {
    return contractors.map((c: any) => ({
      label: c.contractorName || c.name || 'Contractor',
      value: c.contractorId || c._id || c.id || c.userId,
    }));
  }, [contractors]);

  // Selected Contractor ID
  const [selectedContractorId, setSelectedContractorId] = useState<string>(() => {
    if (contractorList.length > 0) {
      return (
        contractorList[0].contractorId ||
        contractorList[0]._id ||
        contractorList[0].id ||
        contractorList[0].userId ||
        ''
      );
    }
    return '';
  });

  useEffect(() => {
    if (contractors.length > 0 && !selectedContractorId) {
      const firstId =
        contractors[0].contractorId ||
        contractors[0]._id ||
        contractors[0].id ||
        contractors[0].userId;
      setSelectedContractorId(firstId);
    }
  }, [contractors, selectedContractorId]);

  const selectedContractor = useMemo(() => {
    return (
      contractors.find(
        (c: any) =>
          (c.contractorId || c._id || c.id || c.userId) === selectedContractorId
      ) || contractors[0] || null
    );
  }, [contractors, selectedContractorId]);

  // Star ratings start at 0 (unselected)
  const [ratings, setRatings] = useState<Record<string, number>>({
    overall_satisfaction: 0,
    responsiveness: 0,
    teamwork_collaboration: 0,
    communication: 0,
    punctuality: 0,
    quality_of_work: 0,
  });

  // Track unrated category errors
  const [ratingErrors, setRatingErrors] = useState<string[]>([]);

  // Would you like to hire this contractor again?
  const [hireAgain, setHireAgain] = useState<'yes' | 'no' | 'not_sure'>('yes');

  // Review comment & validation state
  const [review, setReview] = useState('');
  const [reviewError, setReviewError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Keyboard visibility and scroll handling
  const scrollViewRef = useRef<ScrollView>(null);
  const isReviewFocusedRef = useRef(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setIsKeyboardVisible(true);
      if (isReviewFocusedRef.current) {
        const scrollToEnd = () => scrollViewRef.current?.scrollToEnd({ animated: true });
        setTimeout(scrollToEnd, 100);
        setTimeout(scrollToEnd, 300);
      }
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const handleReviewFocus = useCallback(() => {
    isReviewFocusedRef.current = true;
    const scrollToEnd = () => scrollViewRef.current?.scrollToEnd({ animated: true });
    setTimeout(scrollToEnd, Platform.OS === 'ios' ? 250 : 150);
    setTimeout(scrollToEnd, 350);
  }, []);

  const handleReviewBlur = useCallback(() => {
    isReviewFocusedRef.current = false;
  }, []);

  const handleSetRating = useCallback((categoryId: string, star: number) => {
    setRatings((prev) => ({
      ...prev,
      [categoryId]: Math.max(1, Math.min(5, star)),
    }));
    // Clear error for this category once user rates it
    setRatingErrors((prev) => prev.filter((id) => id !== categoryId));
  }, []);

  const handleReviewChange = useCallback((text: string) => {
    setReview(text);
    setReviewError(false);
  }, []);

  const overallStars = useMemo(() => {
    const values = Object.values(ratings).filter((v) => v > 0);
    if (values.length === 0) return 0;
    const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
    return Math.max(1, Math.min(5, Math.round(avg)));
  }, [ratings]);

  const handleSubmit = useCallback(async () => {
    if (!jobId) {
      Toast.show({ type: 'error', text2: strings.feedbackRating.jobIdMissing });
      return;
    }

    if (!selectedContractorId && contractorList.length > 0) {
      Toast.show({ type: 'error', text2: strings.feedbackRating.selectContractorError });
      return;
    }

    // Validate that all categories have been rated by the user
    const unrated = categories.filter(
      (cat) => !ratings[cat.id] || ratings[cat.id] <= 0
    ).map((cat) => cat.id);

    if (unrated.length > 0) {
      setRatingErrors(unrated);
      Toast.show({
        type: 'error',
        text2: strings.feedbackRating.pleaseRateAllCategories,
      });
      return;
    }

    if (!review.trim()) {
      setReviewError(true);
      Toast.show({ type: 'error', text2: strings.feedbackRating.pleaseWriteReview });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        contractorId:
          selectedContractorId ||
          selectedContractor?.contractorId ||
          selectedContractor?._id ||
          selectedContractor?.id ||
          selectedContractor?.userId,
        overallSatisfaction: ratings.overall_satisfaction,
        responsiveness: ratings.responsiveness,
        teamworkCollaboration: ratings.teamwork_collaboration,
        communication: ratings.communication,
        punctuality: ratings.punctuality,
        qualityOfWork: ratings.quality_of_work,
        wouldHireAgain: hireAgain,
        review: review.trim(),
      };

      const response = await JobService.submitRating(jobId, payload);

      if (response && response.success) {
        setReviewError(false);
        Toast.show({
          type: 'success',
          text2: response.message || strings.feedbackRating.ratingSubmittedSuccess,
        });
        onRated?.(payload);
        navigation.goBack();
      } else {
        const errMsg =
          response?.message ||
          response?.error?.message ||
          strings.feedbackRating.ratingSubmitFailed;
        Toast.show({ type: 'error', text2: errMsg });
      }
    } catch (error: any) {
      const errMsg =
        error?.response?.data?.message ||
        error?.response?.data?.error?.message ||
        error?.message ||
        strings.feedbackRating.ratingSubmitFailed;
      Toast.show({ type: 'error', text2: errMsg });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    jobId,
    selectedContractorId,
    contractorList.length,
    review,
    overallStars,
    ratings,
    selectedContractor,
    hireAgain,
    onRated,
    navigation,
  ]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Formatted metadata derived strictly from data
  const contractorName = selectedContractor?.contractorName || selectedContractor?.name || '';
  const contractorRole =
    selectedContractor?.role ||
    selectedContractor?.category ||
    jobData?.role ||
    jobData?.category ||
    jobData?.title ||
    jobData?.jobTitle ||
    '';

  const resolvedHourlyRate =
    selectedContractor?.hourlyRate ??
    jobData?.hourlyRate ??
    jobData?.rate ??
    jobData?.payRate;

  const hourlyRateText =
    resolvedHourlyRate != null && resolvedHourlyRate !== ''
      ? `${strings.feedbackRating.hourlyRatePrefix} $${resolvedHourlyRate}/h`
      : '';

  // Format date and time using getLocalDateTime
  const startLocal = useMemo(() => getLocalDateTime(jobData?.startDate), [jobData?.startDate]);
  const endLocal = useMemo(() => getLocalDateTime(jobData?.endDate), [jobData?.endDate]);

  const dateRangeText = useMemo(() => {
    if (jobData?.dateRangeDisplay) return jobData.dateRangeDisplay;
    const sDate = startLocal.date !== 'N/A' ? startLocal.date : '';
    const eDate = endLocal.date !== 'N/A' ? endLocal.date : '';
    if (sDate && eDate) {
      return `${sDate} - ${eDate}`;
    }
    return sDate || eDate || '';
  }, [jobData?.dateRangeDisplay, startLocal.date, endLocal.date]);

  const timeRangeText = useMemo(() => {
    if (jobData?.timeRangeDisplay) return jobData.timeRangeDisplay;
    const sTime = jobData?.startTime || (startLocal.time !== 'N/A' ? startLocal.time : '');
    const eTime = jobData?.endTime || (endLocal.time !== 'N/A' ? endLocal.time : '');
    if (sTime && eTime) {
      return `${sTime} - ${eTime}`;
    }
    return sTime || eTime || '';
  }, [jobData?.timeRangeDisplay, jobData?.startTime, jobData?.endTime, startLocal.time, endLocal.time]);

  return {
    categories,
    contractorOptions,
    selectedContractorId,
    setSelectedContractorId,
    selectedContractor,
    contractorName,
    contractorRole,
    hourlyRateText,
    dateRangeText,
    timeRangeText,
    ratings,
    ratingErrors,
    handleSetRating,
    hireAgain,
    setHireAgain,
    review,
    handleReviewChange,
    reviewError,
    scrollViewRef,
    isKeyboardVisible,
    handleReviewFocus,
    handleReviewBlur,
    isSubmitting,
    handleSubmit,
    handleBack,
  };
};

export default useClientRatingViewModel;
