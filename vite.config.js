import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import requireTransform from 'vite-plugin-require-transform';

// https://vitejs.dev/config/
import path from 'path';

const RN_CONFIG_KEYS = [
  'GOOGLE_MAPS_API_KEY',
  'ZENDESK_URL',
  'ZENDESK_APP_ID',
  'ZENDESK_CLIENT_ID',
  'GOOGLE_PACKAGE_NAME',
  'APPLE_APP_ID',
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_FIREBASE_MEASUREMENT_ID',
  'VITE_FIREBASE_VAPID_KEY',
  'DEV_API_URL',
  'STAGING_API_URL',
  'QA_API_URL',
  'UAT_API_URL',
  'PROD_API_URL',
  'RSA_PUBLIC_KEY',
  'maxValue',
];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rnConfig = Object.fromEntries(
    RN_CONFIG_KEYS.map((key) => [key, (env[key] ?? '').trim()])
  );

  return {
  plugins: [
    react(),
    requireTransform({
      fileRegex: /^((?!node_modules).)*\.(js|jsx|ts|tsx)$/,
    }),
  ],
  define: {
    global: 'window',
    __DEV__: JSON.stringify(mode !== 'production'),
    __RN_CONFIG__: JSON.stringify(rnConfig),
  },
  optimizeDeps: {
    rolldownOptions: {
      moduleTypes: {
        '.js': 'jsx',
      },
    },
  },
  build: {
    rolldownOptions: {
      moduleTypes: {
        '.js': 'jsx',
      },
    },
  },
  server: {
    port: 8081,
    strictPort: false,
  },
  resolve: {
    alias: [
      { find: /^react-native$/, replacement: path.resolve(__dirname, 'mock-react-native.js') },
      { find: 'react-native/Libraries/Utilities/codegenNativeComponent', replacement: path.resolve(__dirname, 'mock-codegenNativeComponent.js') },
      { find: 'react-native/Libraries/Utilities/codegenNativeCommands', replacement: path.resolve(__dirname, 'mock-codegenNativeComponent.js') },
      { find: 'react-native/Libraries/NativeComponent/NativeComponentRegistry', replacement: path.resolve(__dirname, 'mock-codegenNativeComponent.js') },
      { find: 'react-native/Libraries/Renderer/shims/ReactFabric', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'react-native-web/Libraries/Utilities/codegenNativeComponent', replacement: path.resolve(__dirname, 'mock-codegenNativeComponent.js') },
      { find: 'react-native-web/Libraries/Utilities/codegenNativeCommands', replacement: path.resolve(__dirname, 'mock-codegenNativeComponent.js') },
      { find: 'react-native-web/Libraries/NativeComponent/NativeComponentRegistry', replacement: path.resolve(__dirname, 'mock-codegenNativeComponent.js') },
      { find: 'react-native-web/Libraries/Renderer/shims/ReactFabric', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'react-native', replacement: 'react-native-web' },
      { find: 'react-native-bootsplash', replacement: path.resolve(__dirname, 'mock-bootsplash.js') },
      { find: 'jail-monkey', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'sp-react-native-in-app-updates', replacement: path.resolve(__dirname, 'mock-in-app-updates.js') },
      { find: '@react-native-firebase/app', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: '@react-native-firebase/messaging', replacement: path.resolve(__dirname, 'mock-firebase-messaging.js') },
      { find: '@react-native-firebase/crashlytics', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: '@react-native-firebase/perf', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: '@notifee/react-native', replacement: path.resolve(__dirname, 'mock-notifee.js') },
      { find: 'react-native-safe-area-context', replacement: path.resolve(__dirname, 'mock-safe-area-context.jsx') },
      { find: 'react-native-maps', replacement: path.resolve(__dirname, 'mock-maps.jsx') },
      { find: 'react-native-svg', replacement: path.resolve(__dirname, 'mock-svg.jsx') },
      { find: 'lottie-react-native', replacement: path.resolve(__dirname, 'mock-lottie.jsx') },
      { find: 'react-native-reanimated', replacement: path.resolve(__dirname, 'mock-reanimated.js') },
      { find: 'react-native-nitro-modules', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'react-native-android-location-enabler', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: '@react-native-clipboard/clipboard', replacement: path.resolve(__dirname, 'mock-clipboard.js') },
      { find: '@react-native-documents/picker', replacement: path.resolve(__dirname, 'mock-document-picker.js') },
      { find: 'react-native-date-picker', replacement: path.resolve(__dirname, 'mock-date-picker.jsx') },
      { find: 'react-native-mmkv', replacement: path.resolve(__dirname, 'mock-mmkv.js') },
      { find: 'react-native-keychain', replacement: path.resolve(__dirname, 'mock-keychain.js') },
      { find: 'react-native-fast-image', replacement: path.resolve(__dirname, 'mock-fast-image.jsx') },
      { find: 'react-native-reanimated-skeleton', replacement: path.resolve(__dirname, 'mock-component.jsx') },
      { find: '@react-native-community/netinfo', replacement: path.resolve(__dirname, 'mock-netinfo.js') },
      { find: 'react-native-image-picker', replacement: path.resolve(__dirname, 'mock-image-picker.js') },
      { find: 'react-native-permissions', replacement: path.resolve(__dirname, 'mock-permissions.js') },
      { find: 'react-native-config', replacement: path.resolve(__dirname, 'mock-react-native-config.js') },
      { find: 'react-native-linear-gradient', replacement: path.resolve(__dirname, 'mock-linear-gradient.jsx') },
      { find: '@shiftsmartinc/react-native-zendesk-support', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: '@sumsub/react-native-mobilesdk-module', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'react-native-blob-util', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'react-native-google-places-autocomplete', replacement: path.resolve(__dirname, 'mock-component.jsx') },
      { find: '@react-native-community/blur', replacement: path.resolve(__dirname, 'mock-component.jsx') },
      { find: 'react-native-image-crop-picker', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'react-native-camera-kit', replacement: path.resolve(__dirname, 'mock-component.jsx') },
      { find: 'react-native-keyboard-manager', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'react-native-share', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: 'react-native-view-shot', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: '@react-native-firebase/analytics', replacement: path.resolve(__dirname, 'empty-module.js') },
      { find: '@config', replacement: path.resolve(__dirname, 'src/config') },
      { find: '@api', replacement: path.resolve(__dirname, 'src/api') },
      { find: '@assets', replacement: path.resolve(__dirname, 'src/assets') },
      { find: '@common', replacement: path.resolve(__dirname, 'src/common') },
      { find: '@components', replacement: path.resolve(__dirname, 'src/components') },
      { find: '@containers', replacement: path.resolve(__dirname, 'src/containers') },
      { find: '@navigation', replacement: path.resolve(__dirname, 'src/navigation') },
      { find: '@store', replacement: path.resolve(__dirname, 'src/store') },
      { find: '@styles', replacement: path.resolve(__dirname, 'src/styles') },
      { find: '@utils', replacement: path.resolve(__dirname, 'src/utils') },
      { find: '@screens', replacement: path.resolve(__dirname, 'src/screens') },
      { find: '@localization', replacement: path.resolve(__dirname, 'src/localization') },
      { find: '@hooks', replacement: path.resolve(__dirname, 'src/hooks') },
      { find: '@context', replacement: path.resolve(__dirname, 'src/context') },
      { find: '@colors', replacement: path.resolve(__dirname, 'src/styles/colors') },
      { find: '@constants', replacement: path.resolve(__dirname, 'src/constants') },
      { find: '@strings', replacement: path.resolve(__dirname, 'src/constants/strings') },
    ],
    extensions: ['.web.tsx', '.tsx', '.web.ts', '.ts', '.web.jsx', '.jsx', '.web.js', '.js', '.mjs', '.json'],
  },
  };
});
