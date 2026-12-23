import { useEffect, useState, useRef } from 'react';
import RNBootSplash from "react-native-bootsplash";
import JailMonkey from 'jail-monkey';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Platform, AppState, AppStateStatus } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';
import { initializeSecureStorage } from './src/store/storage';
import CustomToast from './src/components/CustomToast';
import { Toast } from './src/utils/ToastManager';
import colors from './src/styles/colors';
import AuthInjector from './src/components/AuthInjector';
import NotificationService from './src/utils/NotificationService';
import notifee from '@notifee/react-native';
import NetworkBanner from './src/components/NetworkBanner';
import { Text, TextInput, View } from 'react-native';
import { useSystemStore } from './src/store/useSystemStore';
import ZendeskService from './src/utils/ZendeskService';
import SpInAppUpdates, { IAUUpdateKind, StartUpdateOptions } from 'sp-react-native-in-app-updates';
import { devDebugger } from '@utils/devDebugger';
import { DeviceCompromisedView } from './src/security';
import { isProduction } from './src/config/apiConfig';

// Disable all devDebugger logs in production for security and performance
if (!__DEV__) {
  devDebugger.log = () => { };
  devDebugger.info = () => { };
  devDebugger.warn = () => { };
  devDebugger.error = () => { };
}

// Disable font scaling
(Text as any).defaultProps = (Text as any).defaultProps || {};
(Text as any).defaultProps.allowFontScaling = false;

(TextInput as any).defaultProps = (TextInput as any).defaultProps || {};
(TextInput as any).defaultProps.allowFontScaling = false;

function App() {
  const [isStorageReady, setIsStorageReady] = useState(false);
  const isStorageReadyRef = useRef(false);
  const [isDeviceCompromised, setIsDeviceCompromised] = useState(false);
  const [isDevMode, setIsDevMode] = useState(false);

  useEffect(() => {
    // Check for in-app updates when the app starts
    const checkForUpdate = async () => {
      // In-app updates via Google Play / App Store only work on signed store builds
      if (Platform.OS === 'web' || __DEV__) {
        return;
      }
      try {
        // Initialize the SpInAppUpdates module. 
        // Passing 'false' means we are not in debug mode.
        const inAppUpdates = new SpInAppUpdates(false);
        const updateResponse = await inAppUpdates.checkNeedsUpdate();

        // If there's an update available in the store
        if (updateResponse.shouldUpdate) {
          let updateOptions: StartUpdateOptions;

          if (Platform.OS === 'android') {
            // Android allows for an IMMEDIATE or FLEXIBLE update.
            // IMMEDIATE forces a full-screen update UI.
            updateOptions = {
              updateType: IAUUpdateKind.FLEXIBLE,
            };
          } else {
            // iOS displays a native alert prompt with the configured strings
            updateOptions = {
              title: 'Update Available',
              message: 'A new version of the app is available. Please update to continue using the app.',
              buttonUpgradeText: 'Update Now',
              forceUpgrade: true, // Use forceUpgrade for immediate updates on iOS
            };
          }

          // Trigger the update prompt
          inAppUpdates.startUpdate(updateOptions);
        }
      } catch (error) {
        devDebugger.error('Error checking for updates:', error);
      }
    };

    checkForUpdate();

    const checkDeviceSecurity = async (): Promise<boolean> => {
      // In web or development mode (__DEV__), never show security block. Only show in release production builds (!__DEV__ && isProduction)
      if (Platform.OS === 'web' || __DEV__ || !isProduction) {
        setIsDeviceCompromised(false);
        setIsDevMode(false);
        if (!isStorageReadyRef.current) {
          try {
            await initializeSecureStorage();
            isStorageReadyRef.current = true;
            setIsStorageReady(true);
            if (Platform.OS !== 'web') {
              ZendeskService.initialize().catch(err => {
                devDebugger.error("Failed to initialize Zendesk Service on startup:", err);
              });
            }
          } catch (storageErr) {
            devDebugger.error("Failed to initialize secure storage:", storageErr);
          }
        }
        return false;
      }

      let developerMode = false;

      if (Platform.OS === 'android') {
        try {
          developerMode = await JailMonkey.isDevelopmentSettingsMode();
        } catch (e) {
          devDebugger.warn('Failed to check development settings:', e);
          developerMode = false;
        }
      }

      const isDebugged = (await JailMonkey.isDebuggedMode?.()) ?? false;

      const isCompromised =
        !__DEV__ &&
        isProduction &&
        (
          JailMonkey.isJailBroken() ||
          JailMonkey.canMockLocation() ||
          isDebugged ||
          developerMode
        );

      if (isCompromised) {
        setIsDeviceCompromised(true);
        setIsDevMode(developerMode || isDebugged);
      } else {
        setIsDeviceCompromised(false);
        setIsDevMode(false);
        if (!isStorageReadyRef.current) {
          try {
            await initializeSecureStorage();
            isStorageReadyRef.current = true;
            setIsStorageReady(true);
            ZendeskService.initialize().catch(err => {
              devDebugger.error("Failed to initialize Zendesk Service on startup:", err);
            });
          } catch (storageErr) {
            devDebugger.error("Failed to initialize secure storage:", storageErr);
          }
        }
      }

      return isCompromised;
    };

    const init = async () => {
      const isCompromised = await checkDeviceSecurity();

      if (isCompromised) {
        await RNBootSplash.hide({ fade: true });
        return;
      }

      // Initialize MMKV encrypted storage first
      if (!isStorageReadyRef.current) {
        await initializeSecureStorage();
        isStorageReadyRef.current = true;
        setIsStorageReady(true);

        // Initialize Zendesk Messaging service on startup
        if (Platform.OS !== 'web') {
          ZendeskService.initialize().catch(err => {
            devDebugger.error("Failed to initialize Zendesk Service on startup:", err);
          });
        }
      }
    };

    init().finally(async () => {
      await RNBootSplash.hide({ fade: true });
      devDebugger.log("Bootsplash hidden");

      if (Platform.OS !== 'web') {
        // Reset badge count on cold start
        notifee.setBadgeCount(0).catch(() => {});

        // Initialize Push Notifications asynchronously so it doesn't block splash screen dismissal
        NotificationService.initialize().catch(err => {
          devDebugger.error("Failed to initialize NotificationService:", err);
        });
      }
    });

    // Re-check device security / dev mode and refresh unread notifications when app returns to active foreground.
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        if (Platform.OS !== 'web') {
          notifee.setBadgeCount(0).catch(() => {});

          checkDeviceSecurity().catch(err => {
            devDebugger.error("Failed to check device security on foreground:", err);
          });
        }

        useSystemStore.getState().fetchUnreadCount().catch(err => {
          devDebugger.error("Failed to fetch unread count on app foreground:", err);
        });
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  if (isDeviceCompromised) {
    return <DeviceCompromisedView isDevMode={isDevMode} />;
  }

  if (!isStorageReady) {
    return null; // Wait for secure storage before rendering the app tree
  }

  return (
    <SafeAreaProvider style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }} edges={Platform.OS === 'android' ? ['bottom'] : []}>
        <View style={{ flex: 1 }}>
          <AuthProvider>
            <AuthInjector />
            <RootNavigator />
          </AuthProvider>
          <NetworkBanner />
        </View>
      </SafeAreaView>
      <CustomToast ref={(ref: any) => Toast.setInstance(ref)} />
    </SafeAreaProvider>
  );
}

export default App;
