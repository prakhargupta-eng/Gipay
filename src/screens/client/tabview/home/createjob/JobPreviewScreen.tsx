import { formatCurrency } from '@utils/currencyUtils';
import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import CustomToast from '@components/CustomToast';
import LottieView from 'lottie-react-native';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  StatusBar,
  BackHandler
} from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { ClientAppStackParamList } from '@navigation/client/ClientAppStack';
import styles from './styles';
import colors from '@styles/colors';
import strings from '@constants/strings';
import JobService from '@config/jobService';
import TopHeader from '@components/TopHeader';
import CustomButton from '@components/CustomButton';
import { verticalScale, horizontalScale } from '@styles/mixins';
import AppText from '@components/AppText';
import { formatLocalDateString } from '@utils/dateUtils';
import ConfirmationPopup from '@components/ConfirmationPopup';
import { devDebugger } from '@utils/devDebugger';
import { getFileIcon } from '@utils/fileUtils';
import { getCloudFrontUrl } from '@utils/awsUploadHelper';
import { useJobStore } from '@store/useJobStore';
import { useUserStore } from '@store/useUserStore';
import AuthService from '@config/authService';

type JobPreviewRouteProp = RouteProp<ClientAppStackParamList, 'JobPreview'>;

const resolveJobIdFromResponse = (res: any): string => {
  const d = res?.data ?? res;
  return (
    d?.schedule?.lastGeneratedJobId ||
    d?.occurrences?.[0]?.id ||
    d?.occurrences?.[0]?._id ||
    d?.schedule?._id ||
    d?.schedule?.id ||
    d?.id ||
    d?._id ||
    res?.id ||
    res?._id ||
    ''
  );
};

const JobPreviewScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<JobPreviewRouteProp>();
  const { jobData, isCommingfromDraft, jobId } = route.params;
  const initialJobId = jobId || jobData?.id || jobData?._id || '';

  const setCurrentJobId = useJobStore((state) => state.setCurrentJobId);
  const clientProfile = useUserStore((state) => state.clientProfile);
  const userOrgName = useUserStore((state) => state.organizationName);

  const displayCompanyName = useMemo(() => {
    return (
      userOrgName ||
      clientProfile?.organizationName ||
      (clientProfile as any)?.organisationName ||
      clientProfile?.profile?.organizationName ||
      (clientProfile as any)?.profile?.organisationName ||
      (jobData as any)?.organizationName ||
      (jobData as any)?.company ||
      strings.client.createJob.defaultCompanyName
    );
  }, [userOrgName, clientProfile, jobData]);

  useEffect(() => {
    if (!userOrgName && !clientProfile?.profile?.organizationName && !clientProfile?.organizationName) {
      AuthService.getClientProfile().then((res) => {
        if (res.success && res.data) {
          useUserStore.getState().setClientProfile(res.data);
        }
      }).catch(() => {});
    }
  }, [userOrgName, clientProfile]);

  const [isPosting, setIsPosting] = useState(false);
  const toastRef = useRef<any>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showInsufficientBalance, setShowInsufficientBalance] = useState(false);

  useEffect(() => {
    if (initialJobId) {
      setCurrentJobId(initialJobId);
    }
  }, [initialJobId, setCurrentJobId]);

  const handleBack = () => navigation.goBack();

  // Disable iOS swipe back gesture when success modal is open
  useEffect(() => {
    navigation.setOptions({
      gestureEnabled: !showSuccessModal,
    });
  }, [navigation, showSuccessModal]);

  // Explicitly handle the Android Hardware Back Button (bottom back button)
  useFocusEffect(
    useCallback(() => {
      const onHardwareBackPress = () => {
        if (showSuccessModal) {
          // Block the physical back button action when the success modal is open
          return true; // return true stops the default back action
        }

        // If modal is NOT open, allow the default back action (return false)
        return false;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onHardwareBackPress
      );

      return () => subscription.remove();
    }, [showSuccessModal])
  );

  const handleErrorResponse = (response: any, fallbackMessage: string = 'Something went wrong') => {
    const message = response?.message || fallbackMessage;
    const isInsufficientBalance = response?.error?.details?.isInsufficientBalance;

    if (isInsufficientBalance) {
      setShowInsufficientBalance(true);
    } else {
      toastRef.current?.show({
        type: 'error',
        text2: message,
      });
    }
  };

  const documentsToDisplay = useMemo(() => {
    let rawList: any[] = [];
    if (Array.isArray(jobData?.selectedDocs) && jobData.selectedDocs.length > 0) {
      rawList = jobData.selectedDocs;
    } else if (Array.isArray(jobData?.postOrderDocuments)) {
      rawList = jobData.postOrderDocuments;
    }

    return rawList.map((doc: any) => {
      if (typeof doc === 'string') {
        const fileName = doc.split('/').pop()?.split('?')[0] || 'document';
        return {
          name: fileName,
          fileName,
          s3Url: doc,
          url: doc,
          uri: doc,
        };
      }
      const rawUrl = doc?.s3Url || doc?.url || doc?.fileUrl || doc?.uri || '';
      const fileName = doc?.fileName || doc?.name || (typeof rawUrl === 'string' ? rawUrl.split('/').pop()?.split('?')[0] : '') || 'document';
      return {
        ...doc,
        name: fileName,
        fileName,
        s3Url: rawUrl || doc?.s3Url,
        url: rawUrl || doc?.url,
        uri: doc?.uri || rawUrl,
      };
    });
  }, [jobData]);

  const handleOpenDocument = (doc: any) => {
    const targetUrl = doc?.s3Url || doc?.url || doc?.fileUrl || doc?.uri;
    if (!targetUrl) {
      toastRef.current?.show({
        type: 'error',
        text2: 'Document URL not found.',
      });
      return;
    }

    const fullUrl = getCloudFrontUrl(targetUrl);
    navigation.navigate('WebView', {
      url: fullUrl,
      title: doc?.fileName || doc?.name || 'Document Preview',
    });
  };

  const handlePostJob = async () => {
    try {
      setIsPosting(true);

      const postOrderDocuments = [...(jobData.postOrderDocuments || [])];

      const {
        selectedDocs,
        certificationNames,
        saveAsDraft,
        _id,
        id,
        isRecurring,
        recurringType,
        recurringFrequency,
        frequency,
        maxOccurrences,
        isRecurringOccurrence,
        nDays,
        ...restJobData
      } = jobData;

      const draftId = _id || id || jobData._id || jobData.id || route.params?.jobData?._id || route.params?.jobData?.id;

      const isRecurringJob =
        typeof isRecurring === 'boolean'
          ? isRecurring
          : Boolean(jobData.isRecurring || isRecurringOccurrence || jobData.isRecurringOccurrence);

      const parsedNDays = Number.parseInt(nDays ?? jobData.nDays, 10);

      const recurringParams = isRecurringJob
        ? {
            isRecurring: true,
            nDays: !isNaN(parsedNDays) && parsedNDays > 0 ? parsedNDays : 1,
          }
        : {
            isRecurring: false,
          };

      if (isCommingfromDraft || Boolean(draftId && (route.params as any)?.isEditing)) {
        const payload = {
          ...restJobData,
          requiredCertifications: jobData.requiredCertifications,
          ...(postOrderDocuments.length > 0 ? { postOrderDocuments } : {}),
          ...recurringParams,
        };

        devDebugger.log("FINAL PUBLISH PAYLOAD:", payload);

        const response = await JobService.publishJob(draftId, payload);
        if (response.success) {
          const publishedId = resolveJobIdFromResponse(response) || draftId || initialJobId;
          devDebugger.log("Extracted publishedId:", publishedId);
          setCurrentJobId(publishedId);
          setShowSuccessModal(true);
        } else {
          handleErrorResponse(response, 'Failed to publish job');
        }
        return;
      }

      const payload = {
        ...restJobData,
        requiredCertifications: jobData.requiredCertifications,
        saveAsDraft: false,
        ...(postOrderDocuments.length > 0 ? { postOrderDocuments } : {}),
        ...recurringParams,
      };

      devDebugger.log("FINAL PAYLOAD:", payload);

      const response = await JobService.createJob(payload);

      if (response.success) {
        devDebugger.log("CREATE JOB RESPONSE:", JSON.stringify(response, null, 2));
        const newJobId = resolveJobIdFromResponse(response) || initialJobId;
        devDebugger.log("Extracted newJobId:", newJobId);
        setCurrentJobId(newJobId);
        setShowSuccessModal(true);
      } else {
        handleErrorResponse(response, 'Failed to post job');
      }
    } catch (error: any) {
      handleErrorResponse(error, 'Something went wrong');
    } finally {
      setIsPosting(false);
    }
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    navigation.pop(2); // Go back to Home/Jobs
  };

  const handleInviteFromModal = () => {
    setShowSuccessModal(false);
    const targetJobId = useJobStore.getState().currentJobId || initialJobId || '';
    devDebugger.log("handleInviteFromModal navigating to InviteContractors with targetJobId:", targetJobId);
    navigation.navigate('InviteContractors', { jobId: targetJobId, jobData });
  };


  const DetailItem = ({ icon, text, containerStyle }: { icon: any; text: string; containerStyle?: any }) => (
    <View style={[styles.detailRow, containerStyle]}>
      <Image source={icon} style={styles.detailIcon} />
      <AppText style={styles.detailText} ellipsizeMode="tail">{text}</AppText>
    </View>
  );

  const renderSuccessModal = () => (
    <Modal
      transparent
      visible={showSuccessModal}
      animationType="fade"
      onRequestClose={() => { }}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={handleCloseModal}>
            <Image source={require('@assets/images/common/closeIcon.png')} style={styles.closeIcon} />
          </TouchableOpacity>

          <LottieView
            source={require('@assets/animation/SuccessCheck.json')}
            autoPlay
            loop={false}
            style={styles.successImage}
          />

          <AppText style={[styles.modalTitle, { color: colors.successGreen }]}>
            {strings.client.createJob.successModal.title}
          </AppText>
          <AppText style={styles.modalDescription}>
            {strings.client.createJob.successModal.description}
          </AppText>

          <TouchableOpacity style={styles.modalButton} onPress={handleInviteFromModal}>
            <AppText style={styles.modalButtonText}>
              {strings.client.createJob.successModal.buttonText}
            </AppText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <TopHeader
        title="Preview Job"
        onBack={handleBack}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerSheetRow}>
          <View style={styles.headerSheet}>
            <AppText style={styles.jobTitleSheet} numberOfLines={2} ellipsizeMode="tail">{jobData.title}</AppText>
            <AppText style={styles.companyNameSheet} numberOfLines={1}>{displayCompanyName}</AppText>
          </View>
          <TouchableOpacity style={styles.editButtonSmall} onPress={handleBack}>
            <AppText style={styles.editButtonTextSmall}>{strings.client.createJob.edit}</AppText>
          </TouchableOpacity>
        </View>

        <View style={styles.detailsGrid}>
          <DetailItem icon={require('@assets/images/common/doller.png')} text={`Job Rate: ${formatCurrency(jobData.hourlyRate)}/h`} />
          <DetailItem icon={require('@assets/images/common/pinLocation.png')} text={jobData.location} />
          <View style={[styles.rowItemContainer, { gap: 8 }]}>
            <Image source={require('@assets/images/common/calander.png')} style={[styles.detailIcon, { marginRight: 4 }]} />
            <AppText style={[styles.detailText, { flex: 0, marginRight: 8 }]} numberOfLines={1}>
              {`${formatLocalDateString(jobData.startDate)} - ${formatLocalDateString(jobData.endDate)}`}
            </AppText>

            <Image source={require('@assets/images/common/blackClock.png')} style={[styles.detailIcon, { marginRight: 4 }]} />
            <AppText style={[styles.detailText, { flex: 0 }]} numberOfLines={1}>
              {`${jobData.startTime} - ${jobData.endTime}`}
            </AppText>
          </View>
        </View>

        <AppText style={styles.sectionTitleSheet}>{strings.common.description}</AppText>
        <View style={styles.contentBoxSheet}>
          <AppText style={styles.descriptionTextSheet}>{jobData.description}</AppText>
        </View>

        <View style={styles.contractorRowSheet}>
          <AppText style={styles.sectionTitleSheet}>{strings.client.createJob.requiredContractorLabel}</AppText>
          <View style={styles.countBox}>
            <AppText style={styles.countText}>{jobData.contractorsRequired}</AppText>
          </View>
        </View>

        <AppText style={styles.sectionTitleSheet}>{strings.client.createJob.requiredCertification}</AppText>
        <View style={styles.contentBoxSheet}>
          {jobData.certificationNames && jobData.certificationNames.length > 0 ? (
            jobData.certificationNames.map((cert: string, idx: number) => (
              <View key={idx}>
                <AppText style={styles.bulletItem}>• {cert}</AppText>
              </View>
            ))
          ) : (
            <AppText style={styles.descriptionTextSheet}>{strings.client.createJob.noCertifications}</AppText>
          )}
        </View>

        {Boolean(jobData?.isRecurring) && (
          <>
            <AppText style={styles.sectionTitleSheet}>{strings.common.recurringJob}</AppText>
            <View style={styles.contentBoxSheet}>
              <View style={styles.recurringPreviewRow}>
                <AppText style={styles.recurringPreviewLabel}>{strings.common.repeatEvery}</AppText>
                <View style={styles.recurringBadge}>
                  <AppText style={styles.recurringBadgeText}>
                    {`${jobData.nDays || 1} ${Number(jobData.nDays || 1) === 1 ? 'Day' : 'Days'}`}
                  </AppText>
                </View>
              </View>
            </View>
          </>
        )}

        {documentsToDisplay.length > 0 && (
          <View style={styles.previewDocSection}>
            <AppText style={styles.sectionTitleSheet}>
              {strings.client.createJob.uploadedDocuments}
            </AppText>
            <View style={styles.previewDocsList}>
              {documentsToDisplay.map((doc: any, index: number) => {
                const docName = doc.fileName || doc.name || 'document';
                const fileIconSource = getFileIcon(doc.s3Url || doc.url || doc.uri);

                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.docItemRow}
                    activeOpacity={0.7}
                    onPress={() => handleOpenDocument(doc)}
                  >
                    <View style={styles.docPreviewBox}>
                      <Image
                        source={fileIconSource}
                        style={styles.docIconLarge}
                        resizeMode="contain"
                      />
                    </View>
                    <AppText style={styles.docNameText} numberOfLines={3}>
                      {docName}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footerSheet}>
        <CustomButton
          title={strings.client.createJob.jobPost}
          onPress={handlePostJob}
          loading={isPosting}
          style={{ flex: 1, marginBottom: verticalScale(30) }}
          disabled={isPosting}
        />
      </View>

      {renderSuccessModal()}
      <ConfirmationPopup
        visible={showInsufficientBalance}
        onClose={() => setShowInsufficientBalance(false)}
        onConfirm={() => {
          setShowInsufficientBalance(false);
          navigation.navigate('AddAmountMethod');
        }}
        animationSource={require('@assets/animation/addMoney.json')}
        iconContainerStyle={{ width: horizontalScale(140), height: horizontalScale(140) }}
        message={strings.client.createJob.insufficientBalanceDesc}
        cancelText={strings.client.createJob.cancel}
        confirmText={strings.client.createJob.addMoney}
      />
      <CustomToast ref={toastRef} />
    </View>
  );
};

export default JobPreviewScreen;
