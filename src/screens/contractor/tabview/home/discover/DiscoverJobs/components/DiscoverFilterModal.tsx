// src/screens/contractor/tabview/home/discover/DiscoverJobs/components/DiscoverFilterModal.tsx

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import AppText from '@components/AppText';
import CustomToast from '@components/CustomToast';
import { Toast } from '@utils/ToastManager';
import strings from '@constants/strings';
import styles from './filterModal/styles';
import FilterDateSection from './filterModal/FilterDateSection';
import FilterRateSlider, {
  DEFAULT_MIN_RATE,
  DEFAULT_MAX_RATE,
} from './filterModal/FilterRateSlider';
import FilterRatingSection from './filterModal/FilterRatingSection';
import FilterCertificationSection from './filterModal/FilterCertificationSection';

export interface DiscoverFilterValues {
  startDate: Date | null;
  endDate: Date | null;
  minHourlyRate: number | null;
  maxHourlyRate: number | null;
  clientRating: number | null;
  certificationId: string | null;
  certificationName?: string | null;
}

interface DiscoverFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: DiscoverFilterValues) => void;
  onClear: () => void;
  initialFilters: DiscoverFilterValues;
}

export const DiscoverFilterModal: React.FC<DiscoverFilterModalProps> = ({
  visible,
  onClose,
  onApply,
  onClear,
  initialFilters,
}) => {
  const toastRef = useRef<any>(null);

  const setModalToastRef = useCallback((node: any) => {
    if (toastRef.current && !node) {
      Toast.popInstance(toastRef.current);
    }
    toastRef.current = node;
    if (node) {
      Toast.pushInstance(node);
    }
  }, []);

  useEffect(() => {
    if (visible && toastRef.current) {
      Toast.pushInstance(toastRef.current);
    } else if (!visible && toastRef.current) {
      Toast.popInstance(toastRef.current);
    }
    return () => {
      if (toastRef.current) {
        Toast.popInstance(toastRef.current);
      }
    };
  }, [visible]);

  // Temporary State
  const [tempStartDate, setTempStartDate] = useState<Date | null>(initialFilters.startDate);
  const [tempEndDate, setTempEndDate] = useState<Date | null>(initialFilters.endDate);
  const [minRate, setMinRate] = useState<number>(initialFilters.minHourlyRate ?? DEFAULT_MIN_RATE);
  const [maxRate, setMaxRate] = useState<number>(initialFilters.maxHourlyRate ?? DEFAULT_MAX_RATE);
  const [selectedRating, setSelectedRating] = useState<number | null>(initialFilters.clientRating);
  const [selectedCertId, setSelectedCertId] = useState<string | null>(initialFilters.certificationId);
  const [selectedCertName, setSelectedCertName] = useState<string | null>(initialFilters.certificationName ?? null);

  // Sync when modal opens
  useEffect(() => {
    if (visible) {
      setTempStartDate(initialFilters.startDate);
      setTempEndDate(initialFilters.endDate);
      setMinRate(initialFilters.minHourlyRate ?? DEFAULT_MIN_RATE);
      setMaxRate(initialFilters.maxHourlyRate ?? DEFAULT_MAX_RATE);
      setSelectedRating(initialFilters.clientRating);
      setSelectedCertId(initialFilters.certificationId);
      setSelectedCertName(initialFilters.certificationName ?? null);
    }
  }, [visible, initialFilters]);

  const handleApply = () => {
    if (tempEndDate && !tempStartDate) {
      Toast.showError(strings.auth.contractor.discover.startDateRequired);
      return;
    }

    if (tempStartDate && tempEndDate) {
      const start = new Date(tempStartDate.getFullYear(), tempStartDate.getMonth(), tempStartDate.getDate());
      const end = new Date(tempEndDate.getFullYear(), tempEndDate.getMonth(), tempEndDate.getDate());
      if (start > end) {
        Toast.showError(strings.auth.contractor.discover.endDateBeforeStart);
        return;
      }
    }

    onApply({
      startDate: tempStartDate,
      endDate: tempEndDate,
      minHourlyRate: minRate,
      maxHourlyRate: maxRate,
      clientRating: selectedRating,
      certificationId: selectedCertId,
      certificationName: selectedCertName,
    });
    onClose();
  };

  const handleClear = () => {
    setTempStartDate(null);
    setTempEndDate(null);
    setMinRate(DEFAULT_MIN_RATE);
    setMaxRate(DEFAULT_MAX_RATE);
    setSelectedRating(null);
    setSelectedCertId(null);
    setSelectedCertName(null);
    onClear();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              {/* Handle bar */}
              <View style={styles.handle} />

              {/* Header: Title & Clear */}
              <View style={styles.header}>
                <View style={{ width: 44 }} />
                <AppText style={styles.title}>{strings.auth.contractor.discover.filterBy}</AppText>
                <TouchableOpacity
                  onPress={handleClear}
                  activeOpacity={0.7}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <AppText style={styles.clearText}>{strings.auth.contractor.discover.clear}</AppText>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* 1. Date Selection Helper Component */}
                <FilterDateSection
                  startDate={tempStartDate}
                  endDate={tempEndDate}
                  onSelectStartDate={setTempStartDate}
                  onSelectEndDate={setTempEndDate}
                />

                {/* 2. Hourly Rate Range Slider Helper Component */}
                <FilterRateSlider
                  minRate={minRate}
                  maxRate={maxRate}
                  onChangeRate={(newMin, newMax) => {
                    setMinRate(newMin);
                    setMaxRate(newMax);
                  }}
                />

                {/* 3. Client Rating Pills Helper Component */}
                <FilterRatingSection
                  selectedRating={selectedRating}
                  onSelectRating={setSelectedRating}
                />

                {/* 4. Certifications Dropdown Helper Component */}
                <FilterCertificationSection
                  visible={visible}
                  selectedCertId={selectedCertId}
                  selectedCertName={selectedCertName}
                  onSelectCertificate={(id, name) => {
                    setSelectedCertId(id);
                    setSelectedCertName(name);
                  }}
                />

                {/* Action Buttons: Cancel & Apply */}
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={onClose}
                    activeOpacity={0.7}
                  >
                    <AppText style={styles.cancelButtonText}>{strings.auth.contractor.discover.cancel}</AppText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.button, styles.applyButton]}
                    onPress={handleApply}
                    activeOpacity={0.8}
                  >
                    <AppText style={styles.applyButtonText}>{strings.auth.contractor.discover.apply}</AppText>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
      <CustomToast ref={setModalToastRef} />
    </Modal>
  );
};

export default DiscoverFilterModal;
