import React, { useRef, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StyleProp,
  ViewStyle,
  InteractionManager,
  Easing,
} from 'react-native';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import DropdownField from '@components/DropdownField';
import StarRatingView from '@components/StarRatingView';
import SelectedContractorCard from '@components/SelectedContractorCard';
import colors from '@styles/colors';
import strings from '@constants/strings';
import { horizontalScale, verticalScale } from '@styles/mixins';
import { useClientRatingViewModel } from './useClientRatingViewModel';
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

export const ClientRatingScreen: React.FC = () => {
  const {
    categories,
    contractorOptions,
    selectedContractorId,
    setSelectedContractorId,
    contractorName,
    contractorRole,
    hourlyRateText,
    dateRangeText,
    timeRangeText,
    selectedContractor,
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
  } = useClientRatingViewModel();

  return (
    <KeyboardAvoidingView
      style={styles.screenContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TopHeader
        title={strings.feedbackRating.screenTitle}
        onBack={handleBack}
        backgroundColor={colors.white}
      />

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.screenScrollContent,
          isKeyboardVisible && {
            paddingBottom: Platform.OS === 'android' ? verticalScale(180) : verticalScale(60),
          },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        nestedScrollEnabled={true}
      >
        {/* Contractor Name Selector & Selected Contractor Card Component */}
        <AnimatedEntrance delay={0}>
          <AppText style={styles.contractorSelectLabel}>
            {strings.feedbackRating.contractorName}
          </AppText>
          <DropdownField
            label=""
            placeholder={strings.feedbackRating.selectContractorPlaceholder}
            data={
              contractorOptions.length > 0
                ? contractorOptions
                : [{ label: contractorName, value: 'default' }]
            }
            value={selectedContractorId || 'default'}
            onChange={setSelectedContractorId}
            wrapperStyle={{ marginTop: 0, marginBottom: 16 }}
          />

          <SelectedContractorCard
            profileImage={selectedContractor?.profileImage || selectedContractor?.profileImageUrl}
            name={contractorName}
            role={contractorRole}
            hourlyRateText={hourlyRateText}
            dateRangeText={dateRangeText}
            timeRangeText={timeRangeText}
          />
        </AnimatedEntrance>

        {/* Overall Work Experience Header (without red asterisk) */}
        <AnimatedEntrance delay={70}>
          <AppText style={styles.sectionTitle}>
            {strings.feedbackRating.overallWorkExperience}
          </AppText>
        </AnimatedEntrance>

        {/* 6 Rating Categories with smooth swipe & tap gesture StarRatingView */}
        {categories.map((cat, index) => {
          const currentRating = ratings[cat.id] ?? 0;
          const hasError = ratingErrors.includes(cat.id);
          return (
            <AnimatedEntrance key={cat.id} delay={120 + index * 45}>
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
                  style={styles.starRatingContainer}
                />
              </View>
            </AnimatedEntrance>
          );
        })}

        {/* Question Card: Would you like to hire this contractor again? */}
        <AnimatedEntrance delay={120 + categories.length * 45}>
          <View style={styles.questionCard}>
            <AppText style={styles.questionTitle}>
              {strings.feedbackRating.hireContractorAgain}
            </AppText>
            <View style={styles.radioRow}>
              {/* Yes */}
              <TouchableOpacity
                style={styles.radioOption}
                activeOpacity={0.8}
                onPress={() => setHireAgain('yes')}
              >
                <View style={[styles.radioCircle, hireAgain === 'yes' && styles.radioCircleSelected]}>
                  {hireAgain === 'yes' && (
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
                onPress={() => setHireAgain('no')}
              >
                <View style={[styles.radioCircle, hireAgain === 'no' && styles.radioCircleSelected]}>
                  {hireAgain === 'no' && (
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
                onPress={() => setHireAgain('not_sure')}
              >
                <View style={[styles.radioCircle, hireAgain === 'not_sure' && styles.radioCircleSelected]}>
                  {hireAgain === 'not_sure' && (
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
        <AnimatedEntrance delay={160 + categories.length * 45}>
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
              onChangeText={handleReviewChange}
              onFocus={handleReviewFocus}
              onBlur={handleReviewBlur}
              maxLength={500}
              editable={!isSubmitting}
            />
          </View>
          <AppText style={styles.charCounter}>{review.length}/500</AppText>
        </AnimatedEntrance>

        {/* Submit Review Button - only show when keyboard is off */}
        <AnimatedEntrance delay={200 + categories.length * 45}>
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

export default ClientRatingScreen;
