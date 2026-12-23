// src/screens/client/tabview/home/createjob/components/DocumentUploadSection.tsx

import React from 'react';
import { View, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import AppText from '@components/AppText';
import strings from '@constants/strings';
import colors from '@styles/colors';
import { getFileIcon } from '@utils/fileUtils';
import styles from '../styles';

interface DocumentUploadSectionProps {
  documents: any[];
  isUploadingDoc: boolean;
  onPickDocument: () => void;
  onRemoveDocument: (index: number) => void;
  maxDocumentSize?: number;
  maxDocumentSizeUnit?: string;
  isEdit: boolean;
}

export const DocumentUploadSection: React.FC<DocumentUploadSectionProps> = ({
  documents,
  isUploadingDoc,
  onPickDocument,
  onRemoveDocument,
  maxDocumentSize = 5,
  maxDocumentSizeUnit = 'MB',
  isEdit,
}) => {
  const importIcon = require('@assets/images/common/upload.png');

  return (
    <View style={styles.documentSection}>
      <AppText style={styles.uploadSectionHeader}>
        {strings.client.createJob.documentUploadTitle}
      </AppText>

      <TouchableOpacity
        style={[
          styles.uploadContainer,
          (isUploadingDoc || documents.length >= 3) && { opacity: 0.7 }
        ]}
        onPress={onPickDocument}
        activeOpacity={0.7}
        disabled={isUploadingDoc || isEdit || documents.length >= 3}
      >
        {isUploadingDoc ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <>
            <View style={styles.uploadIconContainer}>
              <Image source={importIcon} style={styles.upload} />
            </View>
            <AppText style={styles.uploadText}>{strings.auth.client.setupOrg.uploadPlaceholder}</AppText>
            <AppText style={styles.uploadSubText}>
              {strings.client.createJob.uploadSubtitle(maxDocumentSize, maxDocumentSizeUnit)}
            </AppText>
          </>
        )}
      </TouchableOpacity>

      <View style={styles.uploadedDocsList}>
        {documents.map((doc, index) => (
          <View key={index} style={styles.docItemRow}>
            <View style={styles.docPreviewBox}>
              <Image
                source={getFileIcon(doc.s3Url || doc.uri)}
                style={styles.docIconLarge}
              />
              {!isEdit && (
                <TouchableOpacity
                  style={styles.removeDocBadge}
                  onPress={(e) => {
                    e.stopPropagation();
                    onRemoveDocument(index);
                  }}
                >
                  <Image
                    source={require('@assets/images/common/close.png')}
                    style={styles.removeIconImg}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              )}
            </View>
            <AppText style={styles.docNameText} numberOfLines={3}>
              {doc.fileName || doc.name}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
};

export default DocumentUploadSection;
