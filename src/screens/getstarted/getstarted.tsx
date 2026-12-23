import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StatusBar,
  Animated,
  ScrollView,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import styles from './style';
import ToggleSwitch from '@components/ToggleSwitch';
import CustomButton from '@components/CustomButton';
import strings from '@constants/strings';
import { useAuth } from '@context/AuthContext';
import colors from '@styles/colors';
import AppText from '@components/AppText';
import useResponsive from '@hooks/useResponsive';
import { devDebugger } from '@utils/devDebugger';

interface GetStartedScreenProps {
    onComplete: (userType: 'client' | 'contractor') => void;
    onCompleteLogin: (userType: 'client' | 'contractor') => void;
}

const IMAGE_ASPECT_RATIO = 369 / 800;

const GetStartedScreen = ({ onComplete, onCompleteLogin }: GetStartedScreenProps) => {
    const { appWidth, height } = useResponsive();
    const width = Platform.OS === 'web' ? Math.min(appWidth, 450) : appWidth;
    const fullHeight = Platform.OS === 'web'
        ? Math.max(height, 750)
        : Math.max(height, Dimensions.get('screen').height, Dimensions.get('window').height);
    const { persistedRole, updatePersistedRole } = useAuth();
    const clientIcon = require('@assets/images/auth/clientIcon.png');
    const contractorIcon = require('@assets/images/auth/contractorIcon.png');

    const imgWidth = Math.max(width, fullHeight * IMAGE_ASPECT_RATIO);
    const imgHeight = Math.max(fullHeight, width / IMAGE_ASPECT_RATIO);

    const [activeUserType, setActiveUserType] = useState<'client' | 'contractor'>(persistedRole || 'client');

    const scrollViewRef = useRef<ScrollView>(null);
    const slideAnim = useRef(new Animated.Value(activeUserType === 'client' ? 0 : 1)).current;

    useEffect(() => {
        // Synchronize ScrollView and Animation state with activeUserType and width
        const toValue = activeUserType === 'client' ? 0 : 1;

        Animated.spring(slideAnim, {
            toValue,
            useNativeDriver: Platform.OS !== 'web',
            bounciness: 0,
        }).start();

        scrollViewRef.current?.scrollTo({
            x: activeUserType === 'client' ? 0 : width,
            animated: false,
        });
    }, [activeUserType, width]);

    const titleTranslateX = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -width],
    });

    const handleCreateAccount = () => {
        devDebugger.log('activeUserType', activeUserType);
        onComplete(activeUserType);
    };

    const handleLoginAccount = () => {
        onCompleteLogin(activeUserType);
    };

    const onToggleSelect = (value: string) => {
        const selectedType = value === strings.auth.getStarted.clientOption ? 'client' : 'contractor';
        setActiveUserType(selectedType);
        updatePersistedRole(selectedType);
    };

    return (
        <View style={styles.container}>
            <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

            {/* Background Image Swiper */}
            <ScrollView
                ref={scrollViewRef}
                horizontal
                pagingEnabled
                scrollEnabled={false}
                showsHorizontalScrollIndicator={false}
                style={styles.backgroundScrollView}
                contentContainerStyle={{ flexGrow: 1, minHeight: fullHeight }}
            >
                <View style={[styles.page, { width, height: fullHeight }]}>
                    <Image
                        source={clientIcon}
                        style={Platform.OS === 'web' ? styles.bgImage : [styles.bgImage, { width: imgWidth, height: imgHeight }]}
                        resizeMode="cover"
                    />
                </View>
                <View style={[styles.page, { width, height: fullHeight }]}>
                    <Image
                        source={contractorIcon}
                        style={Platform.OS === 'web' ? styles.bgImage : [styles.bgImage, { width: imgWidth, height: imgHeight }]}
                        resizeMode="cover"
                    />
                </View>
            </ScrollView>

            <View style={styles.overlay}>
                <View style={styles.contentContainer}>

                    {/* Animated Titles */}
                    <View style={[styles.titleCarouselContainer, { width }]}>
                        <Animated.View style={[styles.titleRow, { width: width * 2, transform: [{ translateX: titleTranslateX }] }]}>
                            <View style={[styles.titleWrapper, { width }]}>
                                <AppText style={styles.headline}>
                                    {strings.auth.getStarted.clientHeadline}
                                </AppText>
                            </View>
                            <View style={[styles.titleWrapper, { width }]}>
                                <AppText style={styles.headline}>
                                    {strings.auth.getStarted.contractorHeadline}
                                </AppText>
                            </View>
                        </Animated.View>
                    </View>

                    <ToggleSwitch
                        options={[strings.auth.getStarted.clientOption, strings.auth.getStarted.contractorOption]}
                        initialOption={activeUserType === 'client' ? strings.auth.getStarted.clientOption : strings.auth.getStarted.contractorOption}
                        onSelect={onToggleSelect}
                    />

                    <View style={styles.button}>
                        <CustomButton
                            title={strings.auth.getStarted.createAccount}
                            onPress={handleCreateAccount}
                            gradientColors={[colors.green, colors.green]}

                        />
                    </View>

                    <View style={styles.footer}>
                        <AppText style={styles.footerText}>{strings.common.alreadyHaveAccount}</AppText>
                        <TouchableOpacity onPress={handleLoginAccount}>
                            <AppText style={styles.loginText}>{strings.common.logIn}</AppText>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );
};

export default GetStartedScreen;