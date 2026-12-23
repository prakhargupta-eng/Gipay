import * as ReactNativeWeb from 'react-native-web';
import React from 'react';

const WebImage = ReactNativeWeb.Image;
const WebImageBackground = ReactNativeWeb.ImageBackground;

const Image = React.forwardRef((props, ref) => {
  let src = props.source;
  console.log('🖼️ [Image Wrapper] source:', src);
  if (typeof src === 'string') src = { uri: src };
  else if (Array.isArray(src)) src = src.map(s => typeof s === 'string' ? { uri: s } : s);
  return React.createElement(WebImage, { ...props, ref, source: src });
});
Object.assign(Image, WebImage);

const ImageBackground = React.forwardRef((props, ref) => {
  let src = props.source;
  if (typeof src === 'string') src = { uri: src };
  else if (Array.isArray(src)) src = src.map(s => typeof s === 'string' ? { uri: s } : s);
  return React.createElement(WebImageBackground, { ...props, ref, source: src });
});
Object.assign(ImageBackground, WebImageBackground);

const Animated = new Proxy(ReactNativeWeb.Animated, {
  get(target, prop) {
    if (prop === 'Image') {
      return target.createAnimatedComponent(Image);
    }
    return target[prop];
  }
});

export * from 'react-native-web';
export const TurboModuleRegistry = {
  get: () => null,
  getEnforcing: () => ({
    getRandomBase64: (len = 32) => btoa(String.fromCharCode(...new Uint8Array(len))),
  }),
};
export const PermissionsAndroid = {
  PERMISSIONS: {},
  RESULTS: { GRANTED: 'granted', DENIED: 'denied', NEVER_ASK_AGAIN: 'never_ask_again' },
  check: async () => false,
  request: async () => 'denied',
  requestMultiple: async () => ({}),
};
export const ActionSheetIOS = {
  showActionSheetWithOptions: () => {},
  showShareActionSheetWithOptions: () => {},
};
export { Image, ImageBackground, Animated };
