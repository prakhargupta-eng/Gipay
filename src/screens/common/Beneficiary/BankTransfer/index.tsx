// src/screens/common/Beneficiary/BankTransfer/index.tsx

import React from 'react';
import {
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import SkeletonFrame from '@components/SkeletonFrame';
import CustomButton from '@components/CustomButton';
import DropdownField from '@components/DropdownField';
import colors from '@styles/colors';
import strings from '@constants/strings';
import { Toast } from '@utils/ToastManager';
import { horizontalScale, verticalScale } from '@styles/mixins';
import { useBankTransferViewModel } from './useBankTransferViewModel';
import styles from './styles';

const VERIFY_ICON = require('@assets/images/common/verify.png');

export const BankTransferScreen = () => {
  const vm = useBankTransferViewModel();
  const insets = useSafeAreaInsets();

  const headerTitle = vm.isUpdate
    ? strings.common?.addBankAccount?.updateBankInfo
    : vm.t.screenTitle;

  const getButtonTitle = () => {
    if (vm.isUpdate) {
      return strings.common?.addBankAccount?.updateBank || 'Update Bank';
    }
    if (vm.isReadOnly) {
      return vm.t.sendAmountBtn || 'Send Amount';
    }
    return vm.t.confirmBtn || 'Confirm';
  };

  const buttonTitle = getButtonTitle();

  const renderSkeleton = () => (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <SkeletonFrame
        width={horizontalScale(200)}
        height={verticalScale(20)}
        borderRadius={4}
        style={{ marginBottom: verticalScale(20) }}
      />

      <SkeletonFrame
        width={horizontalScale(120)}
        height={verticalScale(14)}
        borderRadius={4}
        style={{ marginBottom: verticalScale(8) }}
      />
      <SkeletonFrame
        width="100%"
        height={verticalScale(52)}
        borderRadius={horizontalScale(12)}
        style={{ marginBottom: verticalScale(16) }}
      />

      <SkeletonFrame
        width={horizontalScale(120)}
        height={verticalScale(14)}
        borderRadius={4}
        style={{ marginBottom: verticalScale(8) }}
      />
      <SkeletonFrame
        width="100%"
        height={verticalScale(52)}
        borderRadius={horizontalScale(12)}
        style={{ marginBottom: verticalScale(16) }}
      />

      <SkeletonFrame
        width={horizontalScale(120)}
        height={verticalScale(14)}
        borderRadius={4}
        style={{ marginBottom: verticalScale(8) }}
      />
      <SkeletonFrame
        width="100%"
        height={verticalScale(52)}
        borderRadius={horizontalScale(12)}
        style={{ marginBottom: verticalScale(16) }}
      />

      <SkeletonFrame
        width={horizontalScale(120)}
        height={verticalScale(14)}
        borderRadius={4}
        style={{ marginBottom: verticalScale(8) }}
      />
      <SkeletonFrame
        width="100%"
        height={verticalScale(52)}
        borderRadius={horizontalScale(12)}
        style={{ marginBottom: verticalScale(16) }}
      />
    </ScrollView>
  );

  const renderBranchField = () => {
    if (!vm.isReadOnly && !vm.selectedBankId) {
      return (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            Toast.show({
              type: 'info',
              text2: strings.common?.addBankAccount?.selectBankFirst || 'Please select a bank first',
            });
          }}
        >
          <View pointerEvents="none" style={styles.inputGroup}>
            <AppText style={styles.inputLabel}>
              {strings.common?.addBankAccount?.branchName || 'Branch Name'}
            </AppText>
            <View
              style={[
                styles.inputContainer,
                styles.inputContainerDisabled,
                Boolean(vm.errors.branchName) && styles.inputContainerError,
              ]}
            >
              <AppText style={[styles.textInput, styles.textInputDisabled]}>
                {vm.t.selectBranchPlaceholder || strings.common?.addBankAccount?.select}
              </AppText>
            </View>
            {Boolean(vm.errors.branchName) && (
              <AppText style={styles.errorText}>{vm.errors.branchName}</AppText>
            )}
          </View>
        </TouchableOpacity>
      );
    }

    if (!vm.isReadOnly && vm.branchList.length === 0 && !vm.branchName) {
      return (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            Toast.show({
              type: 'info',
              text2:
                strings.common?.addBankAccount?.noBranchesAvailable ||
                'Selected bank has no valid transit number. Please select another bank.',
            });
          }}
        >
          <View pointerEvents="none" style={styles.inputGroup}>
            <AppText style={styles.inputLabel}>
              {strings.common?.addBankAccount?.branchName || 'Branch Name'}
            </AppText>
            <View style={[styles.inputContainer, styles.inputContainerDisabled]}>
              <AppText style={[styles.textInput, styles.textInputDisabled]}>
                {vm.t.selectBranchPlaceholder || strings.common?.addBankAccount?.select || 'Select Branch'}
              </AppText>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    const branchData =
      vm.branchList.length > 0
        ? vm.branchList.map((item: any) => ({
            label: item.value,
            value: item.id,
          }))
        : vm.branchName
        ? [{ label: vm.branchName, value: vm.selectedBranchId || 'current-branch' }]
        : [];

    return (
      <DropdownField
        label={strings.common?.addBankAccount?.branchName || 'Branch Name'}
        placeholder={vm.t.selectBranchPlaceholder || strings.common?.addBankAccount?.select || 'Select Branch'}
        data={branchData}
        value={vm.selectedBranchId || (vm.branchName ? 'current-branch' : '')}
        onChange={vm.handleBranchChange}
        disabled={vm.isReadOnly}
        wrapperStyle={styles.fieldWrapper}
        error={vm.errors.branchName}
      />
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

      {/* TopHeader Component */}
      <TopHeader
        title={headerTitle}
        onBack={vm.handleGoBack}
        backgroundColor="transparent"
      />

      {vm.isLoading ? (
        renderSkeleton()
      ) : (
        /* Receiver's Bank Details Form */
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoidingView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Section Title */}
            <AppText style={styles.sectionTitle}>
              {vm.t.receiversBankDetails}
            </AppText>

            {/* Bank Name (Financial Institution) Dropdown */}
            <DropdownField
              label={strings.common?.addBankAccount?.bankName || 'Bank Name'}
              placeholder={vm.t.selectBankPlaceholder || strings.common?.addBankAccount?.select || 'Select Bank'}
              data={
                vm.bankList.length > 0
                  ? vm.bankList.map((item: any) => ({
                      label: item.value,
                      value: item.id,
                    }))
                  : vm.bankName
                  ? [{ label: vm.bankName, value: vm.selectedBankId || 'current-bank' }]
                  : []
              }
              value={vm.selectedBankId || (vm.bankName ? 'current-bank' : '')}
              onChange={vm.handleBankChange}
              disabled={vm.isReadOnly}
              wrapperStyle={styles.fieldWrapper}
              error={vm.errors.bankName}
            />

            {/* Branch Name Dropdown (Populates Routing Number) */}
            {renderBranchField()}

            {/* Account Number Input (Formatted 4-digit groups, 14 digits) */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                {vm.t.accountNumberLabel}
              </AppText>
              <View
                style={[
                  styles.inputContainer,
                  vm.isReadOnly && styles.inputContainerDisabled,
                  Boolean(vm.errors.accountNumber) && styles.inputContainerError,
                ]}
              >
                <TextInput
                  style={[styles.textInput, vm.isReadOnly && styles.textInputDisabled]}
                  value={vm.accountNumber}
                  onChangeText={vm.handleAccountNumberChange}
                  onBlur={vm.handleAccountNumberBlur}
                  placeholder={vm.t.accountNumberFormatPlaceholder}
                  placeholderTextColor={colors.ABB5C5}
                  keyboardType="numeric"
                  maxLength={17}
                  editable={!vm.isReadOnly}
                />
              </View>
              {Boolean(vm.errors.accountNumber) && (
                <AppText style={styles.errorText}>{vm.errors.accountNumber}</AppText>
              )}
            </View>

            {/* Routing Number Display (Auto-filled from branch, non-editable text) */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                {vm.t.routingNumberLabel}
              </AppText>
              <View
                style={[
                  styles.inputContainer,
                  styles.inputContainerDisabled,
                  Boolean(vm.errors.routingNumber) && styles.inputContainerError,
                ]}
              >
                <AppText
                  style={[
                    styles.textInput,
                    !vm.routingNumber && styles.textInputDisabled,
                  ]}
                  numberOfLines={1}
                >
                  {vm.routingNumber || vm.t.routingNumberPlaceholder || 'Auto-filled from branch'}
                </AppText>
              </View>
              {Boolean(vm.errors.routingNumber) && (
                <AppText style={styles.errorText}>{vm.errors.routingNumber}</AppText>
              )}
            </View>

            {/* Account Holder Name (Editable when adding/updating, Verified Card when Read-Only) */}
            {vm.isReadOnly ? (
              Boolean(vm.bankingName) && (
                <View style={styles.bankingNameCard}>
                  <View style={styles.bankingNameLeft}>
                    <AppText style={styles.bankingNameLabel}>
                      {vm.t.bankingNameLabel}
                    </AppText>
                    <AppText style={styles.bankingNameValue}>
                      {vm.bankingName}
                    </AppText>
                  </View>
                  <Image
                    source={VERIFY_ICON}
                    style={styles.verifyBadge}
                    resizeMode="contain"
                  />
                </View>
              )
            ) : (
              <View style={styles.inputGroup}>
                <AppText style={styles.inputLabel}>
                  {strings.common?.addBankAccount?.accountHolderName || 'Account Holder Name'}
                </AppText>
                <View
                  style={[
                    styles.inputContainer,
                    Boolean(vm.errors.bankingName) && styles.inputContainerError,
                  ]}
                >
                  <TextInput
                    style={styles.textInput}
                    value={vm.bankingName}
                    onChangeText={vm.handleBankingNameChange}
                    placeholder={strings.common?.addBankAccount?.enterAccountHolderName || 'Enter Account Holder Name'}
                    placeholderTextColor={colors.ABB5C5}
                    autoCapitalize="words"
                    maxLength={100}
                  />
                </View>
                {Boolean(vm.errors.bankingName) && (
                  <AppText style={styles.errorText}>{vm.errors.bankingName}</AppText>
                )}
              </View>
            )}
          </ScrollView>

          {/* Bottom Fixed Action Button */}
          <View
            style={[
              styles.bottomButtonContainer,
              { paddingBottom: Math.max(insets.bottom, 16) },
            ]}
          >
            <CustomButton
              title={buttonTitle}
              onPress={vm.handleDetailsContinue}
              style={styles.continueBtn}
              loading={vm.isSaving}
              gradientColors={[colors.primary, colors.primary]}
            />
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
};

export default BankTransferScreen;
