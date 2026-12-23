import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
} from 'react-native';
import RNLinearGradient from 'react-native-linear-gradient';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import SkeletonFrame from '@components/SkeletonFrame';
import EmptyStateView from '@components/EmptyStateView';
import strings from '@constants/strings';
import { horizontalScale, verticalScale } from '@styles/mixins';
import { useReceiveQRCodeViewModel } from './useReceiveQRCodeViewModel';
import styles from './styles';
const BACK_ROUND_ICON = require('@assets/images/common/backQrcode.png');
const APP_ICON = require('@assets/images/app/appIcon.png');

const getInitials = (name?: string) => {
  if (!name) return 'GP';
  const parts = name.trim().split(' ');
  if (parts.length > 1) {
    return (parts[0][0] + (parts.at(-1)?.[0] ?? '')).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

interface QRCodeCardProps {
  cardRef?: React.RefObject<View | null>;
  vm: ReturnType<typeof useReceiveQRCodeViewModel>;
  imageError: boolean;
  setImageError: (val: boolean) => void;
  showBranding?: boolean;
}

const QRCodeCard = ({
  cardRef,
  vm,
  imageError,
  setImageError,
  showBranding = false,
}: QRCodeCardProps) => {
  const renderQRCode = () => {
    if (vm.loading) {
      return (
        <SkeletonFrame
          width={horizontalScale(220)}
          height={horizontalScale(220)}
          borderRadius={12}
        />
      );
    }

    if (vm.qrCodeDataUrl) {
      return (
        <Image
          source={{ uri: vm.qrCodeDataUrl }}
          style={styles.qrImage}
          resizeMode="contain"
        />
      );
    }

    return null;
  };

  return (
    <View ref={cardRef} collapsable={false} style={styles.card}>
      {/* User Profile Header Row */}
      <View style={styles.profileRow}>
        {vm.loading ? (
          <>
            <SkeletonFrame
              width={horizontalScale(48)}
              height={horizontalScale(48)}
              borderRadius={horizontalScale(24)}
            />
            <View style={{ marginLeft: horizontalScale(12) }}>
              <SkeletonFrame
                width={horizontalScale(130)}
                height={verticalScale(18)}
                borderRadius={4}
                style={{ marginBottom: verticalScale(4) }}
              />
              <SkeletonFrame
                width={horizontalScale(80)}
                height={verticalScale(12)}
                borderRadius={4}
              />
            </View>
          </>
        ) : (
          <>
            <View style={styles.avatarContainer}>
              {vm.userAvatar && !imageError ? (
                <Image
                  source={{ uri: vm.userAvatar }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <AppText style={styles.avatarText}>
                  {getInitials(vm.userName)}
                </AppText>
              )}
            </View>
            <View>
              <AppText style={styles.userNameText} numberOfLines={1}>
                {vm.userName}
              </AppText>
              {vm.gigpayId ? (
                <TouchableOpacity onPress={vm.handleCopyTag} activeOpacity={0.7}>
                  <AppText style={styles.gigpayIdText} numberOfLines={1}>
                    {vm.userTag}
                  </AppText>
                </TouchableOpacity>
              ) : null}
            </View>
          </>
        )}
      </View>

      {/* QR Code Image */}
      <View style={styles.qrContainer}>{renderQRCode()}</View>

      {/* Subtext */}
      {vm.loading ? (
        <SkeletonFrame
          width={horizontalScale(160)}
          height={verticalScale(18)}
          borderRadius={4}
        />
      ) : (
        <AppText style={styles.cardFooterText}>{strings.p2p.hereIsYourQrCode}</AppText>
      )}

      {/* GigPay Branding - Only included in the shared image */}
      {showBranding && !vm.loading ? (
        <View style={styles.brandingRow}>
          <Image
            source={APP_ICON}
            style={styles.brandingIcon}
            resizeMode="contain"
          />
          <AppText style={styles.brandingText}>{strings.p2p.brandingText}</AppText>
        </View>
      ) : null}
    </View>
  );
};

export const ReceiveQRCodeScreen = () => {
  const vm = useReceiveQRCodeViewModel();
  const [imageError, setImageError] = useState(false);

  return (
    <View style={styles.container}>
      {/* Hidden Card used exclusively for capturing the shared image with branding */}
      {!vm.loading && vm.qrCodeDataUrl ? (
        <View style={styles.hiddenCardContainer} pointerEvents="none">
          <QRCodeCard
            cardRef={vm.cardRef}
            vm={vm}
            imageError={imageError}
            setImageError={setImageError}
            showBranding={true}
          />
        </View>
      ) : null}

      {/* Main Visible Screen UI */}
      <View style={styles.visibleContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

        {/* Top Background Mint Gradient */}
        <RNLinearGradient
          colors={['#DBFBEA', 'rgba(219, 251, 234, 0)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.topGradient}
          pointerEvents="none"
        />

        {/* TopHeader Component */}
        <TopHeader
          title={strings.p2p.qrCodeTitle}
          onBack={vm.handleGoBack}
          backgroundColor="transparent"
          backIconSource={BACK_ROUND_ICON}
          backIconStyle={{
            width: horizontalScale(42),
            height: horizontalScale(42),
          }}
        />

        {!vm.loading && (vm.hasError || !vm.qrCodeDataUrl) ? (
          <View style={styles.emptyContainer}>
            <EmptyStateView
              title={strings.p2p.noQrCodeTitle}
              description={vm.errorMessage || strings.p2p.noQrCodeDesc}
              style={styles.emptyStateView}
            />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.contentWrapper}>
              {/* Main QR Card (on-screen, without branding) */}
              <QRCodeCard
                vm={vm}
                imageError={imageError}
                setImageError={setImageError}
                showBranding={false}
              />

              {/* Share QR Code Button */}
              {vm.loading ? (
                <SkeletonFrame
                  width="100%"
                  height={verticalScale(54)}
                  borderRadius={horizontalScale(16)}
                  style={{ marginTop: verticalScale(28) }}
                />
              ) : (
                <TouchableOpacity
                  style={styles.shareBtn}
                  onPress={vm.handleShareQRCode}
                  activeOpacity={0.8}
                >
                  <AppText style={styles.shareBtnText}>{strings.p2p.shareQrCodeBtn}</AppText>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </View>
  );
};

export default ReceiveQRCodeScreen;
