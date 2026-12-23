import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  BackHandler,
  StatusBar,
  Image,
  Platform,
  NativeModules,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import strings from '@constants/strings';

export interface DeviceCompromisedViewProps {
  isDevMode?: boolean;
  onExit?: () => void;
}

const defaultExitApp = () => {
  try {
    const exitModule = NativeModules?.RNExitApp;
    if (exitModule?.exitApp) {
      exitModule.exitApp();
      return;
    }
  } catch (e) {
    // safe fallback
  }

  if (Platform.OS === 'android') {
    BackHandler.exitApp();
  }
};

export const DeviceCompromisedView: React.FC<DeviceCompromisedViewProps> = ({
  isDevMode = false,
  onExit = defaultExitApp,
}) => {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.content}>
            {/* App Logo */}
            <View style={styles.logoContainer}>
              <Image
                source={require('@assets/images/app/gigPay.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            {/* Title */}
            <AppText style={styles.title}>
              {isDevMode ? strings.security.debugTitle : strings.security.alertTitle}
            </AppText>

            {/* Warning Message */}
            <AppText style={styles.warning}>
              {isDevMode ? strings.security.debugWarning : strings.security.jailbrokenWarning}
            </AppText>

            {/* Developer Mode Steps */}
            {isDevMode && (
              <View style={styles.stepsContainer}>
                <AppText style={styles.steps}>
                  {strings.security.debugSteps}
                </AppText>
              </View>
            )}
          </View>

          {/* Close App Button */}
          <TouchableOpacity
            onPress={onExit}
            activeOpacity={0.8}
            style={styles.exitButton}
          >
            <AppText style={styles.exitButtonText}>
              {strings.security.closeApp}
            </AppText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default DeviceCompromisedView;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(24),
    paddingTop: verticalScale(40),
    paddingBottom: verticalScale(30),
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: verticalScale(20),
    alignItems: 'center',
  },
  logo: {
    width: horizontalScale(200),
    height: verticalScale(80),
  },
  shieldBadge: {
    width: horizontalScale(72),
    height: horizontalScale(72),
    borderRadius: horizontalScale(36),
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  shieldIcon: {
    width: horizontalScale(36),
    height: horizontalScale(36),
    tintColor: '#DC2626',
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSize(24),
    color: colors.textDark || '#1F2937',
    marginBottom: verticalScale(16),
    textAlign: 'center',
  },
  warning: {
    fontFamily: fonts.medium,
    fontSize: fontSize(15),
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: verticalScale(22),
    marginBottom: verticalScale(16),
    paddingHorizontal: horizontalScale(12),
  },
  stepsContainer: {
    backgroundColor: '#F3F4F6',
    borderRadius: horizontalScale(12),
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(16),
    marginTop: verticalScale(8),
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  steps: {
    fontFamily: fonts.regular,
    fontSize: fontSize(14),
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: verticalScale(20),
  },
  exitButton: {
    width: '100%',
    backgroundColor: colors.primary,
    paddingVertical: verticalScale(16),
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  exitButtonText: {
    fontFamily: fonts.semiBold,
    color: colors.white,
    fontSize: fontSize(16),
  },
});
