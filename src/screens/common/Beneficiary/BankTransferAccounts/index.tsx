import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  FlatList,
  StatusBar,
  RefreshControl,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { MenuView } from '@react-native-menu/menu';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import SkeletonFrame from '@components/SkeletonFrame';
import ConfirmationPopup from '@components/ConfirmationPopup';
import PinInput from '@components/PinInput';
import strings from '@constants/strings';
import colors from '@styles/colors';
import { horizontalScale, verticalScale } from '@styles/mixins';
import { useBankTransferAccountsViewModel } from './useBankTransferAccountsViewModel';
import { BankAccountItem } from './types';
import styles from './styles';

const ADD_ICON = require('@assets/images/common/add.png');
const BANK_ICON = require('@assets/images/common/bankIcon.png');
const THREE_DOT_ICON = require('@assets/images/common/threeDot.png');
const EMPTY_BANK_ICON = require('@assets/images/common/bank.png');

const getMaskedAccount = (item: BankAccountItem): string => {
  if (item.maskedAccountNumber) {
    return item.maskedAccountNumber;
  }
  if (item.accountNumber) {
    return item.accountNumber.includes('*')
      ? item.accountNumber
      : `**** **** ${item.accountNumber.slice(-4)}`;
  }
  if (item.lastFourDigits) {
    return `**** **** ${item.lastFourDigits}`;
  }
  if (item.last4) {
    return `**** **** ${item.last4}`;
  }
  return '';
};

export const BankTransferAccountsScreen: React.FC = () => {
  const vm = useBankTransferAccountsViewModel();

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.bankCard}>
          <View style={styles.bankInfoContainer}>
            <SkeletonFrame
              width={horizontalScale(48)}
              height={horizontalScale(48)}
              borderRadius={horizontalScale(12)}
            />
            <View style={styles.bankTexts}>
              <SkeletonFrame
                width={horizontalScale(160)}
                height={verticalScale(18)}
                borderRadius={4}
              />
              <SkeletonFrame
                width={horizontalScale(120)}
                height={verticalScale(14)}
                borderRadius={4}
                style={{ marginTop: verticalScale(6) }}
              />
            </View>
          </View>
          <SkeletonFrame width={20} height={20} borderRadius={10} />
        </View>
      ))}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Image
        source={EMPTY_BANK_ICON}
        style={styles.emptyImage}
        resizeMode="contain"
      />
      <AppText style={styles.emptyTitle}>
        {vm.t.noSavedAccountsTitle}
      </AppText>
      <AppText style={styles.emptyDesc}>
        {vm.t.noSavedAccountsDesc}
      </AppText>
    </View>
  );

  const renderHeader = () => (
    <>
      {/* 'Add New Account' action row with (+) icon */}
      <TouchableOpacity
        style={styles.addAccountRow}
        onPress={vm.handleAddNewAccount}
        activeOpacity={0.7}
      >
        <AppText style={styles.addAccountText}>
          {vm.t.addNewAccount}
        </AppText>
        <View style={styles.plusIconContainer}>
          <Image
            source={ADD_ICON}
            style={styles.plusIcon}
            resizeMode="contain"
          />
        </View>
      </TouchableOpacity>

      {/* Section Title: 'Saved Bank Account' */}
      <AppText style={styles.sectionTitle}>
        {vm.t.savedBankAccount}
      </AppText>
    </>
  );

  const renderFooter = () => {
    if (!vm.isLoadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  };

  const renderBankCard = ({ item, index }: { item: BankAccountItem; index: number }) => {
    const bankName = item.bankName || item.name || 'Bank Account';
    const maskedAccount = getMaskedAccount(item);
    const subtitle = item.beneficiaryName || item.accountHolderName
      ? `${maskedAccount}`
      : maskedAccount;

    return (
      <View
        key={item.id || item._id || index}
        style={styles.bankCard}
      >
        <TouchableOpacity
          style={styles.bankInfoContainer}
          activeOpacity={0.7}
          onPress={() => vm.handleSelectAccount(item)}
        >
          {/* Blue Bank Pillar Icon */}
          <View style={styles.bankLogoContainer}>
            <Image
              source={BANK_ICON}
              style={styles.bankLogo}
              resizeMode="contain"
            />
          </View>

          {/* Bank Name & Masked Account */}
          <View style={styles.bankTexts}>
            <AppText
              style={styles.bankName}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {bankName}
            </AppText>
            <AppText style={styles.accountNumber} numberOfLines={1}>
              {subtitle}
            </AppText>
          </View>
        </TouchableOpacity>

        {/* Right Options Dots */}
        <View style={styles.optionsWrapper}>
          <MenuView
            onPressAction={({ nativeEvent }) =>
              vm.handleMenuAction(nativeEvent.event, item)
            }
            actions={[
              {
                id: 'update',
                title: strings.common?.edit || 'Update',
                image: Platform.select({
                  ios: 'pencil',
                  android: 'ic_menu_edit',
                }),
              },
              {
                id: 'delete',
                title: strings.common?.delete || 'Delete',
                attributes: {
                  destructive: true,
                },
                image: Platform.select({
                  ios: 'trash',
                  android: 'ic_menu_delete',
                }),
              },
            ]}
            shouldOpenOnLongPress={false}
          >
            <TouchableOpacity
              style={styles.optionsBtn}
              activeOpacity={0.6}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Image
                source={THREE_DOT_ICON}
                style={styles.optionsIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </MenuView>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} translucent={false} />

      {/* TopHeader with title: 'Bank Transfer' */}
      <TopHeader
        title={vm.t.screenTitle}
        onBack={vm.handleGoBack}
        backgroundColor={colors.white}
      />

      {vm.isLoading ? (
        <View style={styles.scrollContent}>
          {renderHeader()}
          {renderSkeleton()}
        </View>
      ) : (
        <FlatList
          data={vm.bankAccounts}
          keyExtractor={(item, index) => item.id || item._id || String(index)}
          renderItem={renderBankCard}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={vm.isRefreshing}
              onRefresh={vm.handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          onEndReached={vm.handleLoadMore}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyState}
          ListFooterComponent={renderFooter}
        />
      )}

      {/* Delete Confirmation Popup */}
      <ConfirmationPopup
        visible={vm.isDeleteModalVisible}
        onClose={vm.handleCloseDeleteModal}
        onConfirm={vm.handleDeleteBank}
        message={vm.t.deleteAccountConfirm || ''}
        confirmText={strings.common?.delete || ''}
        cancelText={strings.common?.cancel || ''}
        isLoading={vm.isDeleting}
        isDestructive
      />

      {/* Transaction PIN Setup Modal */}
      <PinInput
        visible={vm.showSetPinModal}
        mode="setup"
        error={vm.setPinError}
        onClose={vm.handleCloseSetPinModal}
        loading={vm.isSettingPin}
        onComplete={(pin, encryptedPin) => vm.handleSetPinComplete(pin, encryptedPin)}
      />
    </View>
  );
};

export default BankTransferAccountsScreen;
