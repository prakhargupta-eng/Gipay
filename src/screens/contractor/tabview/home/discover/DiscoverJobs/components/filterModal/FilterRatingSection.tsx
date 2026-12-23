// src/screens/contractor/tabview/home/discover/DiscoverJobs/components/filterModal/FilterRatingSection.tsx

import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import styles from './styles';

interface FilterRatingSectionProps {
  selectedRating: number | null;
  onSelectRating: (rating: number | null) => void;
}

export const RATING_OPTIONS = [1.0, 2.0, 3.0, 4.0, 5.0];

export const FilterRatingSection: React.FC<FilterRatingSectionProps> = ({
  selectedRating,
  onSelectRating,
}) => {
  return (
    <View style={styles.section}>
      <AppText style={styles.sectionLabel}>{strings.auth.contractor.discover.clientRating}</AppText>
      <View style={styles.ratingRow}>
        {RATING_OPTIONS.map((rate) => {
          const isSelected = selectedRating === rate;
          return (
            <TouchableOpacity
              key={rate}
              style={[
                styles.ratingPill,
                isSelected && styles.ratingPillSelected,
              ]}
              onPress={() => {
                onSelectRating(isSelected ? null : rate);
              }}
              activeOpacity={0.7}
            >
              <Image
                source={require('@assets/images/common/star.png')}
                style={[
                  styles.ratingStarIcon,
                  isSelected ? styles.starFilled : styles.starEmpty,
                ]}
                resizeMode="contain"
              />
              <AppText
                style={[
                  styles.ratingPillText,
                  isSelected && styles.ratingPillTextSelected,
                ]}
              >
                {rate.toFixed(1)}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default FilterRatingSection;
