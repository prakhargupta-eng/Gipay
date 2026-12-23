import React from 'react';
import { View, StyleSheet, Platform, ImageBackground } from 'react-native';
import useResponsive from '@hooks/useResponsive';
import colors from '@styles/colors';

interface DesktopShellProps {
  children: React.ReactNode;
}

const DesktopShell: React.FC<DesktopShellProps> = ({ children }) => {
  const { isLargeScreen } = useResponsive();

  // If we are on a mobile device or a small web window, just render children directly.
  if (Platform.OS !== 'web' || !isLargeScreen) {
    return <View style={styles.flex1}>{children}</View>;
  }

  // On large web screens, render a beautiful centered shell.
  return (
    <View style={styles.desktopContainer}>
      <View style={styles.appWrapper}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  desktopContainer: {
    flex: 1,
    backgroundColor: '#F3F4F6', // Light gray background for the website
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  appWrapper: {
    width: '100%',
    maxWidth: 600, // Constrain width to look like a centered app
    height: '100%',
    maxHeight: 1200,
    backgroundColor: colors.white,
    borderRadius: 24,
    overflow: 'hidden',
    // Web shadow
    ...Platform.select({
      web: {
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
      },
    }),
  },
});

export default DesktopShell;
