// src/screens/contractor/tabview/home/discover/DiscoverJobs/components/filterModal/FilterCertificationSection.tsx

import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import DropdownField from '@components/DropdownField';
import JobService from '@config/jobService';
import { devDebugger } from '@utils/devDebugger';
import strings from '@constants/strings';
import styles from './styles';

// Module-level in-memory cache to prevent multiple network calls across mounts/renders
let cachedCertOptions: Array<{ label: string; value: string }> | null = null;
let isFetchingCerts = false;

interface FilterCertificationSectionProps {
  selectedCertId: string | null;
  selectedCertName: string | null;
  onSelectCertificate: (id: string | null, name: string | null) => void;
  visible?: boolean;
}

export const FilterCertificationSection: React.FC<FilterCertificationSectionProps> = ({
  selectedCertId,
  selectedCertName,
  onSelectCertificate,
  visible,
}) => {
  const [certificationOptions, setCertificationOptions] = useState<Array<{ label: string; value: string }>>(
    cachedCertOptions || []
  );

  // Fetch certificates from JobService (cached in memory)
  useEffect(() => {
    let isMounted = true;

    // If already cached in memory, use cached list
    if (cachedCertOptions && cachedCertOptions.length > 0) {
      setCertificationOptions(cachedCertOptions);
      return;
    }

    JobService.getCertificates()
      .then((response) => {
        if (isMounted && response?.success && response.data && Array.isArray(response.data)) {
          const mapped = response.data.map((item: any) => ({
            label: item.name,
            value: item.id || item._id,
          }));
          cachedCertOptions = mapped;
          setCertificationOptions(mapped);
        }
      })
      .catch((error) => {
        devDebugger.error('Error fetching certificates in FilterCertificationSection:', error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleDropdownChange = (val: string) => {
    const selected = certificationOptions.find((c) => c.value === val);
    onSelectCertificate(val, selected ? selected.label : null);
  };

  return (
    <View style={styles.section}>
      <DropdownField
        label={strings.auth.contractor.discover.certifications}
        labelStyle={[styles.sectionLabel, { marginLeft: 0 }]}
        placeholder={strings.auth.contractor.discover.selectCertificate}
        data={certificationOptions}
        value={selectedCertId}
        onChange={handleDropdownChange}
        containerStyle={styles.certDropdown}
      />
    </View>
  );
};

export default FilterCertificationSection;
