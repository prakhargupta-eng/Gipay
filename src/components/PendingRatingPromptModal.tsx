import React, { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native';
import ConfirmationPopup from '@components/ConfirmationPopup';
import AppText from '@components/AppText';
import JobService from '@config/jobService';
import NotificationService from '@utils/NotificationService';
import { devDebugger } from '@utils/devDebugger';
import { navigate, navigationRef } from '@navigation/NavigationService';
import { useAuth } from '@context/AuthContext';
import { useUserStore } from '@store/useUserStore';
import { useRatingPromptStore, PendingRatingPromptItem } from '@store/useRatingPromptStore';
import fonts from '@assets/Fonts';
import colors from '@styles/colors';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';

export type { PendingRatingPromptItem };

interface PendingRatingPromptModalProps {
  userType?: 'client' | 'contractor';
}

const PendingRatingPromptModal: React.FC<PendingRatingPromptModalProps> = ({ userType: propUserType }) => {
  const { userType: authUserType } = useAuth();
  const userType = propUserType || authUserType;

  const { visible, prompt: currentPrompt, showPrompt, hidePrompt } = useRatingPromptStore();
  const { clientTabIndex, contractorTabIndex } = useUserStore();
  const hasCheckedRef = useRef(false);

  const [currentRouteName, setCurrentRouteName] = useState<string | undefined>(() => {
    try {
      return navigationRef.isReady() ? navigationRef.getCurrentRoute()?.name : undefined;
    } catch {
      return undefined;
    }
  });

  useEffect(() => {
    const updateRoute = () => {
      try {
        if (navigationRef.isReady()) {
          const route = navigationRef.getCurrentRoute();
          setCurrentRouteName(route?.name);
        }
      } catch (err) {
        devDebugger.error('Error getting current route:', err);
      }
    };

    updateRoute();
    const unsubscribe = navigationRef.addListener('state', updateRoute);
    return unsubscribe;
  }, []);

  // Show rating popup ONLY on the Home screen (Client Home: HomeScreen.tsx, Contractor Home: homeScreen/index.tsx).
  // Non of any other page or other tab in the app should show it.
  const isHomeScreen = useMemo(() => {
    if (!currentRouteName) {
      return false;
    }
    if (userType === 'contractor') {
      return currentRouteName === 'ContractorTabs' && contractorTabIndex === 0;
    }
    return currentRouteName === 'ClientTabBar' && clientTabIndex === 0;
  }, [currentRouteName, userType, contractorTabIndex, clientTabIndex]);

  const checkPendingRating = useCallback(async () => {
    try {
      // Do not show rating popup if app was opened via push notification flow
      if (NotificationService.isOpenedFromNotification || NotificationService.initialNotificationPayload) {
        devDebugger.log('🚫 Skipping rating prompt: user entered app via push notification flow');
        return;
      }

      // Check cold launch notifications directly as safety guard
      try {
        const fcmInitial = await messaging().getInitialNotification();
        if (fcmInitial?.data) {
          NotificationService.isOpenedFromNotification = true;
          devDebugger.log('🚫 Skipping rating prompt: FCM cold launch notification detected');
          return;
        }
        const notifeeInitial = await notifee.getInitialNotification();
        if (notifeeInitial?.notification?.data) {
          NotificationService.isOpenedFromNotification = true;
          devDebugger.log('🚫 Skipping rating prompt: Notifee cold launch notification detected');
          return;
        }
      } catch (err) {
        devDebugger.error('Error checking initial notification in rating prompt:', err);
      }

      if (NotificationService.isOpenedFromNotification) {
        return;
      }

      const response: any = await JobService.getPendingRatingPrompt();
      const results = response?.results || response?.data?.results || response?.data;

      // Re-check before showing prompt in case a notification was clicked while API call was in-flight
      if (NotificationService.isOpenedFromNotification) {
        devDebugger.log('🚫 Skipping rating prompt: notification opened while fetching rating prompt');
        return;
      }

      if (results?.hasPendingRating && results?.currentPrompt) {
        devDebugger.log('⭐ Pending rating prompt found from API:', results.currentPrompt);
        showPrompt(results.currentPrompt);
      }
    } catch (error) {
      devDebugger.error('Error fetching pending rating prompt:', error);
    }
  }, [showPrompt]);

  useEffect(() => {
    if (!isHomeScreen) return;
    if (hasCheckedRef.current) return;
    hasCheckedRef.current = true;
    checkPendingRating();
  }, [isHomeScreen, checkPendingRating]);

  const handleClose = async () => {
    const jobIdToDismiss = currentPrompt?.jobId;
    hidePrompt();
    if (jobIdToDismiss) {
      try {
        await JobService.dismissRatingPrompt(jobIdToDismiss);
      } catch (error) {
        devDebugger.error('Error dismissing rating prompt:', error);
      }
    }
  };

  const handleRateIt = () => {
    if (!currentPrompt) return;
    const promptData = { ...currentPrompt };
    hidePrompt();

    const isClient = userType === 'client' || promptData.roleToRate === 'contractor';

    if (isClient) {
      navigate('ClientRating', {
        jobId: promptData.jobId,
        jobTitle: promptData.jobTitle,
        contractorList: promptData.targetUser
          ? [
              {
                contractorId: promptData.targetUser.userId,
                userId: promptData.targetUser.userId,
                name: promptData.targetUser.name,
                contractorName: promptData.targetUser.name,
                profileImageUrl: promptData.targetUser.profileImage,
                profileImage: promptData.targetUser.profileImage,
                role: promptData.targetUser.role || promptData.jobTitle,
                hourlyRate: promptData.hourlyRate || promptData.targetUser?.hourlyRate,
              },
            ]
          : [],
        jobData: {
          id: promptData.jobId,
          title: promptData.jobTitle,
          orderId: promptData.orderId,
          jobCode: promptData.jobCode,
          startDate: promptData.startDate,
          endDate: promptData.endDate,
          completedAt: promptData.completedAt,
          roleToRate: promptData.roleToRate,
          hourlyRate: promptData.hourlyRate || promptData.targetUser?.hourlyRate,
          ...promptData,
        },
      });
    } else {
      navigate('RateClient', {
        jobId: promptData.jobId,
        jobTitle: promptData.jobTitle,
        clientName: promptData.targetUser?.name,
        jobData: {
          id: promptData.jobId,
          title: promptData.jobTitle,
          orderId: promptData.orderId,
          jobCode: promptData.jobCode,
          startDate: promptData.startDate,
          endDate: promptData.endDate,
          completedAt: promptData.completedAt,
          hourlyRate: promptData.hourlyRate,
          ...promptData,
        },
        job: {
          id: promptData.jobId,
          title: promptData.jobTitle,
          orderId: promptData.orderId,
          jobCode: promptData.jobCode,
          startDate: promptData.startDate,
          endDate: promptData.endDate,
          completedAt: promptData.completedAt,
          hourlyRate: promptData.hourlyRate,
          ...promptData,
        },
      });
    }
  };

  if (
    !visible ||
    !currentPrompt ||
    !isHomeScreen ||
    NotificationService.isOpenedFromNotification
  ) {
    return null;
  }

  return (
    <ConfirmationPopup
      visible={visible}
      onClose={handleClose}
      onConfirm={handleRateIt}
      message={
        <AppText
          style={styles.promptMessage}
          numberOfLines={3}
          ellipsizeMode="tail"
        >
          Rate for this job{' '}
          <AppText style={styles.jobTitleBold}>
            {currentPrompt.jobTitle}
          </AppText>
        </AppText>
      }
      cancelText="Cancel"
      confirmText="Rate it!"
    />
  );
};

const styles = StyleSheet.create({
  promptMessage: {
    fontSize: fontSize(20),
    fontFamily: fonts.medium,
    color: colors.black,
    textAlign: 'center',
    marginBottom: verticalScale(28),
    paddingHorizontal: horizontalScale(10),
    lineHeight: verticalScale(28),
  },
  jobTitleBold: {
    fontSize: fontSize(20),
    fontFamily: fonts.bold,
    color: colors.black,
  },
});

export default PendingRatingPromptModal;
