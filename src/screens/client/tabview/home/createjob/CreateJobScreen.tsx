import React, { useRef, useState, useEffect } from 'react';
import { View, ScrollView, Image, StatusBar, Keyboard, Platform } from 'react-native';
import TopHeader from '@components/TopHeader';
import ConfirmationPopup from '@components/ConfirmationPopup';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import { verticalScale } from '@styles/mixins';
import styles from './styles';
import useCreateJobViewModel from './useCreateJobViewModel';
import {
  JobInfoSection,
  DateTimeSection,
  PayRateSection,
  DocumentUploadSection,
  RecurringJobSection,
  CreateJobBottomBar,
} from './components';

const CreateJobScreen: React.FC = () => {
  const {
    navigation,
    route,
    settings,
    isEdit,
    isEditable,
    isSubmitting,
    jobTitle,
    setJobTitle,
    description,
    setDescription,
    location,
    setLocation,
    setCoordinates,
    contractors,
    setContractors,
    certification,
    setCertification,
    payRate,
    setPayRate,
    certificationOptions,
    startDate,
    endDate,
    startTime,
    endTime,
    openStart,
    setOpenStart,
    openEnd,
    setOpenEnd,
    openStartTime,
    setOpenStartTime,
    openEndTime,
    setOpenEndTime,
    documents,
    isUploadingDoc,
    errors,
    setErrors,
    showDiscardPopup,
    confirmDiscard,
    cancelDiscard,
    handleBack,
    handlePickDocument,
    removeDocument,
    handlePreview,
    handleSaveAsDraft,
    handleUpdateJob,
    onConfirmStartDate,
    onConfirmEndDate,
    onConfirmStartTime,
    onConfirmEndTime,
    formatDate,
    formatTime,
    // Recurring state & actions
    isRecurring,
    nDays,
    setNDays,
    toggleRecurring,
    maxRecurringDays,
    minRecurringDays,
  } = useCreateJobViewModel();

  const scrollViewRef = useRef<ScrollView>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isRecurringFocused, setIsRecurringFocused] = useState(false);
  const isRecurringFocusedRef = useRef(false);
  const isInitialMountRef = useRef(true);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      const height = e.endCoordinates?.height || 280;
      setKeyboardHeight(height);
      if (isRecurringFocusedRef.current && !isEdit) {
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
      setIsRecurringFocused(false);
      isRecurringFocusedRef.current = false;
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [isEdit]);

  useEffect(() => {
    if (isEdit) return;
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    if (isRecurring) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }
  }, [isRecurring, isEdit]);

  const handleRecurringFocus = () => {
    if (isEdit) return;
    isRecurringFocusedRef.current = true;
    setIsRecurringFocused(true);
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleRecurringBlur = () => {
    isRecurringFocusedRef.current = false;
    setIsRecurringFocused(false);
  };

  const effectiveBottomPadding =
    keyboardHeight > 0
      ? keyboardHeight + verticalScale(20)
      : isRecurringFocused && !isEdit
      ? verticalScale(320)
      : verticalScale(40);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <TopHeader
        title={isEdit ? strings.client.createJob.editJobTitle : strings.client.createJob.screenTitle}
        onBack={handleBack}
      />

      <ConfirmationPopup
        visible={showDiscardPopup}
        onClose={cancelDiscard}
        onConfirm={confirmDiscard}
        message={strings.client.createJob.discardChangesTitle}
        subMessage={strings.client.createJob.discardChangesSub}
        confirmText={strings.client.createJob.discardChangesConfirm}
        cancelText={strings.client.createJob.discardChangesCancel}
        isDestructive={true}
      />

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: effectiveBottomPadding },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {isEdit && (
          <View style={styles.editNoticeContainer}>
            <Image source={require('@assets/images/common/info.png')} style={styles.editNoticeIcon} />
            <AppText style={styles.editNoticeText}>
              <AppText style={styles.noteBold}>{strings.client.createJob.editNoticeNote}</AppText>
              {isEditable
                ? strings.client.createJob.editNoticeFull
                : strings.client.createJob.editNoticePartial}
            </AppText>
          </View>
        )}

        {/* 1. Job Information */}
        <JobInfoSection
          jobTitle={jobTitle}
          onChangeJobTitle={(val) => {
            setJobTitle(val);
            setErrors((p) => ({ ...p, jobTitle: '' }));
          }}
          description={description}
          onChangeDescription={(val) => {
            setDescription(val);
            setErrors((p) => ({ ...p, description: '' }));
          }}
          location={location}
          onPressLocation={() => {
            if (!isEdit || isEditable) {
              navigation.navigate('LocationSearch', {
                currentLocation: location,
                onSelectLocation: (name: string, lat?: number, lng?: number) => {
                  setLocation(name);
                  if (lat !== undefined && lng !== undefined) {
                    setCoordinates({ lat, lng });
                  }
                  setErrors((p) => ({ ...p, location: '' }));
                },
              });
            }
          }}
          contractors={contractors}
          onChangeContractors={(val) => {
            const cleaned = val.replace(/[^0-9]/g, '');
            setContractors(cleaned);
            setErrors((p) => ({ ...p, contractors: '' }));
          }}
          certification={certification}
          onChangeCertification={(val) => {
            setCertification(val);
            setErrors((p) => ({ ...p, certification: '' }));
          }}
          certificationOptions={certificationOptions}
          errors={errors}
          isEdit={isEdit}
          isEditable={isEditable}
        />

        {/* 2. Date & Time */}
        <DateTimeSection
          startDate={startDate}
          endDate={endDate}
          startTime={startTime}
          endTime={endTime}
          openStart={openStart}
          openEnd={openEnd}
          openStartTime={openStartTime}
          openEndTime={openEndTime}
          setOpenStart={setOpenStart}
          setOpenEnd={setOpenEnd}
          setOpenStartTime={setOpenStartTime}
          setOpenEndTime={setOpenEndTime}
          onConfirmStartDate={onConfirmStartDate}
          onConfirmEndDate={onConfirmEndDate}
          onConfirmStartTime={onConfirmStartTime}
          onConfirmEndTime={onConfirmEndTime}
          formatDate={formatDate}
          formatTime={formatTime}
          errors={errors}
          isEdit={isEdit}
          isEditable={isEditable}
        />

        {/* 3. Hourly Pay Rate */}
        <PayRateSection
          payRate={payRate}
          onChangePayRate={(val) => {
            setPayRate(val);
            if (errors.payRate) setErrors((p) => ({ ...p, payRate: '' }));
          }}
          error={errors.payRate}
          isEdit={isEdit}
        />

        {/* 4. Document Upload */}
        <DocumentUploadSection
          documents={documents}
          isUploadingDoc={isUploadingDoc}
          onPickDocument={handlePickDocument}
          onRemoveDocument={removeDocument}
          maxDocumentSize={settings?.maxDocumentSize}
          maxDocumentSizeUnit={settings?.maxDocumentSizeUnit}
          isEdit={isEdit}
        />

        {/* 5. Recurring Jobs */}
        <RecurringJobSection
          isRecurring={isRecurring}
          toggleRecurring={toggleRecurring}
          nDays={nDays}
          setNDays={setNDays}
          error={errors.nDays}
          isEdit={isEdit}
          onFocus={handleRecurringFocus}
          onBlur={handleRecurringBlur}
          maxDays={maxRecurringDays}
          minDays={minRecurringDays}
          isDisable={isEdit}
        />
      </ScrollView>

      {/* Bottom Action Buttons */}
      <CreateJobBottomBar
        isEdit={isEdit}
        isDraft={Boolean(route.params?.draftData)}
        isSubmitting={isSubmitting}
        isUploadingDoc={isUploadingDoc}
        onUpdateJob={handleUpdateJob}
        onSaveAsDraft={handleSaveAsDraft}
        onPreview={handlePreview}
      />
    </View>
  );
};

export default CreateJobScreen;
