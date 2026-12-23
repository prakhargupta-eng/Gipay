// src/screens/common/P2P/receiveQRCode/useReceiveQRCodeViewModel.ts

import { useCallback, useMemo, useRef, useState } from 'react';
import { View, Share as RNShare } from 'react-native';
import Share from 'react-native-share';
import { captureRef } from 'react-native-view-shot';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useUserStore } from '@store/useUserStore';
import { devDebugger } from '@utils/devDebugger';
import { Toast } from '@utils/ToastManager';
import strings from '@constants/strings';
import p2pService, { P2PMyQRCodeResult } from '@config/p2pService';
import { safeGoBack } from '../navigationHelper';

export const useReceiveQRCodeViewModel = () => {
  const navigation = useNavigation();
  const { profile } = useUserStore();

  const cardRef = useRef<View>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [qrData, setQrData] = useState<P2PMyQRCodeResult | null>(null);

  const fetchQRCode = useCallback(async () => {
    setLoading(true);
    setHasError(false);
    setErrorMessage(null);
    try {
      devDebugger.log('[ReceiveQRCode] Calling getMyQRCode API...');
      const response = await p2pService.getMyQRCode();
      devDebugger.log('[ReceiveQRCode] Response received:', response);
      const resultData = (response.data as any)?.results || response.data;
      if (response.success && resultData) {
        setQrData(resultData);
      } else {
        setHasError(true);
        const msg = response.message || strings.p2p.failedToLoadQrCode;
        setErrorMessage(msg);
        Toast.show({
          type: 'error',
          text2: msg,
        });
      }
    } catch (error: any) {
      devDebugger.error('[ReceiveQRCode] Error fetching QR code:', error);
      const msg = error?.message || strings.p2p.failedToLoadQrCode;
      setHasError(true);
      setErrorMessage(msg);
      Toast.show({
        type: 'error',
        text2: msg,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchQRCode();
    }, [fetchQRCode])
  );

  const userName = useMemo(() => {
    return (
      qrData?.fullName ||
      profile?.user?.fullname ||
      profile?.user?.fullName ||
      ''
    );
  }, [qrData, profile]);

  const userAvatar = useMemo(() => {
    return qrData?.profileImageUrl || profile?.user?.profileImageUrl;
  }, [qrData, profile]);

  const gigpayId = useMemo(() => {
    return qrData?.gigpayId || profile?.user?.gigpayId || '';
  }, [qrData, profile]);

  const userTag = useMemo(() => {
    if (gigpayId) {
      return gigpayId.startsWith('@') ? gigpayId : `@${gigpayId}`;
    }
    return '';
  }, [gigpayId]);

  const qrCodeDataUrl = useMemo(() => {
    if (!qrData) return undefined;
    const raw =
      qrData.qrCodeDataUrl ||
      (qrData as any).qrCode ||
      (qrData as any).qrImage ||
      (qrData as any).qrCodeImage ||
      (qrData as any).dataUrl ||
      '';

    if (!raw || typeof raw !== 'string') return undefined;

    // Clean whitespace/newlines from base64 string
    const trimmed = raw.trim().replace(/[\r\n\s]+/g, '');
    if (trimmed.startsWith('data:image')) {
      return trimmed;
    }
    return `data:image/png;base64,${trimmed}`;
  }, [qrData]);

  const qrUri = useMemo(() => {
    return qrData?.qrUri || (qrData as any)?.uri || '';
  }, [qrData]);

  const qrPayload = useMemo(() => {
    return qrData?.qrPayload;
  }, [qrData]);

  const handleGoBack = useCallback(() => {
    safeGoBack(navigation);
  }, [navigation]);

  const handleShareQRCode = useCallback(async () => {
    try {
      const shareMessage = strings.p2p.shareQrMessage(userName, userTag);
      let imageUri: string | undefined;

      if (cardRef.current) {
        try {
          imageUri = await captureRef(cardRef, {
            format: 'png',
            quality: 1.0,
            result: 'tmpfile',
          });
        } catch (captureErr) {
          devDebugger.warn('[ReceiveQRCode] Failed to capture card view:', captureErr);
        }
      }

      if (imageUri) {
        await Share.open({
          title: strings.p2p.shareQrTitle,
          message: shareMessage,
          url: imageUri,
          type: 'image/png',
        });
      } else {
        await RNShare.share({
          title: strings.p2p.shareQrTitle,
          message: shareMessage,
        });
      }
    } catch (error: any) {
      if (
        error?.message?.includes('User did not share') ||
        error?.message?.includes('cancel') ||
        error?.code === 'ECANCELLED'
      ) {
        return;
      }
      devDebugger.error('[ReceiveQRCode] Share failed:', error);
    }
  }, [userName, userTag]);

  const handleCopyTag = useCallback(() => {
    Clipboard.setString(userTag);
    Toast.show({
      type: 'success',
      text2: strings.p2p.copyTagSuccess,
    });
  }, [userTag]);

  return {
    cardRef,
    loading,
    hasError,
    errorMessage,
    userName,
    userAvatar,
    gigpayId,
    userTag,
    qrCodeDataUrl,
    qrUri,
    qrPayload,
    handleGoBack,
    handleShareQRCode,
    handleCopyTag,
    refreshQRCode: fetchQRCode,
  };
};

export default useReceiveQRCodeViewModel;
