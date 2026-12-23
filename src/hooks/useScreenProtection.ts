import { useEffect, useState, useCallback, useRef, useContext } from 'react';
import { Platform } from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import ScreenshotProtectionModule, {
  ScreenshotEvent,
  ScreenRecordingEvent,
} from '../native/ScreenshotProtection';
import { isProduction } from '../config/apiConfig';

interface UseScreenProtectionOptions {
  enabled?: boolean;
  screenName?: string;
  showToastOnScreenshot?: boolean;
  /** Force enable even in non-prod environments (e.g. for testing) */
  ignoreEnvCheck?: boolean;
}

export interface UseScreenProtectionResult {
  isRecording: boolean;
  isBlockedVisible: boolean;
  dismissBlockedModal: () => void;
  isSecureActive: boolean;
}

/**
 * Reusable hook to protect sensitive screens (e.g., Banking, PIN input)
 * against screenshots and screen recordings.
 *
 * Supports both standard component lifecycle (mount/unmount)
 * and React Navigation stack/tab transitions (focus/blur).
 */
export const useScreenProtection = (
  options: UseScreenProtectionOptions = {}
): UseScreenProtectionResult => {
  const {
    enabled = true,
    screenName = 'Protected Screen',
    showToastOnScreenshot = true,
    ignoreEnvCheck = false,
  } = options;

  // Screen protection disabled (commented out for testing)
  // const isSecurityActive = !__DEV__ && enabled && (isProduction || ignoreEnvCheck);
  const isSecurityActive = false;

  const navigation = useContext(NavigationContext);

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isBlockedVisible, setIsBlockedVisible] = useState<boolean>(false);
  const [isSecureActive, setIsSecureActive] = useState<boolean>(false);

  const lastScreenshotTimeRef = useRef<number>(0);
  const isArmedRef = useRef<boolean>(false);

  const dismissBlockedModal = useCallback(() => {
    // Cannot dismiss if screen recording is still active
    if (!isRecording) {
      setIsBlockedVisible(false);
    }
  }, [isRecording]);

  const armProtection = useCallback(() => {
    if (!isArmedRef.current) {
      isArmedRef.current = true;
      ScreenshotProtectionModule.enableSecureScreen().then(active => {
        setIsSecureActive(active);
      });
    }
  }, []);

  const disarmProtection = useCallback(() => {
    if (isArmedRef.current) {
      isArmedRef.current = false;
      ScreenshotProtectionModule.disableSecureScreen();
      setIsSecureActive(false);
    }
  }, []);

  // 1. Navigation focus / blur listeners (for Tab & Stack screens that stay mounted)
  useEffect(() => {
    if (!navigation || typeof navigation.addListener !== 'function') {
      return;
    }

    const unsubFocus = navigation.addListener('focus', () => {
      if (isSecurityActive) {
        armProtection();
      }
    });

    const unsubBlur = navigation.addListener('blur', () => {
      disarmProtection();
    });

    return () => {
      unsubFocus();
      unsubBlur();
    };
  }, [navigation, isSecurityActive, armProtection, disarmProtection]);

  // 2. Component mount / unmount & enabled prop change
  useEffect(() => {
    if (!isSecurityActive) {
      disarmProtection();
      return;
    }

    // Arm protection on mount
    armProtection();

    // Check if screen is currently being captured (iOS)
    if (Platform.OS === 'ios') {
      ScreenshotProtectionModule.isScreenCaptured().then(captured => {
        setIsRecording(captured);
        if (captured) {
          setIsBlockedVisible(true);
        }
      });
    }

    // Listen for screenshot attempts
    const unsubScreenshot = ScreenshotProtectionModule.addScreenshotListener(
      (event?: ScreenshotEvent) => {
        const now = Date.now();
        if (now - lastScreenshotTimeRef.current > 2000) {
          lastScreenshotTimeRef.current = now;
        }
      }
    );

    // Listen for screen recording status changes
    const unsubRecording = ScreenshotProtectionModule.addScreenRecordingListener(
      (event: ScreenRecordingEvent) => {
        const captured = event?.captured === true;
        setIsRecording(captured);
        if (captured) {
          setIsBlockedVisible(true);
        } else {
          setIsBlockedVisible(false);
        }
      }
    );

    // Cleanup on unmount / deinit or when enabled becomes false
    return () => {
      unsubScreenshot();
      unsubRecording();
      disarmProtection();
    };
  }, [isSecurityActive, showToastOnScreenshot, armProtection, disarmProtection]);

  return {
    isRecording,
    isBlockedVisible,
    dismissBlockedModal,
    isSecureActive,
  };
};

export default useScreenProtection;
