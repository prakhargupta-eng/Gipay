import { useWindowDimensions } from 'react-native';
import { LARGE_SCREEN_BREAKPOINT } from '@styles/mixins';

export type DeviceFormFactor = 'phone' | 'tall-flip' | 'unfolded-fold-or-duo';

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;

  const isLargeScreen = isTablet || isDesktop;

  // The actual width the app interface takes up
  const appWidth = width;
  const appHeight = height;

  const isUnfolded = width >= LARGE_SCREEN_BREAKPOINT;
  const isTallFlip = height / width > 2.1 && !isUnfolded; // 22:9 aspect ratio

  let formFactor: DeviceFormFactor = 'phone';
  if (isUnfolded) {
    formFactor = 'unfolded-fold-or-duo';
  } else if (isTallFlip) {
    formFactor = 'tall-flip';
  }

  return {
    width,
    height,
    appWidth,
    appHeight,
    isMobile,
    isTablet,
    isDesktop,
    isLargeScreen,
    isUnfolded,
    isTallFlip,
    formFactor,
    // Automatically switch lists to 2 columns on wide screens (iPhone Duo / Galaxy Fold)
    numColumns: isUnfolded ? 2 : 1,
    // Content width constraint for forms and inputs
    maxContentWidth: isUnfolded ? 560 : '100%',
  };
};

export default useResponsive;
