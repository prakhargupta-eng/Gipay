import {
  NativeEventEmitter,
  NativeModules,
  Platform,
  DeviceEventEmitter,
  EmitterSubscription,
} from 'react-native';

const { ScreenshotProtection } = NativeModules;

const nativeEmitter =
  ScreenshotProtection && Platform.OS === 'ios'
    ? new NativeEventEmitter(ScreenshotProtection)
    : null;

export interface ScreenshotEvent {
  platform?: string;
  timestamp?: number;
  source?: string;
}

export interface ScreenRecordingEvent {
  captured: boolean;
  timestamp?: number;
}

let activeProtectionCount = 0;

export const ScreenshotProtectionModule = {
  /**
   * Enables secure screen protection on current window (Android FLAG_SECURE / iOS makeSecure).
   * Prevents screenshots, screen recording, and shows black screen in captured media.
   */
  enableSecureScreen: async (): Promise<boolean> => {
    activeProtectionCount++;
    if (ScreenshotProtection?.enableSecureScreen) {
      try {
        return await ScreenshotProtection.enableSecureScreen();
      } catch (err) {
        return false;
      }
    }
    return false;
  },

  /**
   * Disables secure screen protection on current window when all references are released.
   */
  disableSecureScreen: async (force: boolean = false): Promise<boolean> => {
    if (force) {
      activeProtectionCount = 0;
    } else {
      activeProtectionCount = Math.max(0, activeProtectionCount - 1);
    }

    if (activeProtectionCount === 0) {
      if (ScreenshotProtection?.disableSecureScreen) {
        try {
          return await ScreenshotProtection.disableSecureScreen();
        } catch (err) {
          return false;
        }
      }
    }
    return false;
  },

  /**
   * Forcibly removes screen protection regardless of reference count.
   */
  resetSecureScreen: async (): Promise<boolean> => {
    activeProtectionCount = 0;
    if (ScreenshotProtection?.disableSecureScreen) {
      try {
        return await ScreenshotProtection.disableSecureScreen();
      } catch (err) {
        return false;
      }
    }
    return false;
  },

  /**
   * Checks whether secure screen protection is currently active on window.
   */
  isSecureScreenEnabled: async (): Promise<boolean> => {
    if (ScreenshotProtection?.isSecureScreenEnabled) {
      try {
        return await ScreenshotProtection.isSecureScreenEnabled();
      } catch (err) {
        return false;
      }
    }
    return false;
  },

  /**
   * Checks whether the current OS supports detecting screenshot events.
   * - iOS: Always true (UIApplication.userDidTakeScreenshotNotification)
   * - Android: True on Android 14+ (UPSIDE_DOWN_CAKE via ScreenCaptureCallback) or MediaStore observer
   */
  isScreenshotDetectionSupported: async (): Promise<boolean> => {
    if (Platform.OS === 'ios') return true;
    if (ScreenshotProtection?.isScreenshotDetectionSupported) {
      try {
        return await ScreenshotProtection.isScreenshotDetectionSupported();
      } catch (err) {
        return false;
      }
    }
    return false;
  },

  /**
   * Checks whether the screen is currently being recorded or mirrored.
   * - iOS: Reads UIScreen.main.isCaptured
   * - Android: Not available natively at userland level without MediaProjection
   */
  isScreenCaptured: async (): Promise<boolean> => {
    if (Platform.OS === 'ios' && ScreenshotProtection?.isScreenCaptured) {
      try {
        return await ScreenshotProtection.isScreenCaptured();
      } catch (err) {
        return false;
      }
    }
    return false;
  },

  /**
   * Subscribes to screenshot taken events.
   * Works across Android and iOS.
   */
  addScreenshotListener: (callback: (event?: ScreenshotEvent) => void): (() => void) => {
    let sub: EmitterSubscription | null = null;
    if (Platform.OS === 'ios' && nativeEmitter) {
      sub = nativeEmitter.addListener('onScreenshotDetected', callback);
    } else if (Platform.OS === 'android') {
      sub = DeviceEventEmitter.addListener('onScreenshotDetected', callback);
    }
    return () => {
      if (sub && typeof sub.remove === 'function') {
        sub.remove();
      }
    };
  },

  /**
   * Subscribes to screen recording/mirroring status changes (primarily iOS).
   */
  addScreenRecordingListener: (
    callback: (event: ScreenRecordingEvent) => void
  ): (() => void) => {
    let sub: EmitterSubscription | null = null;
    if (Platform.OS === 'ios' && nativeEmitter) {
      sub = nativeEmitter.addListener('onScreenRecordingChanged', callback);
    } else if (Platform.OS === 'android') {
      sub = DeviceEventEmitter.addListener('onScreenRecordingChanged', callback);
    }
    return () => {
      if (sub && typeof sub.remove === 'function') {
        sub.remove();
      }
    };
  },
};

export default ScreenshotProtectionModule;
