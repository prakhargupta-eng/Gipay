import React from 'react';
import { View, StyleSheet, ScrollView, ViewStyle, StyleProp } from 'react-native';
import { useResponsive } from '@hooks/useResponsive';

interface Props {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export const AdaptiveContainer: React.FC<Props> = ({
  children,
  scrollable = false,
  style,
  contentContainerStyle,
}) => {
  const { isUnfolded } = useResponsive();

  const containerContent = (
    <View
      style={[
        styles.inner,
        isUnfolded && styles.innerUnfolded,
        style,
      ]}
    >
      {children}
    </View>
  );

  if (scrollable) {
    return (
      <ScrollView
        contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {containerContent}
      </ScrollView>
    );
  }

  return <View style={styles.outer}>{containerContent}</View>;
};

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    width: '100%',
  },
  inner: {
    width: '100%',
    flex: 1,
  },
  innerUnfolded: {
    maxWidth: 580, // Prevents edge-to-edge stretching on iPhone Duo & Galaxy Fold
    alignSelf: 'center',
  },
});

export default AdaptiveContainer;
