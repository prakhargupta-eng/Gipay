// src/screens/common/QRCode/sendMoney/components/SearchRecipientModal.tsx

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  StatusBar,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import TopHeader from '@components/TopHeader';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';
import strings from '@constants/strings';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import p2pService, { P2PUser, P2PRecipientLookupResult } from '@config/p2pService';
import { useUserStore } from '@store/useUserStore';
import SearchRecipientCard from './SearchRecipientCard';
import EmptyStateView from '@components/EmptyStateView';
import SkeletonFrame from '@components/SkeletonFrame';

interface SearchRecipientModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectRecipient: (user: P2PUser) => void;
}

const mapLookupToUser = (item: P2PRecipientLookupResult): P2PUser => ({
  id: item.recipientId || (item as any).id || (item as any)._id || '',
  name: item.fullName || (item as any).name || (item as any).user?.fullName || '',
  tag: item.gigpayId
    ? item.gigpayId.startsWith('@')
      ? item.gigpayId
      : `@${item.gigpayId}`
    : (item as any).user?.gigpayId
    ? `@${(item as any).user.gigpayId}`
    : '',
  gigpayId: item.gigpayId || (item as any).user?.gigpayId || '',
  email: item.email || (item as any).user?.email || '',
  phone: item.mobile || (item as any).phone || (item as any).user?.mobile || '',
  avatar: item.profileImageUrl || (item as any).avatar || (item as any).user?.profileImageUrl,
  verified: true,
  role: item.role
    ? item.role.charAt(0).toUpperCase() + item.role.slice(1)
    : (item as any).userType
    ? (item as any).userType.charAt(0).toUpperCase() + (item as any).userType.slice(1)
    : (item as any).type
    ? (item as any).type.charAt(0).toUpperCase() + (item as any).type.slice(1)
    : undefined,
});

export const SearchRecipientModal: React.FC<SearchRecipientModalProps> = ({
  visible,
  onClose,
  onSelectRecipient,
}) => {
  const p2pStrings = strings.p2p;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<P2PUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const inputRef = useRef<TextInput>(null);

  const performLookup = useCallback(async (query: string, pageNum: number = 1) => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setSearchResults([]);
      setIsSearching(false);
      setIsLoadingMore(false);
      setHasSearched(false);
      setPage(1);
      setTotalPages(1);
      setHasNextPage(false);
      return;
    }

    if (pageNum === 1) {
      setIsSearching(true);
    } else {
      setIsLoadingMore(true);
    }

    try {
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

      const response = await p2pService.lookupRecipient(trimmed, { page: pageNum, limit: 10 });
      if (response?.success && response.data) {
        const raw = response.data as any;
        const rawList =
          raw?.recipients ||
          raw?.results?.recipients ||
          (Array.isArray(raw) ? raw : (raw?.recipientId ? [raw] : []));
        const mappedUsers: P2PUser[] = rawList.map(mapLookupToUser).filter(isNotMe);

        const pagination = raw?.pagination || raw?.results?.pagination;
        const totalPagesCount =
          pagination?.totalPages ??
          raw?.totalPages ??
          (pagination?.total ? Math.ceil(pagination.total / 10) : 1);
        const resolvedPage = pagination?.currentPage ?? pagination?.page ?? raw?.page ?? pageNum;
        const hasNext =
          pagination?.hasNextPage !== undefined
            ? Boolean(pagination.hasNextPage)
            : resolvedPage < totalPagesCount;

        if (pageNum === 1) {
          setSearchResults(mappedUsers);
        } else {
          setSearchResults((prev) => {
            const existingIds = new Set(prev.map((u) => u.id));
            const newOnes = mappedUsers.filter((u) => !existingIds.has(u.id));
            return [...prev, ...newOnes];
          });
        }
        setPage(resolvedPage);
        setTotalPages(totalPagesCount);
        setHasNextPage(hasNext);
      } else {
        if (pageNum === 1) {
          setSearchResults([]);
          setHasNextPage(false);
        }
      }
    } catch {
      if (pageNum === 1) {
        setSearchResults([]);
        setHasNextPage(false);
      }
    } finally {
      setIsSearching(false);
      setIsLoadingMore(false);
      setHasSearched(true);
    }
  }, []);

  // When modal becomes visible, reset states and focus input (no dummy data)
  useEffect(() => {
    if (visible) {
      setSearchQuery('');
      setSearchResults([]);
      setIsSearching(false);
      setIsLoadingMore(false);
      setHasSearched(false);
      setPage(1);
      setTotalPages(1);
      setHasNextPage(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 250);
    } else {
      setSearchQuery('');
      setSearchResults([]);
      setIsSearching(false);
      setIsLoadingMore(false);
      setHasSearched(false);
      setPage(1);
      setTotalPages(1);
      setHasNextPage(false);
    }
  }, [visible]);

  // Handle search text changes
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (text.trim().length >= 3) {
      setIsSearching(true);
    } else {
      setIsSearching(false);
      setIsLoadingMore(false);
      setSearchResults([]);
      setHasSearched(false);
      setPage(1);
      setTotalPages(1);
      setHasNextPage(false);
    }
  };

  // Debounce for 2 seconds (2000ms) after reaching at least 3 characters
  useEffect(() => {
    if (!visible) return;

    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) {
      return;
    }

    const timer = setTimeout(() => {
      performLookup(trimmed, 1);
    }, 2000);

    return () => clearTimeout(timer);
  }, [searchQuery, visible, performLookup]);

  const handleClear = () => {
    setSearchQuery('');
    setSearchResults([]);
    setIsSearching(false);
    setIsLoadingMore(false);
    setHasSearched(false);
    setPage(1);
    setTotalPages(1);
    setHasNextPage(false);
    inputRef.current?.focus();
  };

  const handleSubmitEditing = useCallback(() => {
    inputRef.current?.blur();
    Keyboard.dismiss();
  }, []);

  const handleLoadMore = useCallback(() => {
    if (isLoadingMore || isSearching || !hasNextPage) return;
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) return;

    performLookup(trimmed, page + 1);
  }, [isLoadingMore, isSearching, hasNextPage, page, searchQuery, performLookup]);

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[1, 2, 3, 4].map((key) => (
        <View key={key} style={styles.skeletonCard}>
          <SkeletonFrame
            width={horizontalScale(52)}
            height={horizontalScale(52)}
            borderRadius={horizontalScale(16)}
          />
          <View style={styles.skeletonMeta}>
            <SkeletonFrame
              width={horizontalScale(150)}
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
        </View>
      ))}
    </View>
  );

  const renderContent = () => {
    if (isSearching) {
      return renderSkeleton();
    }

    if (searchResults.length > 0) {
      return (
        <FlatList
          data={searchResults}
          keyExtractor={(item, index) => item.id || `recipient-${index}`}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            isLoadingMore ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
                style={{ marginVertical: verticalScale(16) }}
              />
            ) : null
          }
          renderItem={({ item }) => (
            <SearchRecipientCard
              user={item}
              onPress={() => onSelectRecipient(item)}
            />
          )}
        />
      );
    }

    if (hasSearched && searchQuery.trim().length >= 3) {
      return (
        <EmptyStateView
          title={p2pStrings.noUserFoundTitle}
          description={p2pStrings.noUserFoundDesc}
        />
      );
    }

    return (
      <EmptyStateView
        title={p2pStrings.searchResults}
        description={p2pStrings.searchPlaceholder}
      />
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

        <TopHeader
          title={p2pStrings.searchResults}
          onBack={onClose}
        />

        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.body}>
            {/* Search Bar Input */}
            <View style={styles.searchBar}>
              <Image
                source={require('@assets/images/common/searchIcon.png')}
                style={styles.searchIcon}
              />
              <TextInput
                ref={inputRef}
                style={styles.searchInput}
                placeholder={p2pStrings.searchPlaceholder}
                placeholderTextColor={colors.p2pPlaceholder}
                value={searchQuery}
                onChangeText={handleSearchChange}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                blurOnSubmit={true}
                onSubmitEditing={handleSubmitEditing}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={handleClear}
                  style={styles.clearButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Image
                    source={require('@assets/images/common/cancle.png')}
                    style={styles.clearIcon}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Content: Skeleton Loader, Results List, or Empty State */}
            <View style={styles.contentContainer}>
              {renderContent()}
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(16),
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: horizontalScale(14),
    paddingHorizontal: horizontalScale(14),
    height: verticalScale(48),
    borderWidth: 1,
    borderColor: colors.p2pBorder,
    marginBottom: verticalScale(16),
  },
  searchIcon: {
    width: horizontalScale(18),
    height: horizontalScale(18),
    tintColor: colors.p2pSearchIcon,
    marginRight: horizontalScale(10),
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize(14),
    fontFamily: fonts.regular,
    color: colors.p2pInputText,
    padding: 0,
  },
  clearButton: {
    padding: horizontalScale(4),
    marginLeft: horizontalScale(6),
  },
  clearIcon: {
    width: horizontalScale(16),
    height: horizontalScale(16),
    tintColor: colors.p2pSearchIcon,
    resizeMode: 'contain',
  },
  contentContainer: {
    flex: 1,
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
  skeletonContainer: {
    paddingTop: verticalScale(4),
  },
  skeletonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: horizontalScale(16),
    borderWidth: 1,
    borderColor: colors.p2pBorder,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(12),
  },
  skeletonMeta: {
    flex: 1,
    marginLeft: horizontalScale(14),
    justifyContent: 'center',
  },
  skeletonTitle: {
    marginBottom: verticalScale(8),
  },
});

export default SearchRecipientModal;

