import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  StatusBar,
  Image,
  ActivityIndicator,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Camera, CameraType } from 'react-native-camera-kit';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import colors from '@styles/colors';
import { horizontalScale } from '@styles/mixins';
import strings from '@constants/strings';
import { devDebugger } from '@utils/devDebugger';
import { useScanQRCodeViewModel } from './useScanQRCodeViewModel';
import styles, { DARK_BG } from './styles';

const UPLOAD_QR_ICON = require('@assets/images/common/uploaQR.png');
const BACK_ROUND_ICON = require('@assets/images/common/backRound.png');

export const ScanQRCodeScreen = () => {
  const insets = useSafeAreaInsets();
  const vm = useScanQRCodeViewModel();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={DARK_BG} translucent={false} />

      {/* TopHeader with standard white back icon */}
      <TopHeader
        title={strings.p2p.scanTitle}
        titleColor={colors.white}
        onBack={vm.handleGoBack}
        backgroundColor="transparent"
        backIconSource={BACK_ROUND_ICON}
        backIconStyle={{
          width: horizontalScale(42),
          height: horizontalScale(42),
        }}
      />

      {/* Scanner Body Area */}
      <View
        style={styles.scannerBody}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 0 && height > 0) {
            vm.setContainerLayout({ width, height });
          }
        }}
      >
        {/* Live Camera Viewfinder */}
        {vm.hasPermission && vm.isFocused && (
          <Camera
            style={StyleSheet.absoluteFill}
            cameraType={CameraType.Back}
            scanBarcode={true}
            onReadCode={vm.handleCodeScanned}
            onError={(event) => {
              devDebugger.error('[Camera] CameraKit error:', event?.nativeEvent);
            }}
            torchMode={vm.torchOn ? 'on' : 'off'}
            showFrame={false}
            scanThrottleDelay={500}
          />
        )}

        {/* SVG Cutout Mask */}
        <Svg
          width={vm.containerLayout.width}
          height={vm.containerLayout.height}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Path
            d={vm.maskSvgPath}
            fill={DARK_BG}
            fillRule="evenodd"
          />
        </Svg>

        {/* Overlay Content */}
        <View style={styles.overlayContent} pointerEvents="box-none">
          {/* Exact Centered Viewfinder Area aligned with SVG cutout */}
          <View
            style={[
              styles.viewfinderFrame,
              {
                left: vm.cutoutX,
                top: vm.cutoutY,
                width: vm.frameWidth,
                height: vm.frameHeight,
              },
            ]}
            pointerEvents="box-none"
          >
            {/* Verifying Indicator */}
            {vm.isVerifying && (
              <View style={styles.verifyingBadge}>
                <ActivityIndicator size="small" color={colors.white} style={{ marginRight: 8 }} />
                <AppText style={styles.verifyingText}>
                  {strings.p2p.verifyingQr}
                </AppText>
              </View>
            )}

            {/* 4 White Curved Corners */}
            <View
              style={[
                styles.corner,
                styles.cornerTL,
                vm.scanValidationState === 'valid' && styles.cornerValid,
                vm.scanValidationState === 'invalid' && styles.cornerInvalid,
              ]}
            />
            <View
              style={[
                styles.corner,
                styles.cornerTR,
                vm.scanValidationState === 'valid' && styles.cornerValid,
                vm.scanValidationState === 'invalid' && styles.cornerInvalid,
              ]}
            />
            <View
              style={[
                styles.corner,
                styles.cornerBL,
                vm.scanValidationState === 'valid' && styles.cornerValid,
                vm.scanValidationState === 'invalid' && styles.cornerInvalid,
              ]}
            />
            <View
              style={[
                styles.corner,
                styles.cornerBR,
                vm.scanValidationState === 'valid' && styles.cornerValid,
                vm.scanValidationState === 'invalid' && styles.cornerInvalid,
              ]}
            />

            {/* Animated Laser Sweep */}
            <Animated.View
              style={[
                styles.laserLine,
                vm.scanValidationState === 'valid' && styles.laserLineValid,
                vm.scanValidationState === 'invalid' && styles.laserLineInvalid,
                {
                  transform: [{ translateY: vm.laserTranslateY }],
                },
              ]}
            />

            {/* Tap prompt if camera access not granted */}
            {!vm.hasPermission && (
              <TouchableOpacity
                style={styles.scanTargetTouch}
                onPress={() => vm.requestCameraAccess(true)}
                activeOpacity={0.9}
              >
                <View style={styles.tapPromptBadge}>
                  <AppText style={styles.tapPromptText}>{strings.p2p.grantCameraAccess}</AppText>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Bottom Section: Upload QR Button */}
          <View style={[styles.bottomSection, { paddingBottom: insets.bottom > 0 ? insets.bottom + 12 : 24 }]}>
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={vm.handlePickFromGallery}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Image
                source={UPLOAD_QR_ICON}
                style={styles.uploadIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <AppText style={styles.uploadText}>{strings.p2p.uploadQr}</AppText>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ScanQRCodeScreen;
