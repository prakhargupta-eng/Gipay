import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Animated,
  StyleProp,
  ViewStyle,
  InteractionManager,
  Easing,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import StarRatingView from '@components/StarRatingView';
import colors from '@styles/colors';
import strings from '@constants/strings';
import { horizontalScale, verticalScale } from '@styles/mixins';
import { Toast } from '@utils/ToastManager';
import JobService from '@config/jobService';
import { styles } from './styles';

interface AnimatedEntranceProps {
  delay?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const AnimatedEntrance: React.FC<AnimatedEntranceProps> = ({
  delay = 0,
  children,
  style,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    let isCancelled = false;

    const startAnimation = () => {
      if (isCancelled) return;
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 380,
          delay,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 380,
          delay,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    };

    // Ensure animation plays right as navigation transition settles
    const task = InteractionManager.runAfterInteractions(() => {
      startAnimation();
    });

    const fallbackTimer = setTimeout(() => {
      startAnimation();
    }, 120);

    return () => {
      isCancelled = true;
      task.cancel();
      clearTimeout(fallbackTimer);
    };
  }, [fadeAnim, slideAnim, delay]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

interface RateClientCategory {
  id: string;
  label: string;
}

const CONTRACTOR_RATING_CATEGORIES: RateClientCategory[] = [
  { id: 'communication', label: strings.feedbackRating.communication },
  { id: 'payment_reliability', label: strings.feedbackRating.paymentReliability },
  { id: 'cooperation_coordination', label: strings.feedbackRating.cooperationCoordination },
  { id: 'professionalism_respect', label: strings.feedbackRating.professionalismRespect },
  { id: 'job_clarity', label: strings.feedbackRating.jobClarity },
  { id: 'overall_satisfaction', label: strings.feedbackRating.overallSatisfaction },
];

export const RateClientScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { jobId, onRated } = route.params || {};

  // Star ratings start at 0 (unselected)
  const [ratings, setRatings] = useState<Record<string, number>>({
    communication: 0,
    payment_reliability: 0,
    cooperation_coordination: 0,
    professionalism_respect: 0,
    job_clarity: 0,
    overall_satisfaction: 0,
  });

  // Track unrated category errors
  const [ratingErrors, setRatingErrors] = useState<string[]>([]);

  // Would you like to work with this client again?
  const [workAgain, setWorkAgain] = useState<'yes' | 'no' | 'not_sure'>('yes');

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

  const handleReviewFocus = () => {
    isReviewFocusedRef.current = true;
    const scrollToEnd = () => scrollViewRef.current?.scrollToEnd({ animated: true });
    setTimeout(scrollToEnd, Platform.OS === 'ios' ? 250 : 150);
    setTimeout(scrollToEnd, 350);
  };

  const handleReviewBlur = () => {
    isReviewFocusedRef.current = false;
  };

  const handleSetRating = (categoryId: string, star: number) => {
    setRatings((prev) => ({
      ...prev,
      [categoryId]: Math.max(1, Math.min(5, star)),
    }));
    // Clear error for this category once user rates it
    setRatingErrors((prev) => prev.filter((id) => id !== categoryId));
  };

  const overallStars = useMemo(() => {
    const values = Object.values(ratings).filter((v) => v > 0);
    if (values.length === 0) return 0;
    const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
    return Math.max(1, Math.min(5, Math.round(avg)));
  }, [ratings]);

  const handleSubmit = async () => {
    if (!jobId) {
      Toast.show({ type: 'error', text2: strings.feedbackRating.jobIdMissing });
      return;
    }

    // Validate that all categories have been rated by the user
    const unrated = CONTRACTOR_RATING_CATEGORIES.filter(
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
        communication: ratings.communication,
        paymentReliability: ratings.payment_reliability,
        cooperationCoordination: ratings.cooperation_coordination,
        professionalismRespect: ratings.professionalism_respect,
        jobRequirementsClarity: ratings.job_clarity,
        overallSatisfaction: ratings.overall_satisfaction,
        wouldWorkAgain: workAgain,
        review: review.trim(),
      };

      const response = await JobService.rateClient(jobId, payload);

      if (response && response.success) {
        setReviewError(false);
        Toast.show({
          type: 'success',
          text2: response.message || strings.feedbackRating.ratingSubmittedSuccess,
        });
        onRated?.(overallStars);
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
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TopHeader
        title={strings.feedbackRating.screenTitle}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isKeyboardVisible && {
            paddingBottom: Platform.OS === 'android' ? verticalScale(180) : verticalScale(60),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        nestedScrollEnabled={true}
      >
        {/* Title without red asterisk */}
        <AnimatedEntrance delay={30}>
          <AppText style={styles.sectionTitle}>
            {strings.feedbackRating.overallWorkExperience}
          </AppText>
        </AnimatedEntrance>

        {/* 6 Rating Categories with smooth swipe & tap gesture StarRatingView */}
        {CONTRACTOR_RATING_CATEGORIES.map((cat, index) => {
          const currentRating = ratings[cat.id] ?? 0;
          const hasError = ratingErrors.includes(cat.id);
          return (
            <AnimatedEntrance key={cat.id} delay={80 + index * 50}>
              <View style={styles.categoryItem}>
                <View style={styles.categoryHeaderRow}>
                  <AppText style={[styles.categoryLabel, hasError && styles.categoryLabelError]}>
                    {cat.label}
                  </AppText>
                  {hasError && (
                    <AppText style={styles.categoryErrorText}>
                      {strings.feedbackRating.pleaseSelectRating}
                    </AppText>
                  )}
                </View>
                <StarRatingView
                  rating={currentRating}
                  onRatingChange={(newVal) => handleSetRating(cat.id, newVal)}
                  disabled={isSubmitting}
                  starSize={horizontalScale(32)}
                  spacing={horizontalScale(14)}
                />
              </View>
            </AnimatedEntrance>
          );
        })}

        {/* Question Card: Would you like to Work this client again? */}
        <AnimatedEntrance delay={80 + CONTRACTOR_RATING_CATEGORIES.length * 50}>
          <View style={styles.questionCard}>
            <AppText style={styles.questionTitle}>
              {strings.feedbackRating.workWithClientAgain}
            </AppText>
            <View style={styles.radioRow}>
              {/* Yes */}
              <TouchableOpacity
                style={styles.radioOption}
                activeOpacity={0.8}
                onPress={() => setWorkAgain('yes')}
              >
                <View style={[styles.radioCircle, workAgain === 'yes' && styles.radioCircleSelected]}>
                  {workAgain === 'yes' && (
                    <Image
                      source={require('@assets/images/common/tick.png')}
                      style={styles.radioCheckIcon}
                      resizeMode="contain"
                    />
                  )}
                </View>
                <AppText style={styles.radioLabel}>{strings.feedbackRating.yes}</AppText>
              </TouchableOpacity>

              {/* No */}
              <TouchableOpacity
                style={styles.radioOption}
                activeOpacity={0.8}
                onPress={() => setWorkAgain('no')}
              >
                <View style={[styles.radioCircle, workAgain === 'no' && styles.radioCircleSelected]}>
                  {workAgain === 'no' && (
                    <Image
                      source={require('@assets/images/common/tick.png')}
                      style={styles.radioCheckIcon}
                      resizeMode="contain"
                    />
                  )}
                </View>
                <AppText style={styles.radioLabel}>{strings.feedbackRating.no}</AppText>
              </TouchableOpacity>

              {/* Not Sure */}
              <TouchableOpacity
                style={styles.radioOption}
                activeOpacity={0.8}
                onPress={() => setWorkAgain('not_sure')}
              >
                <View style={[styles.radioCircle, workAgain === 'not_sure' && styles.radioCircleSelected]}>
                  {workAgain === 'not_sure' && (
                    <Image
                      source={require('@assets/images/common/tick.png')}
                      style={styles.radioCheckIcon}
                      resizeMode="contain"
                    />
                  )}
                </View>
                <AppText style={styles.radioLabel}>{strings.feedbackRating.notSure}</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </AnimatedEntrance>

        {/* Review input (without red asterisk, shows red border on error) */}
        <AnimatedEntrance delay={130 + CONTRACTOR_RATING_CATEGORIES.length * 50}>
          <AppText style={styles.reviewLabel}>
            {strings.feedbackRating.review}
          </AppText>
          <View style={[styles.reviewInputContainer, reviewError && styles.reviewInputContainerError]}>
            <TextInput
              style={styles.reviewInput}
              multiline
              numberOfLines={4}
              scrollEnabled={true}
              placeholder={strings.feedbackRating.writeReviewPlaceholder}
              placeholderTextColor={colors.ratingLabelGray || colors.gray || '#8E8E93'}
              value={review}
              onChangeText={(text) => {
                setReview(text);
                if (reviewError) {
                  setReviewError(false);
                }
              }}
              onFocus={handleReviewFocus}
              onBlur={handleReviewBlur}
              maxLength={500}
              editable={!isSubmitting}
            />
          </View>
          <AppText style={styles.charCounter}>{review.length}/500</AppText>
        </AnimatedEntrance>

        {/* Submit Review Button - only show when keyboard is off */}
        <AnimatedEntrance delay={180 + CONTRACTOR_RATING_CATEGORIES.length * 50}>
          {!isKeyboardVisible && (
            <TouchableOpacity
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
              activeOpacity={0.85}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <AppText style={styles.submitButtonText}>
                  {strings.feedbackRating.submitReview}
                </AppText>
              )}
            </TouchableOpacity>
          )}
        </AnimatedEntrance>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default RateClientScreen;
