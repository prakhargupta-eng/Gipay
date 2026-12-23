import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    Modal,
} from 'react-native';
import CustomToast from '@components/CustomToast';
import DropdownField from '@components/DropdownField';
import AppText from '@components/AppText';
import DatePicker from 'react-native-date-picker';
import strings from '@constants/strings';
import colors from '@styles/colors';
import { verticalScale } from '@styles/mixins';
import { useSystemStore } from '@store/useSystemStore';
import { pick, types } from '@react-native-documents/picker';
import ContractorService from '@config/contractorService';
import AuthService from '@config/authService';
import { Toast } from '@utils/ToastManager';
import { getPresignedUrl, uploadToS3, isUploadAborted } from '@utils/awsUploadHelper';
import { getFileIcon } from '@utils/fileUtils';
import { formatLocalDateString } from '@utils/dateUtils';
import { formatDateYYYYMMDD } from '@utils/validation';
import { devDebugger } from '@utils/devDebugger';
import { screenStyles as styles } from '../styles';

export interface Certificate {
    id: string;
    certificateRecordId: string;
    name: string;
    status: string;
    fileUrl: string;
    fileName?: string;
    issueDate?: string;
    expiryDate?: string;
    expiryStatus?: string;
    isExpired?: boolean;
    isExpiringSoon?: boolean;
    isActive?: boolean;
}

export interface MasterCertificate {
    id: string;
    name: string;
}

export interface CertificationBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editingCertificate: Certificate | null;
    userCertificates?: Certificate[];
    availableCertificates?: MasterCertificate[];
}

const CertificationBottomSheet: React.FC<CertificationBottomSheetProps> = ({
    visible,
    onClose,
    onSuccess,
    editingCertificate,
    userCertificates,
    availableCertificates,
}) => {
    const settings = useSystemStore(state => state.settings);
    const toastRef = useRef<any>(null);
    const uploadAbortControllerRef = useRef<AbortController | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [certName, setCertName] = useState('');
    const [certId, setCertId] = useState('');
    const [masterCertificates, setMasterCertificates] = useState<MasterCertificate[]>(availableCertificates || []);
    const [selectedFile, setSelectedFile] = useState<any>(null);
    const [openDatePicker, setOpenDatePicker] = useState(false);
    const [expiryDate, setExpiryDate] = useState<Date | null>(null);
    const [formErrors, setFormErrors] = useState<{ certName?: string; expiryDate?: string; file?: string }>({});
    const [apiError, setApiError] = useState<string>('');

    const isEditing = !!editingCertificate;

    const fetchCertificates = async () => {
        try {
            const response = await AuthService.getCertificates();
            if (response.success && response.data) {
                setMasterCertificates(response.data);
                if (editingCertificate) {
                    const matched = response.data.find(
                        (c: any) =>
                            c.name.toLowerCase().trim() === editingCertificate.name.toLowerCase().trim() ||
                            c.id === (editingCertificate.certificateRecordId || editingCertificate.id)
                    );
                    if (matched) {
                        setCertId(matched.id);
                    }
                }
            }
        } catch (error) {
            devDebugger.log('Error fetching certificates in bottom sheet:', error);
        }
    };

    const getMinExpiryDate = () => {
        const minDate = new Date();
        minDate.setDate(minDate.getDate() + 15);
        minDate.setHours(0, 0, 0, 0);
        return minDate;
    };

    useEffect(() => {
        if (visible) {
            void fetchCertificates();
            const minExpiry = getMinExpiryDate();

            if (editingCertificate) {
                setCertName(editingCertificate.name);
                setCertId(editingCertificate.certificateRecordId || editingCertificate.id);
                // Keep file empty in all cases as user selects manually
                setSelectedFile(null);
                // Default to 15 days ahead date
                setExpiryDate(minExpiry);
            } else {
                setCertName('');
                setCertId('');
                setSelectedFile(null);
                // Default to 15 days ahead date for new certificate
                setExpiryDate(minExpiry);
            }
            setFormErrors({});
            setApiError('');
        } else {
            uploadAbortControllerRef.current?.abort();
            uploadAbortControllerRef.current = null;
            setIsLoading(false);
            setApiError('');
        }
    }, [visible, editingCertificate]);

    useEffect(() => {
        return () => {
            uploadAbortControllerRef.current?.abort();
            uploadAbortControllerRef.current = null;
        };
    }, []);

    const handleClose = () => {
        uploadAbortControllerRef.current?.abort();
        uploadAbortControllerRef.current = null;
        setIsLoading(false);
        setFormErrors({});
        setApiError('');
        onClose();
    };

    const handlePickDocument = async () => {
        try {
            const [result] = await pick({
                type: [types.pdf, types.doc, types.docx],
                copyTo: 'cachesDirectory',
            });
            if (result) {
                const minSizeUnit = settings?.minDocumentSizeUnit || 'KB';
                const minSizeValue = settings?.minDocumentSize || 1;
                const minSizeInBytes = minSizeUnit.toUpperCase() === 'MB' ? minSizeValue * 1024 * 1024 : minSizeValue * 1024;

                const maxSizeUnit = settings?.maxDocumentSizeUnit || 'MB';
                const maxSizeValue = settings?.maxDocumentSize || 10;
                const maxSizeInBytes = maxSizeUnit.toUpperCase() === 'MB' ? maxSizeValue * 1024 * 1024 : maxSizeValue * 1024;

                if (result.size && (result.size < minSizeInBytes || result.size > maxSizeInBytes)) {
                    Toast.show({
                        type: 'error',
                        text1: strings.auth.contractor.certifications.invalidFileSize,
                        text2: strings.auth.contractor.certifications.fileSizeLimitError(minSizeValue, minSizeUnit, maxSizeValue, maxSizeUnit)
                    });
                    return;
                }
            }
            setSelectedFile(result);
            if (formErrors.file) setFormErrors(prev => ({ ...prev, file: '' }));
            if (apiError) setApiError('');
        } catch (err) {
            devDebugger.log('Document picker error:', err);
        }
    };

    const handleSave = async () => {
        setApiError('');
        const errors: { certName?: string; expiryDate?: string; file?: string } = {};

        if (!certName.trim()) {
            errors.certName = strings.auth.contractor.certifications.pleaseSelectCertificate;
        }

        if (!expiryDate) {
            errors.expiryDate = strings.auth.contractor.certifications.pleaseSelectExpiryDate;
        } else {
            const minExpiry = getMinExpiryDate();
            if (expiryDate < minExpiry) {
                errors.expiryDate = strings.auth.contractor.certifications.expiryDateMinLimitError;
            }
        }

        if (!selectedFile) {
            errors.file = strings.auth.contractor.certifications.pleaseUploadDocument;
        }

        setFormErrors(errors);

        if (Object.keys(errors).length > 0) {
            const firstMsg = errors.certName || errors.expiryDate || errors.file;
            toastRef.current?.show({
                type: 'error',
                text2: firstMsg
            });
            return;
        }

        uploadAbortControllerRef.current?.abort();
        const controller = new AbortController();
        uploadAbortControllerRef.current = controller;

        setIsLoading(true);
        try {
            let fileUrl = selectedFile.uri;

            if (selectedFile.uri && (selectedFile.uri.startsWith('content://') || selectedFile.uri.startsWith('file://'))) {
                const presignedRes = await getPresignedUrl(
                    selectedFile.size || 0,
                    selectedFile.type || 'application/pdf',
                    'contractor-docs',
                    controller.signal
                );

                if (controller.signal.aborted) return;

                if (presignedRes?.uploadUrl) {
                    await uploadToS3(
                        presignedRes.uploadUrl,
                        selectedFile.uri,
                        selectedFile.type || 'application/pdf',
                        controller.signal
                    );
                    if (controller.signal.aborted) return;
                    fileUrl = presignedRes.key;
                } else {
                    throw new Error(strings.auth.contractor.certifications.failedToGetUploadUrl);
                }
            }

            if (controller.signal.aborted) return;

            if (editingCertificate) {
                const targetCertId = editingCertificate.certificateRecordId || editingCertificate.id;
                const updatePayload: any = {
                    certificateId: certId || targetCertId,
                    name: certName,
                    type: certName,
                    url: fileUrl,
                };
                if (expiryDate) {
                    const minExpiry = getMinExpiryDate();
                    if (expiryDate < minExpiry) {
                        toastRef.current?.show({ type: 'error', text2: strings.auth.contractor.certifications.expiryDateMinLimitError });
                        return;
                    }
                    updatePayload.expiryDate = expiryDate.toISOString();
                }
                if (editingCertificate.issueDate) {
                    updatePayload.issueDate = editingCertificate.issueDate;
                }

                const response = await ContractorService.updateCertificate(targetCertId, updatePayload);

                if (response.success) {
                    Toast.show({
                        type: 'success',
                        text1: strings.common.success,
                        text2: strings.auth.contractor.certifications.updateSuccess || 'Certificate updated successfully'
                    });
                    onSuccess();
                    handleClose();
                } else {
                    const errorMsg =
                        response.message ||
                        (response as any).error?.message ||
                        strings.auth.contractor.certifications.updateFailed ||
                        'Failed to update certificate';
                    setApiError(errorMsg);
                    return;
                }
            } else {
                const payload: any = {
                    certificateId: certId,
                    type: certName,
                    url: fileUrl
                };
                if (expiryDate) {
                    const minExpiry = getMinExpiryDate();
                    if (expiryDate < minExpiry) {
                        toastRef.current?.show({ type: 'error', text2: strings.auth.contractor.certifications.expiryDateMinLimitError });
                        return;
                    }
                    payload.expiryDate = formatDateYYYYMMDD(expiryDate);
                }

                const response = await ContractorService.addCertificate(payload);

                if (response.success) {
                    Toast.show({
                        type: 'success',
                        text1: strings.common.success,
                        text2: strings.auth.contractor.certifications.addSuccess
                    });
                    onSuccess();
                    handleClose();
                } else {
                    const errorMsg =
                        response.message ||
                        (response as any).error?.message ||
                        strings.auth.contractor.certifications.failedToSave ||
                        'Failed to save certificate';
                    setApiError(errorMsg);
                    return;
                }
            }
        } catch (error: any) {
            if (isUploadAborted(error, uploadAbortControllerRef.current?.signal)) {
                devDebugger.log('Certificate upload aborted by user');
                return;
            }
            const errorMsg =
                error?.response?.data?.message ||
                error?.response?.data?.error?.message ||
                error?.message ||
                strings.common.somethingWentWrong;
            setApiError(errorMsg);
        } finally {
            setIsLoading(false);
            uploadAbortControllerRef.current = null;
        }
    };

    const minExpiryDate = getMinExpiryDate();

    return (
        <>
            <Modal
                visible={visible}
                transparent
                animationType="slide"
                onRequestClose={handleClose}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHandle} />
                        <View style={styles.twoColumnRow}>
                            <View style={styles.columnField}>
                                <DropdownField
                                    label={strings.auth.contractor.certifications.certificateLabel}
                                    placeholder={strings.common.select}
                                    value={certName}
                                    error={formErrors.certName}
                                    data={masterCertificates.map(c => c.name)}
                                    disabled={isEditing}
                                    containerStyle={isEditing ? styles.disabledDropdown : undefined}
                                    onChange={(val) => {
                                        setCertName(val);
                                        const selected = masterCertificates.find(c => c.name === val);
                                        if (selected) setCertId(selected.id);
                                        if (formErrors.certName) setFormErrors(prev => ({ ...prev, certName: '' }));
                                        if (apiError) setApiError('');
                                    }}
                                    wrapperStyle={styles.halfDropdownWrapper}
                                    labelStyle={styles.inputLabel}
                                />
                            </View>

                            <View style={styles.columnField}>
                                <AppText style={styles.inputLabel}>{strings.auth.contractor.certifications.expireDateLabel}</AppText>
                                <TouchableOpacity
                                    style={[
                                        styles.datePickerButton,
                                        !!formErrors.expiryDate && { borderColor: colors.red }
                                    ]}
                                    onPress={() => setOpenDatePicker(true)}
                                    activeOpacity={0.8}
                                    disabled={isLoading}
                                >
                                    <AppText
                                        style={expiryDate ? styles.selectedDateText : styles.placeholderDateText}
                                        numberOfLines={1}
                                        ellipsizeMode="tail"
                                    >
                                        {expiryDate ? formatLocalDateString(expiryDate) : strings.common.select}
                                    </AppText>
                                    <Image
                                        source={require('@assets/images/common/dropdown.png')}
                                        style={styles.dropdownArrowIcon}
                                        resizeMode="contain"
                                    />
                                </TouchableOpacity>
                                {!!formErrors.expiryDate && (
                                    <AppText style={styles.errorText}>{formErrors.expiryDate}</AppText>
                                )}
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[
                                styles.uploadBox,
                                !!formErrors.file && { borderColor: colors.red }
                            ]}
                            onPress={handlePickDocument}
                        >
                            {selectedFile ? (
                                <View style={styles.selectedFileContainer}>
                                    <Image
                                        source={getFileIcon(selectedFile.uri)}
                                        style={styles.fileIcon}
                                    />
                                    <AppText style={styles.fileNameText} numberOfLines={1} ellipsizeMode="tail">{selectedFile.name}</AppText>
                                </View>
                            ) : (
                                <>
                                    <View style={styles.uploadIconContainer}>
                                        <Image
                                            source={require('@assets/images/common/upload.png')}
                                            style={styles.uploadIcon}
                                        />
                                    </View>
                                    <AppText style={styles.uploadTitle}>
                                        {strings.auth.contractor.certifications.uploadCertificate}
                                    </AppText>
                                    <AppText style={styles.uploadSubtitle}>
                                        {strings.auth.contractor.completeProfile.docSizeLimit(settings?.maxDocumentSize || 10, settings?.maxDocumentSizeUnit || 'MB')}
                                    </AppText>
                                </>
                            )}
                        </TouchableOpacity>
                        {!!formErrors.file && (
                            <AppText style={[styles.errorText, { marginTop: -verticalScale(16), marginBottom: verticalScale(16) }]}>
                                {formErrors.file}
                            </AppText>
                        )}

                        {!!apiError && (
                            <View style={styles.apiErrorBox}>
                                <Image
                                    source={require('@assets/images/common/error.png')}
                                    style={styles.apiErrorIcon}
                                />
                                <AppText style={styles.apiErrorText}>{apiError}</AppText>
                            </View>
                        )}

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.cancelBtn]}
                                onPress={handleClose}
                                disabled={isLoading}
                            >
                                <AppText style={styles.cancelBtnText}>{strings.common.cancel}</AppText>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.saveBtn]}
                                onPress={handleSave}
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <ActivityIndicator size="small" color={colors.white} />
                                ) : (
                                    <AppText style={styles.saveBtnText}>
                                        {isEditing ? (strings.common.update || 'Update') : strings.common.save}
                                    </AppText>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <CustomToast ref={toastRef} />
            </Modal>

            <DatePicker
                modal
                open={openDatePicker}
                date={expiryDate && expiryDate >= minExpiryDate ? expiryDate : minExpiryDate}
                minimumDate={minExpiryDate}
                mode="date"
                onConfirm={(date) => {
                    setOpenDatePicker(false);
                    const minExpiry = getMinExpiryDate();
                    if (date < minExpiry) {
                        toastRef.current?.show({ type: 'error', text2: strings.auth.contractor.certifications.expiryDateMinLimitError });
                        return;
                    }
                    setExpiryDate(date);
                    if (formErrors.expiryDate) setFormErrors(prev => ({ ...prev, expiryDate: '' }));
                    if (apiError) setApiError('');
                }}
                onCancel={() => {
                    setOpenDatePicker(false);
                }}
            />
        </>
    );
};

export default CertificationBottomSheet;
