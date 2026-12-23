import { Platform, Dimensions, StatusBar } from 'react-native';
import { initialWindowMetrics } from 'react-native-safe-area-context';

export const isIos = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

export const SCREEN_WIDTH = Platform.OS === 'web' ? Math.min(windowWidth, 600) : windowWidth;
export const SCREEN_HEIGHT = Platform.OS === 'web' ? Math.min(windowHeight, 1200) : windowHeight;
export const FULL_SCREEN_HEIGHT = Dimensions.get('screen').height;

const frame = initialWindowMetrics?.frame ?? { height: SCREEN_HEIGHT };

export const BOTTOM_NAV_BAR_HEIGHT =
  frame.height - SCREEN_HEIGHT - (StatusBar.currentHeight || 0);

// Target reference layout (iPhone 14/15/16 Pro standard)
const guidelineBaseWidth = 428;
const guidelineBaseHeight = 926;

// Device Breakpoint for Unfolded screens (iPhone Duo is ~626pt, Fold is ~760-840pt)
export const LARGE_SCREEN_BREAKPOINT = 600;

let currentWindow = Dimensions.get('window');

// Automatically re-calculate when user folds / unfolds the screen
Dimensions.addEventListener('change', ({ window }) => {
  currentWindow = window;
});

/**
 * Clamped Horizontal Scale:
 * Caps the effective width at 480pt so buttons, cards, and text do NOT
 * inflate by 150%-200% when unfolded.
 */
export const horizontalScale = (size: number): number => {
  const boundedWidth = Math.min(currentWindow.width, 480);
  return (boundedWidth / guidelineBaseWidth) * size;
};

/**
 * Clamped Vertical Scale:
 * Prevents vertical elements from stretching excessively on tall Flip displays.
 */
export const verticalScale = (size: number): number => {
  const boundedHeight = Math.min(currentWindow.height, 960);
  return (boundedHeight / guidelineBaseHeight) * size;
};

export const fontSize = (size: number, factor: number = 0.5): number =>
  size + (horizontalScale(size) - size) * factor;

export const isFoldableUnfolded = (): boolean =>
  currentWindow.width >= LARGE_SCREEN_BREAKPOINT;
