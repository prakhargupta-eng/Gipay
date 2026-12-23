// src/screens/common/QRCode/scanQRCode/useScanQRCodeViewModel.ts

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Animated,
  Easing,
  Platform,
  PermissionsAndroid,
  Dimensions,
  NativeModules,
  Alert,
  Linking,
  AppState,
} from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { useNavigation, useIsFocused, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContractorAppStackParamList } from '@navigation/contractor/ContractorAppStack';
import ImagePicker from 'react-native-image-crop-picker';
import p2pService, { P2PUser } from '@config/p2pService';
import { Toast } from '@utils/ToastManager';
import { devDebugger } from '@utils/devDebugger';
import strings from '@constants/strings';
import { horizontalScale, verticalScale } from '@styles/mixins';
import { useSystemStore } from '@store/useSystemStore';
import { safeGoBack } from '../navigationHelper';

const { QRImageScanner } = NativeModules;

export type ScanQRCodeNavigationProp = NativeStackNavigationProp<ContractorAppStackParamList>;

export type ScanValidationState = 'idle' | 'valid' | 'invalid';

const formatUserTag = (gigpayId?: string): string => {
  if (!gigpayId) return '';
  return gigpayId.startsWith('@') ? gigpayId : `@${gigpayId}`;
};

export const useScanQRCodeViewModel = () => {
  const navigation = useNavigation<ScanQRCodeNavigationProp>();
  const isFocused = useIsFocused();
  const [torchOn, setTorchOn] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [scanValidationState, setScanValidationState] = useState<ScanValidationState>('idle');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  // Synchronous guards to prevent concurrent or repeat scans
  const isScanningRef = useRef(false);
  const lastScannedCodeRef = useRef<string | null>(null);
  const lastScanTimeRef = useRef<number>(0);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  // Animated laser line
  const scanAnim = useRef(new Animated.Value(0)).current;

  // Screen and viewfinder dimensions
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const [containerLayout, setContainerLayout] = useState({
    width: screenWidth,
    height: screenHeight,
  });

  const sidePadding = horizontalScale(20);
  const frameWidth = containerLayout.width - sidePadding * 2;
  const frameHeight = frameWidth;
  const frameSize = frameWidth;
  const cornerRadius = 36;

  const resetScanner = useCallback(() => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    isScanningRef.current = false;
    lastScannedCodeRef.current = null;
    lastScanTimeRef.current = 0;
    setHasScanned(false);
    setIsVerifying(false);
    setScanValidationState('idle');
  }, []);

  const showSettingsAlert = useCallback(() => {
    Alert.alert(
      strings.p2p.cameraPermissionRequiredTitle,
      strings.p2p.cameraPermissionRequiredDesc,
      [
        {
          text: strings.p2p.cancelBtn,
          style: 'cancel',
        },
        {
          text: strings.p2p.openSettingsBtn,
          onPress: () => {
            void Linking.openSettings();
          },
        },
      ]
    );
  }, []);

  const checkPermissionSilently = useCallback(async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const alreadyGranted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
        setHasPermission(alreadyGranted);
        return alreadyGranted;
      }

      const status = await check(PERMISSIONS.IOS.CAMERA);
      const isGranted = status === RESULTS.GRANTED;
      setHasPermission(isGranted);
      return isGranted;
    } catch (err) {
      devDebugger.error('[Camera] Silent permission check failed:', err);
      setHasPermission(false);
      return false;
    }
  }, []);

  // When returning to this screen or leaving it, maintain clean scanner state & re-check permission
  useFocusEffect(
    useCallback(() => {
      devDebugger.log('[ScanQR] Screen focused - resetting scanner state');
      resetScanner();
      void checkPermissionSilently();

      return () => {
        devDebugger.log('[ScanQR] Screen blurred - cleaning up scanner timers');
        if (resetTimerRef.current) {
          clearTimeout(resetTimerRef.current);
          resetTimerRef.current = null;
        }
        setTorchOn(false);
      };
    }, [resetScanner, checkPermissionSilently])
  );

  // Listen for app coming back from background (e.g. from Settings)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        void checkPermissionSilently();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [checkPermissionSilently]);

  const requestCameraAccess = useCallback(
    async (interactive = true): Promise<boolean> => {
      try {
        if (Platform.OS === 'android') {
          const alreadyGranted = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.CAMERA
          );
          if (alreadyGranted) {
            devDebugger.log('[Camera] Camera permission already granted on Android');
            setHasPermission(true);
            return true;
          }
          const res = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA
          );
          const isGranted = res === PermissionsAndroid.RESULTS.GRANTED;
          devDebugger.log('[Camera] Camera permission request result:', res);
          setHasPermission(isGranted);

          if (!isGranted && interactive) {
            showSettingsAlert();
          }
          return isGranted;
        }

        // iOS
        const perm = PERMISSIONS.IOS.CAMERA;
        const status = await check(perm);
        if (status === RESULTS.GRANTED) {
          setHasPermission(true);
          return true;
        }

        if (status === RESULTS.BLOCKED || status === RESULTS.UNAVAILABLE) {
          devDebugger.log('[Camera] Camera permission blocked/unavailable on iOS');
          setHasPermission(false);
          if (interactive) {
            showSettingsAlert();
          }
          return false;
        }

        // status is RESULTS.DENIED (can request permission)
        const req = await request(perm);
        const isGranted = req === RESULTS.GRANTED;
        devDebugger.log('[Camera] Camera permission request result on iOS:', req);
        setHasPermission(isGranted);

        if (!isGranted && interactive) {
          showSettingsAlert();
        }
        return isGranted;
      } catch (err) {
        devDebugger.error('[Camera] Camera permission check failed:', err);
        setHasPermission(false);
        if (interactive) {
          showSettingsAlert();
        }
        return false;
      }
    },
    [showSettingsAlert]
  );

  useEffect(() => {
    void requestCameraAccess(false);
  }, [requestCameraAccess]);

  useEffect(() => {
    if (!isFocused) {
      animationRef.current?.stop();
      return;
    }

    scanAnim.setValue(0);
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scanAnim, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    animationRef.current = animation;
    animation.start();

    return () => {
      animation.stop();
    };
  }, [isFocused, scanAnim]);

  const toggleTorch = useCallback(() => {
    setTorchOn((prev) => !prev);
  }, []);

  const handleGoBack = useCallback(() => {
    safeGoBack(navigation);
  }, [navigation]);

  const handleExecuteScan = useCallback(
    async (codeValue: string) => {
      const trimmed = codeValue?.trim();
      if (!trimmed || isScanningRef.current) return;

      isScanningRef.current = true;
      lastScannedCodeRef.current = trimmed;
      lastScanTimeRef.current = Date.now();

      setHasScanned(true);
      setIsVerifying(true);

      // 10s safety timeout to prevent permanent lockup if network stalls
      const timeoutPromise = new Promise<{ success: false; message: string }>((resolve) => {
        setTimeout(() => {
          resolve({
            success: false,
            message: 'Scan verification timed out. Please try again.',
          });
        }, 10000);
      });

      try {
        devDebugger.log('[ScanQR] Verifying scanned QR data:', trimmed);
        const res = await Promise.race([
          p2pService.verifyQRScan(trimmed),
          timeoutPromise,
        ]);

        if (res.success && res.data) {
          const recipientData = res.data;
          const recipientUser: P2PUser = {
            id: recipientData.recipientId || recipientData.gigpayId,
            name: recipientData.fullName,
            tag: formatUserTag(recipientData.gigpayId),
            gigpayId: recipientData.gigpayId,
            email: recipientData.email || '',
            phone: recipientData.mobile || '',
            avatar: recipientData.profileImageUrl || undefined,
            verified: recipientData.isVerifiedQr ?? true,
            role: recipientData.role
              ? recipientData.role.charAt(0).toUpperCase() + recipientData.role.slice(1)
              : undefined,
            status: recipientData.status as any,
          };

          setScanValidationState('valid');

          // Always fetch latest system settings before navigating to SendMoneyAmount
          useSystemStore.getState().fetchSettings();

          resetTimerRef.current = setTimeout(() => {
            navigation.navigate('SendMoneyAmount' as any, {
              recipient: recipientUser,
            });
          }, 500);
        } else {
          setScanValidationState('invalid');
          Toast.show({
            type: 'error',
            text2: res.message || strings.p2p.invalidQrError,
          });

          resetTimerRef.current = setTimeout(() => {
            setHasScanned(false);
            setIsVerifying(false);
            setScanValidationState('idle');
            isScanningRef.current = false;
          }, 1200);
        }
      } catch (err: any) {
        devDebugger.error('[ScanQR] Verification error:', err);
        setScanValidationState('invalid');
        Toast.show({
          type: 'error',
          text2: err?.message || strings.p2p.invalidQrError,
        });

        resetTimerRef.current = setTimeout(() => {
          setHasScanned(false);
          setIsVerifying(false);
          setScanValidationState('idle');
          isScanningRef.current = false;
        }, 1200);
      }
    },
    [navigation]
  );

  const handleCodeScanned = useCallback(
    (event: any) => {
      const codeValue = event?.nativeEvent?.codeStringValue;
      const trimmed = codeValue?.trim();
      if (!trimmed) return;

      if (isScanningRef.current || hasScanned || isVerifying) {
        return;
      }

      // Prevent re-triggering the exact same invalid code within 2.5 seconds
      const now = Date.now();
      if (
        lastScannedCodeRef.current === trimmed &&
        now - lastScanTimeRef.current < 2500
      ) {
        return;
      }

      void handleExecuteScan(trimmed);
    },
    [handleExecuteScan, hasScanned, isVerifying]
  );

  const handlePickFromGallery = useCallback(async () => {
    if (hasScanned || isVerifying || isScanningRef.current) return;

    try {
      const image = await ImagePicker.openPicker({
        cropping: false,
        mediaType: 'photo',
      });
      if (image && image.path) {
        Toast.show({
          type: 'info',
          text2: strings.p2p.scanningQrFromImage,
        });

        let scannedCode: string | null = null;
        if (QRImageScanner && typeof QRImageScanner.scanImage === 'function') {
          try {
            scannedCode = await QRImageScanner.scanImage(image.path);
          } catch (scanErr) {
            devDebugger.error('[QR] Native QR scanning error:', scanErr);
          }
        }

        if (scannedCode && typeof scannedCode === 'string' && scannedCode.trim().length > 0) {
          await handleExecuteScan(scannedCode);
        } else {
          setScanValidationState('invalid');
          Toast.show({
            type: 'error',
            text2: strings.p2p.invalidImageError,
          });
          resetTimerRef.current = setTimeout(() => {
            setScanValidationState('idle');
            setHasScanned(false);
            setIsVerifying(false);
            isScanningRef.current = false;
          }, 1500);
        }
      }
    } catch (err: any) {
      if (err?.code !== 'E_PICKER_CANCELLED') {
        Toast.show({
          type: 'error',
          text2: strings.p2p.galleryPickError,
        });
      }
    }
  }, [handleExecuteScan, hasScanned, isVerifying]);

  const laserTranslateY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [verticalScale(14), frameHeight - verticalScale(22)],
  });

  const cutoutX = (containerLayout.width - frameWidth) / 2;
  const bottomSpace = verticalScale(110);
  const cutoutY = Math.max(
    verticalScale(20),
    (containerLayout.height - bottomSpace - frameHeight) / 2
  );
  const cutoutW = frameWidth;
  const cutoutH = frameHeight;

  const maskSvgPath = useMemo(() => {
    const W = containerLayout.width;
    const H = containerLayout.height;
    const x = cutoutX;
    const y = cutoutY;
    const w = cutoutW;
    const h = cutoutH;
    const r = Math.min(cornerRadius, w / 2, h / 2);

    return (
      `M 0 0 H ${W} V ${H} H 0 Z ` +
      `M ${x + r} ${y} ` +
      `H ${x + w - r} ` +
      `A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
      `V ${y + h - r} ` +
      `A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
      `H ${x + r} ` +
      `A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
      `V ${y + r} ` +
      `A ${r} ${r} 0 0 1 ${x + r} ${y} ` +
      `Z`
    );
  }, [containerLayout, cutoutX, cutoutY, cutoutW, cutoutH, cornerRadius]);

  return {
    navigation,
    isFocused,
    resetScanner,
    torchOn,
    toggleTorch,
    hasScanned,
    isVerifying,
    scanValidationState,
    hasPermission,
    requestCameraAccess,
    handleCodeScanned,
    handleExecuteScan,
    handlePickFromGallery,
    handleGoBack,
    frameSize,
    frameWidth,
    frameHeight,
    cornerRadius,
    containerLayout,
    setContainerLayout,
    cutoutX,
    cutoutY,
    laserTranslateY,
    maskSvgPath,
  };
};
