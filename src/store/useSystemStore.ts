import { create } from 'zustand';
import notifee from '@notifee/react-native';
import AuthService from '@config/authService';
import NotificationService from '@config/notificationService';
import { devDebugger } from '@utils/devDebugger';

// Concurrency lock to prevent multiple concurrent network requests for the unread notification count
let isFetchingUnread = false;
// Timestamp of the last successful unread count fetch to throttle rapid successive calls (1.5s cooldown)
let lastFetchTime = 0;

// Shared in-flight promise for system settings to deduplicate concurrent requests
let fetchSettingsPromise: Promise<SystemSettings | null> | null = null;

export interface SystemSettings {
  _id: string;
  applicationName: string;
  faviconUrl: string | null;
  instagram: string | null;
  facebook: string | null;
  linkedin: string | null;
  appStore: string | null;
  googlePlayStore: string | null;
  email: string;
  phone: string | null;
  status: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  cancelLessThan12hrFee: number;
  cancelLessThan24hrFee: number;
  geofenceRadius: number;
  instantPayoutFeePercent: number;
  measurementUnit: string;
  noShowFee: number;
  platformFeePercent: number;
  withdrawalFee: number;
  bookingFeePercent: number;
  transactionFeePercent: number;
  disputeWindowHours: number;
  maxContractorsPerJob: number;
  maxDocumentSize: number;
  maxDocumentSizeUnit: string;
  minDocumentSize: number;
  minDocumentSizeUnit: string;
  autoReleaseHours?: number;
  documentCount?: number;
  withdrawalMin?: number;
  withdrawalMax?: number;
  addMoneyMin?: number;
  addMoneyMax?: number;
  sendMoneyMin?: number;
  sendMoneyMax?: number;
  recurringJobMaxDays?: number;
  recurringMaxDays?: number;
  maxRecurringDays?: number;
  maxNDays?: number;
  minNDays?: number;
  disputeFeeClient?: number;
  disputeFeeContractor?: number;
  beneficiaryMin?: number;
  beneficiaryMax?: number;
}

interface SystemState {
  settings: SystemSettings | null;
  unreadCount: number;
  setSettings: (settings: SystemSettings) => void;
  fetchSettings: () => Promise<SystemSettings | null>;
  fetchUnreadCount: () => Promise<void>;
  setUnreadCount: (count: number) => void;
  decrementUnreadCount: () => void;
  clearSettings: () => void;
}

export const useSystemStore = create<SystemState>((set, get) => ({
  settings: null,
  unreadCount: 0,
  setSettings: (settings) => set({ settings }),
  setUnreadCount: (count: number) => {
    const validCount = Math.max(0, count);
    set({ unreadCount: validCount });
    notifee.setBadgeCount(validCount).catch(() => {});
  },
  decrementUnreadCount: () => {
    const nextCount = Math.max(0, get().unreadCount - 1);
    set({ unreadCount: nextCount });
    notifee.setBadgeCount(nextCount).catch(() => {});
  },
  clearSettings: () => {
    set({ settings: null, unreadCount: 0 });
    notifee.setBadgeCount(0).catch(() => {});
  },
  fetchSettings: async (): Promise<SystemSettings | null> => {
    if (fetchSettingsPromise) {
      return fetchSettingsPromise;
    }

    fetchSettingsPromise = (async () => {
      try {
        const res = await AuthService.getSystemSettings();
        if (res.success && res.data) {
          const settingsData =
            res.data?.results ?? res.data?.settings ?? res.data?.data ?? res.data;
          set({ settings: settingsData });
          devDebugger.log('⚙️ [SystemStore] Updated system settings from API:', settingsData);
          return settingsData;
        }
      } catch (error) {
        devDebugger.error('Error fetching system settings:', error);
      } finally {
        fetchSettingsPromise = null;
      }
      return get().settings;
    })();

    return fetchSettingsPromise;
  },
  /**
   * Fetches the count of unread notifications from the server.
   * Leverages a concurrency lock and a 1.5-second rate-limiting cooldown to prevent double network calls.
   */
  fetchUnreadCount: async () => {
    const now = Date.now();
    // Guard: Prevent double-firing if a fetch is in progress, or occurred less than 1.5 seconds ago
    if (isFetchingUnread || now - lastFetchTime < 1500) {
      return;
    }
    isFetchingUnread = true;
    try {
      const res = await NotificationService.getUnreadCount();
      if (res.success && res.data) {
        // Extract count from API response schema
        const count = Math.max(0, res.data.count ?? 0);
        set({ unreadCount: count });
        notifee.setBadgeCount(count).catch(() => {});
        lastFetchTime = Date.now();
      }
    } catch (error) {
      devDebugger.log('Error fetching unread notification count:', error);
    } finally {
      // Release the fetching lock regardless of success or failure
      isFetchingUnread = false;
    }
  },
}));
