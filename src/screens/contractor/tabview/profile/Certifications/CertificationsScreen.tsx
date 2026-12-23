import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContractorAppStackParamList } from '@navigation/contractor/ContractorAppStack';
import { verticalScale, horizontalScale } from '@styles/mixins';
import colors from '@styles/colors';
import TopHeader from '@components/TopHeader';
import strings from '@constants/strings';
import AuthService from '@config/authService';
import ContractorService from '@config/contractorService';
import { Toast } from '@utils/ToastManager';
import SkeletonFrame from '@components/SkeletonFrame';
import { screenStyles as styles } from './styles';
import CertificationItem from './components/CertificationItem';
import CertificationBottomSheet, { Certificate, MasterCertificate } from './components/CertificationBottomSheet';
import { getCloudFrontUrl } from '@utils/awsUploadHelper';
import AppText from '@components/AppText';
import EmptyState from '@components/EmptyState';
import { devDebugger } from '@utils/devDebugger';

type NavigationProp = NativeStackNavigationProp<ContractorAppStackParamList, 'Certifications'>;

const CertificationsScreen = () => {
    const navigation = useNavigation<NavigationProp>();
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [availableCertificates, setAvailableCertificates] = useState<MasterCertificate[]>([]);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingCertificate, setEditingCertificate] = useState<Certificate | null>(null);

    useEffect(() => {
        const loadInitialData = async () => {
            setIsInitialLoading(true);
            await Promise.all([fetchMasterCertificates(), fetchUserCertificates()]);
            setIsInitialLoading(false);
        };
        loadInitialData();
    }, []);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await Promise.all([fetchMasterCertificates(), fetchUserCertificates()]);
        setIsRefreshing(false);
    };

    const fetchMasterCertificates = async () => {
        try {
            const response = await AuthService.getCertificates();
            if (response.success && response.data) {
                setAvailableCertificates(response.data);
            }
        } catch (error: any) {
            devDebugger.log('Error fetching master certificates:', error);
        }
    };

    const fetchUserCertificates = async () => {
        try {
            const response = await ContractorService.getCertificates();
            if (response.success && response.data) {
                const mapped: Certificate[] = response.data.map((item: any) => {
                    let certStatus = item.status || item.verificationStatus || 'valid';
                    if (item.isExpired === true) {
                        certStatus = 'expired';
                    } else if (item.isExpiringSoon === true) {
                        certStatus = 'expiring_soon';
                    } else if (item.isActive === false) {
                        certStatus = 'expired';
                    }

                    return {
                        id: item._id || item.certificateId,
                        certificateRecordId: item.certificateId || item._id,
                        name: item.name || item.type,
                        status: certStatus,
                        fileUrl: item.url,
                        fileName: item.url?.split('/').pop(),
                        issueDate: item.issueDate,
                        expiryDate: item.expiryDate || item.expiresAt || item.validUntil,
                        expiryStatus: certStatus,
                        isExpired: item.isExpired,
                        isExpiringSoon: item.isExpiringSoon,
                        isActive: item.isActive,
                    };
                });
                setCertificates(mapped);
            }
        } catch (error: any) {
            devDebugger.log('Error fetching user certificates:', error);
        }
    };

    const handleAddCertificate = () => {
        setEditingCertificate(null);
        setIsModalVisible(true);
    };

    const handleEditCertificate = (item: Certificate) => {
        if (item.isExpiringSoon || item.expiryStatus === 'expiring_soon' || item.status === 'expiring_soon') {
            return;
        }
        setEditingCertificate(item);
        setIsModalVisible(true);
    };

    const handleCloseModal = () => {
        setIsModalVisible(false);
        setEditingCertificate(null);
    };

    const handleModalSuccess = () => {
        fetchUserCertificates();
    };

    const ShimmerCell = () => (
        <View style={{ marginBottom: verticalScale(16) }}>
            <SkeletonFrame
                width={'100%'}
                height={verticalScale(70)}
                borderRadius={horizontalScale(16)}
            />
        </View>
    );

    const handleOpenCertificate = (url?: string, title?: string) => {
        const trimmed = typeof url === 'string' ? url.trim() : '';
        if (!trimmed) {
            Toast.show({
                type: 'error',
                text2: strings.auth.contractor.certifications.urlNotFound,
            });
            return;
        }
        const resolvedUrl = getCloudFrontUrl(trimmed);
        if (!resolvedUrl || !resolvedUrl.trim()) {
            Toast.show({
                type: 'error',
                text2: strings.auth.contractor.certifications.urlNotFound,
            });
            return;
        }
        navigation.navigate('WebView', { url: resolvedUrl, title: title || strings.auth.contractor.certifications.screenTitle });
    };

    const renderItem = ({ item }: { item: Certificate }) => (
        <CertificationItem
            name={item.name}
            url={item.fileUrl}
            onPress={() => handleOpenCertificate(item.fileUrl, item.name)}
            onEdit={() => handleEditCertificate(item)}
            expiryDate={item.expiryDate}
            status={item.expiryStatus || item.status}
            isExpired={item.isExpired}
            isExpiringSoon={item.isExpiringSoon}
            isActive={item.isActive}
        />
    );

    return (
        <View style={styles.root}>
            <TopHeader
                title={strings.auth.contractor.profile.certifications || strings.auth.contractor.certifications.screenTitle}
                onBack={() => navigation.goBack()}
            />

            <View style={styles.container}>
                {isInitialLoading ? (
                    <View style={styles.listContent}>
                        {[1, 2, 3, 4, 5].map(idx => <ShimmerCell key={idx} />)}
                    </View>
                ) : (
                    <FlatList
                        data={certificates}
                        renderItem={renderItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={[
                            styles.listContent,
                            certificates.length === 0 && { flexGrow: 1, justifyContent: 'center' }
                        ]}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={handleRefresh}
                                colors={[colors.primary]}
                                tintColor={colors.primary}
                            />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <EmptyState
                                    imageSource={require('@assets/images/common/noData.png')}
                                    title={strings.auth.contractor.certifications.noCertifications}
                                />
                            </View>
                        }
                    />
                )}

                <TouchableOpacity
                    style={styles.fab}
                    onPress={handleAddCertificate}
                    activeOpacity={0.8}
                >
                    <Image
                        source={require('@assets/images/common/addGradient.png')}
                        style={styles.fabIcon}
                    />
                </TouchableOpacity>
            </View>

            <CertificationBottomSheet
                visible={isModalVisible}
                onClose={handleCloseModal}
                onSuccess={handleModalSuccess}
                editingCertificate={editingCertificate}
                userCertificates={certificates}
                availableCertificates={availableCertificates}
            />
        </View>
    );
};

export default CertificationsScreen;
