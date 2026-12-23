// src/screens/common/QRCode/navigationHelper.ts

import { useUserStore } from '@store/useUserStore';

/**
 * Safely navigates back if possible; otherwise navigates to the default home/wallet tab.
 * Ensures we never get stuck on a screen with no back action, and avoids pushing unwanted screens
 * when navigating back.
 */
export const safeGoBack = (navigation: any, fallbackRoute?: string) => {
  if (navigation && typeof navigation.canGoBack === 'function' && navigation.canGoBack()) {
    navigation.goBack();
  } else if (navigation && typeof navigation.navigate === 'function') {
    if (fallbackRoute) {
      navigation.navigate(fallbackRoute as any);
    } else {
      const isClient = Boolean(useUserStore.getState().clientProfile);
      navigation.navigate(isClient ? 'ClientTabBar' : 'ContractorTabs');
    }
  }
};
