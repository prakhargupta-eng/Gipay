// src/screens/client/tabview/home/createjob/components/CreateJobBottomBar.tsx

import React from 'react';
import { View } from 'react-native';
import CustomButton from '@components/CustomButton';
import strings from '@constants/strings';
import colors from '@styles/colors';
import styles from '../styles';

interface CreateJobBottomBarProps {
  isEdit: boolean;
  isDraft?: boolean;
  isSubmitting: boolean;
  isUploadingDoc: boolean;
  onUpdateJob: () => void;
  onSaveAsDraft: () => void;
  onPreview: () => void;
}

export const CreateJobBottomBar: React.FC<CreateJobBottomBarProps> = ({
  isEdit,
  isDraft = false,
  isSubmitting,
  isUploadingDoc,
  onUpdateJob,
  onSaveAsDraft,
  onPreview,
}) => {
  if (isEdit) {
    return (
      <View style={styles.buttonRow}>
        <CustomButton
          title={strings.client.createJob.updateBtn}
          onPress={onUpdateJob}
          loading={isSubmitting}
          style={{ width: '100%' }}
          disabled={isUploadingDoc}
        />
      </View>
    );
  }

  return (
    <View style={styles.buttonRow}>
      {!isDraft && (
        <CustomButton
          title={strings.client.createJob.saveAsDraft}
          onPress={onSaveAsDraft}
          loading={isSubmitting}
          style={{
            width: '48%',
            backgroundColor: colors.white,
            borderWidth: 1,
            borderColor: colors.primary,
          }}
          textStyle={{ color: colors.primary }}
          gradientColors={[colors.white, colors.white]}
          disabled={isUploadingDoc}
        />
      )}
      <CustomButton
        title={strings.client.createJob.preview}
        onPress={onPreview}
        style={{ width: isDraft ? '100%' : '48%' }}
        disabled={isUploadingDoc}
      />
    </View>
  );
};

export default CreateJobBottomBar;
