// src/screens/common/QRCode/sendMoney/recipientList/index.tsx

import React, { useState, useCallback } from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  StatusBar,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import TopHeader from '@components/TopHeader';
import AppText from '@components/AppText';
import SkeletonFrame from '@components/SkeletonFrame';
import colors from '@styles/colors';
import strings from '@constants/strings';
import { horizontalScale, verticalScale } from '@styles/mixins';
import p2pService, { P2PUser, mapRecentTransferToUser } from '@config/p2pService';
import { useUserStore } from '@store/useUserStore';
import RecipientCard from '../components/RecipientCard';
import EmptyStateView from '@components/EmptyStateView';
import SearchRecipientModal from '../components/SearchRecipientModal';
import { SendMoneyRecipientListProps } from '../model';
import { safeGoBack } from '../../navigationHelper';
import styles from './styles';

export const SendMoneyRecipientListScreen: React.FC<SendMoneyRecipientListProps> = ({
  onSelectUser,
  onBack,
}) => {
  const navigation = useNavigation<any>();
  const p2pStrings = strings.p2p;

  const [recipients, setRecipients] = useState<P2PUser[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const fetchRecipients = useCallback(async (pageNum: number = 1, isRefresh: boolean = false) => {
    if (pageNum === 1 && !isRefresh) {
      setIsLoading(true);
    }
    try {
      const response = await p2pService.getRecentCounterparties({
        page: pageNum,
        limit: 10,
      });

      if (response?.success && response.data) {
        const userState = useUserStore.getState();
        const currentUser = userState.clientProfile?.user || userState.profile?.user;
        const myId = currentUser?._id || (currentUser as any)?.id || (userState.clientProfile?.profile as any)?._id;
        const myGigpayId = currentUser?.gigpayId || userState.profile?.gigpayId || userState.clientProfile?.gigpayId;
        const myEmail = currentUser?.email?.toLowerCase();
        const myPhone = currentUser?.mobile || (userState.profile?.user as any)?.phone;

        const isNotMe = (u: P2PUser) => {
          if (myId && (u.id === myId || (u as any)._id === myId)) return false;
          if (myGigpayId && (u.gigpayId === myGigpayId || u.tag?.replace(/^@/, '') === myGigpayId)) return false;
          if (myEmail && u.email && u.email.toLowerCase() === myEmail) return false;
          if (myPhone && u.phone && u.phone === myPhone) return false;
          return true;
        };

        const rawList =
          response.data.recentTransfers ||
          (response.data as any).results?.recentTransfers ||
          (Array.isArray(response.data) ? response.data : []);
        const mappedUsers: P2PUser[] = rawList.map(mapRecentTransferToUser).filter(isNotMe);

        if (pageNum === 1) {
          setRecipients(mappedUsers);
        } else {
          setRecipients((prev) => {
            const existingIds = new Set(prev.map((u) => u.id));
            const newOnes = mappedUsers.filter((u) => !existingIds.has(u.id));
            return [...prev, ...newOnes];
          });
        }

        setPage(response.data.page || pageNum);
        setTotalPages(response.data.totalPages || 1);
      } else {
        if (pageNum === 1) {
          setRecipients([]);
        }
      }
    } catch {
      if (pageNum === 1) {
        setRecipients([]);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchRecipients(1);
    }, [fetchRecipients])
  );

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchRecipients(1, true);
  }, [fetchRecipients]);

  const handleLoadMore = useCallback(() => {
    if (isLoadingMore || isLoading || isRefreshing) return;
    if (page < totalPages) {
      setIsLoadingMore(true);
      fetchRecipients(page + 1, false);
    }
  }, [isLoadingMore, isLoading, isRefreshing, page, totalPages, fetchRecipients]);

  const handleSelectUser = (receiptIdOrTxId?: string) => {
    if (!receiptIdOrTxId) return;
    navigation.navigate('TransferReceiptDetails', {
      transactionId: receiptIdOrTxId,
      receiptId: receiptIdOrTxId,
    });
  };

  const handleSelectRecipientFromSearch = (user: P2PUser) => {
    // 1. Dismiss the search sheet first
    setIsSearchModalOpen(false);

    // 2. Navigate to SendMoneyAmount screen after dismissing,
    // so going back returns cleanly to SendMoneyRecipientListScreen
    setTimeout(() => {
      navigation.navigate('SendMoneyAmount', { recipient: user });
    }, 200);
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      safeGoBack(navigation);
    }
  };

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[1, 2, 3, 4, 5].map((key) => (
        <View key={key} style={styles.skeletonCard}>
          <SkeletonFrame
            width={horizontalScale(52)}
            height={horizontalScale(52)}
            borderRadius={horizontalScale(16)}
          />
          <View style={styles.skeletonMeta}>
            <SkeletonFrame
              width={horizontalScale(140)}
              height={verticalScale(16)}
              borderRadius={horizontalScale(6)}
              style={styles.skeletonTitle}
            />
            <SkeletonFrame
              width={horizontalScale(110)}
              height={verticalScale(13)}
              borderRadius={horizontalScale(4)}
            />
          </View>
          <View style={styles.skeletonRight}>
            <SkeletonFrame
              width={horizontalScale(55)}
              height={verticalScale(16)}
              borderRadius={horizontalScale(4)}
              style={styles.skeletonAmount}
            />
            <SkeletonFrame
              width={horizontalScale(65)}
              height={verticalScale(20)}
              borderRadius={horizontalScale(10)}
            />
          </View>
        </View>
      ))}
    </View>
  );

  const renderContent = () => {
    if (isLoading) {
      return renderSkeleton();
    }

    if (recipients.length > 0) {
      return (
        <FlatList
          data={recipients}
          keyExtractor={(item, index) => item.id ? `${item.id}_${index}` : String(index)}
          renderItem={({ item }) => (
            <RecipientCard
              user={item}
              onPress={() => handleSelectUser(item.transactionId || item.id)}
            />
          )}
          contentContainerStyle={styles.scrollList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            isLoadingMore ? (
              <ActivityIndicator
                color={colors.primary}
                style={{ marginVertical: verticalScale(16) }}
              />
            ) : null
          }
        />
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <EmptyStateView
          title={p2pStrings.noRecipientsTitle}
          description={p2pStrings.noRecipientsDesc}
        />
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

      {/* Top Header */}
      <TopHeader
        title={p2pStrings.sendMoneyTitle}
        onBack={handleBack}
      />

      {/* Content */}
      <View style={styles.searchContainer}>
        {/* Search Bar Button - acts as button to present search sheet */}
        <TouchableOpacity
          style={styles.searchBar}
          activeOpacity={0.8}
          onPress={() => setIsSearchModalOpen(true)}
        >
          <Image
            source={require('@assets/images/common/searchIcon.png')}
            style={styles.searchIcon}
          />
          <AppText style={styles.searchPlaceholderText}>
            {p2pStrings.searchPlaceholder}
          </AppText>
        </TouchableOpacity>

        {/* Section Header Row with 'Recent Recipients' */}
        <View style={styles.sectionHeaderRow}>
          <AppText style={styles.sectionTitle}>
            {p2pStrings.recentRecipients}
          </AppText>
        </View>

        {/* Recipient Cards List */}
        {renderContent()}
      </View>

      {/* Search Recipient Bottom Sheet */}
      <SearchRecipientModal
        visible={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onSelectRecipient={handleSelectRecipientFromSearch}
      />
    </View>
  );
};

export default SendMoneyRecipientListScreen;
