import React from 'react';
import { View, Image, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { horizontalScale } from '@styles/mixins';
import colors from '@styles/colors';

interface StarRowProps {
  rating: number;
  maxStars?: number;
  starSize?: number;
  spacing?: number;
  style?: StyleProp<ViewStyle>;
}

const StarRow: React.FC<StarRowProps> = ({
  rating,
  maxStars = 5,
  starSize = horizontalScale(13),
  spacing = horizontalScale(2.5),
  style,
}) => {
  return (
    <View style={[styles.container, { gap: spacing }, style]}>
      {Array.from({ length: maxStars }).map((_, index) => {
        const fillAmount = Math.max(0, Math.min(1, rating - index));

        if (fillAmount >= 0.75) {
          // Fully filled star
          return (
            <Image
              key={index}
              source={require('@assets/images/common/star.png')}
              style={[
                styles.star,
                {
                  width: starSize,
                  height: starSize,
                  tintColor: colors.feedbackStarFilled || colors.starYellow,
                },
              ]}
              resizeMode="contain"
            />
          );
        } else if (fillAmount >= 0.25) {
          // Half filled star (matches Figma exact 4.5 star look)
          return (
            <View
              key={index}
              style={{
                width: starSize,
                height: starSize,
                position: 'relative',
              }}
            >
              {/* Background empty gray star */}
              <Image
                source={require('@assets/images/common/star.png')}
                style={{
                  width: starSize,
                  height: starSize,
                  tintColor: colors.feedbackStarEmpty,
                }}
                resizeMode="contain"
              />
              {/* Left-half gold star */}
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: starSize * 0.5,
                  height: starSize,
                  overflow: 'hidden',
                }}
              >
                <Image
                  source={require('@assets/images/common/star.png')}
                  style={{
                    width: starSize,
                    height: starSize,
                    tintColor: colors.feedbackStarFilled || colors.starYellow,
                  }}
                  resizeMode="contain"
                />
              </View>
            </View>
          );
        } else {
          // Empty gray star
          return (
            <Image
              key={index}
              source={require('@assets/images/common/star.png')}
              style={[
                styles.star,
                {
                  width: starSize,
                  height: starSize,
                  tintColor: colors.feedbackStarEmpty,
                },
              ]}
              resizeMode="contain"
            />
          );
        }
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    resizeMode: 'contain',
  },
});

export default StarRow;
