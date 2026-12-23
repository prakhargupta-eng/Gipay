// src/screens/client/tabview/home/createjob/components/JobInfoSection.tsx

import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import AppText from '@components/AppText';
import InputField from '@components/InputField';
import DropdownField from '@components/DropdownField';
import strings from '@constants/strings';
import colors from '@styles/colors';
import styles from '../styles';

interface JobInfoSectionProps {
  jobTitle: string;
  onChangeJobTitle: (val: string) => void;
  description: string;
  onChangeDescription: (val: string) => void;
  location: string;
  onPressLocation: () => void;
  contractors: string;
  onChangeContractors: (val: string) => void;
  certification: string[];
  onChangeCertification: (val: string[]) => void;
  certificationOptions: any[];
  errors: Record<string, string>;
  isEdit: boolean;
  isEditable: boolean;
}

export const JobInfoSection: React.FC<JobInfoSectionProps> = ({
  jobTitle,
  onChangeJobTitle,
  description,
  onChangeDescription,
  location,
  onPressLocation,
  contractors,
  onChangeContractors,
  certification,
  onChangeCertification,
  certificationOptions,
  errors,
  isEdit,
  isEditable,
}) => {
  return (
    <>
      <AppText style={styles.sectionTitle}>{strings.client.createJob.jobInfo}</AppText>
      
      {/* Job Title */}
      <InputField
        label={strings.client.createJob.jobTitle}
        placeholder={strings.client.createJob.jobTitlePlaceholder}
        value={jobTitle}
        onChangeText={onChangeJobTitle}
        error={errors.jobTitle}
        wrapperStyle={styles.fieldWrapper}
        editable={!isEdit || isEditable}
      />

      {/* Job Description */}
      <InputField
        label={strings.client.createJob.jobDescription}
        placeholder={strings.client.createJob.jobDescriptionPlaceholder}
        value={description}
        onChangeText={onChangeDescription}
        error={errors.description}
        multiline
        numberOfLines={4}
        wrapperStyle={styles.fieldWrapper}
        containerStyle={styles.bioContainer}
        inputStyle={styles.bioInput}
        editable={true}
      />

      {/* Job Location */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPressLocation}
        disabled={isEdit}
      >
        <InputField
          label={strings.client.createJob.jobLocation}
          placeholder={strings.client.createJob.jobLocationPlaceholder}
          value={location}
          editable={false}
          pointerEvents="none"
          multiline
          containerStyle={styles.locationContainer}
          inputStyle={styles.locationInput}
          onChangeText={() => {}}
          error={errors.location}
          wrapperStyle={styles.fieldWrapper}
          renderRightIcon={() => (
            <Image
              source={require('@assets/images/common/pinLocation.png')}
              style={{ width: 20, height: 20, tintColor: colors.gray }}
            />
          )}
        />
      </TouchableOpacity>

      {/* Contractors Required */}
      <InputField
        label={strings.client.createJob.contractorsRequired}
        placeholder={strings.client.createJob.contractorsPlaceholder}
        value={contractors}
        onChangeText={onChangeContractors}
        error={errors.contractors}
        keyboardType="numeric"
        maxLength={5}
        wrapperStyle={styles.fieldWrapper}
        editable={true}
      />

      {/* Required Certification */}
      <DropdownField
        label={strings.client.createJob.requiredCertification}
        placeholder={strings.client.createJob.requiredCertificationPlaceholder}
        data={certificationOptions}
        value={certification}
        isMultiSelect={true}
        onChange={onChangeCertification}
        error={errors.certification}
        wrapperStyle={styles.fieldWrapper}
        disabled={isEdit}
      />
    </>
  );
};

export default JobInfoSection;
