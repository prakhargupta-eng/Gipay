import React, { useState } from 'react';
import {
    View,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Image,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContractorAuthStackParamList } from '../../../../navigation/contractor/ContractorAuthStack';
import InputField from '@components/InputField';
import LoginButton from '@components/LoginButton';
import CustomBackground from '@components/CustomBackground';
import { verticalScale, horizontalScale, fontSize } from '@styles/mixins';
import colors from '@styles/colors';
import { formatEmail, validateEmail, validatePassword } from '@utils/validation';
import { useAuth } from '@context/AuthContext';
import strings from '@constants/strings';
import AuthService from '@config/authService';
import { Toast } from '@utils/ToastManager';
import messaging from '@react-native-firebase/messaging';
import DeviceInfo from 'react-native-device-info';
import Fonts from '@assets/Fonts';
import { dismissKeyboardAndThen } from '@utils/keyboard';
import AppText from '@components/AppText';
import { setNotificationEnabled } from '@store/storage';
import { devDebugger } from '@utils/devDebugger';

type ContractorLoginScreenNavigationProp = NativeStackNavigationProp<ContractorAuthStackParamList, 'ContractorLogin'>;

interface ContractorLoginScreenProps {
    navigation: ContractorLoginScreenNavigationProp;
}

const ContractorLoginScreen: React.FC<ContractorLoginScreenProps> = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { signIn, completeProfile, preferredAuthScreen, setUserFlow, updateLastStep } = useAuth();
    const backIcon = require('@assets/images/common/backIcon.png');
    const applogo = require('@assets/images/app/gigPay.png');

    React.useEffect(() => {
        if (preferredAuthScreen === 'signup') {
            navigation.navigate('ContractorSignup');
            // Reset to prevent loop if user comes back to login
            setUserFlow('contractor', 'login');
        }
    }, [preferredAuthScreen]);

    const handleLogin = async () => {

        Keyboard.dismiss();
        const eError = validateEmail(email);
        const pError = validatePassword(password);

        if (eError || pError) {
            setEmailError(eError);
            setPasswordError(pError);
            return;
        }

        setEmailError('');
        setPasswordError('');
        setIsLoading(true);
        dismissKeyboardAndThen(async () => {
            try {
                let deviceToken = undefined;
                try {
                    if (Platform.OS !== 'web') {
                    deviceToken = await messaging().getToken();
                }
                } catch (e) {
                    devDebugger.log('Failed to fetch device token', e);
                }

                const deviceId = await DeviceInfo.getUniqueId();
                const deviceType = Platform.OS;

                const payload: any = {
                    type: 'contractor',
                    email: email,
                    password: password,
                    deviceId,
                    deviceType,
                };

                if (deviceToken) {
                    payload.deviceToken = deviceToken;
                }

                const response = await AuthService.login(payload);

                if (response.success && response.data) {
                    const data = response.data;
                    const accessToken = data.token || '';
                    const refreshToken = data.refreshToken
                    const userId = data?._id || data?.userId?.toString() || '';

                    devDebugger.log('🚪 [Login] Contractor Login Successful!');
                    devDebugger.log('🎫 [Login] Access Token received');
                    devDebugger.log('🔁 [Login] Refresh Token received:', refreshToken);

                    if (data.notificationEnabled !== undefined) {
                        setNotificationEnabled(data.notificationEnabled);
                    }

                    // Handle Onboarding Redirection
                    if (data.onboardingStatus) {
                        const status = data.onboardingStatus;
                        if (status.identity === false) {
                            updateLastStep('CompleteProfileStep1');
                        // } else if (status.isKyc === false) {
                        //     updateLastStep('CompleteProfileStep2');
                         } 
                        else if (status.profile === false) {
                            updateLastStep('CompleteProfileStep3');
                        } else if (status.documents === false) {
                            updateLastStep('CompleteProfileStep4');
                        } else {
                            completeProfile();
                        }
                    } else if (data.onboardingStep === 'PROFILE_COMPLETED' || data.isProfileComplete) {
                        completeProfile();
                    }

                    signIn(accessToken, refreshToken, userId);
                } else {
                    Toast.show({
                        type: 'error',
                        text1: response.statusCode === 429 ? (strings.common.tooManyAttemptsTitle || 'Too Many Attempts') : strings.common.error,
                        text2: response.message || strings.auth.contractor.login.invalidCredentials || 'Invalid credentials',
                    });
                }
            } catch (error: any) {
                Toast.show({
                    type: 'error',
                    text1: strings.common.error,
                    text2: error.message || strings.auth.contractor.login.somethingWentWrong || strings.common.somethingWentWrong,
                });
            } finally {
                setIsLoading(false);
            }
        })
    };

    return (
        <CustomBackground>
            <TouchableWithoutFeedback onPress={Platform.OS === 'web' ? undefined : Keyboard.dismiss} disabled={Platform.OS === 'web'}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1, width: '100%' }}
                >
                    <ScrollView
                        contentContainerStyle={styles.scrollContainer}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        <View style={styles.container}>
                            <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

                            <View style={styles.header}>
                                <TouchableOpacity
                                    style={styles.backButton}
                                    onPress={() => setUserFlow(null)}
                                >
                                    <Image source={backIcon} style={styles.backIcon} />
                                </TouchableOpacity>

                                <Image source={applogo} style={styles.logo} />
                            </View>

                            <AppText style={styles.title}>{strings.common.welcome}</AppText>
                            <AppText style={styles.subtitle}>
                                {strings.auth.contractor.login.subtitle}
                            </AppText>

                            <View style={styles.formCard}>
                                <InputField
                                    label={strings.common.emailId}
                                    placeholder={strings.common.emailId}
                                    value={email}
                                    editable={!isLoading}
                                    onChangeText={(text) => {
                                        setEmail(formatEmail(text));
                                        if (emailError) setEmailError('');
                                    }}
                                    wrapperStyle={styles.input}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    error={emailError}
                                    errorTextStyle={styles.errorText}
                                    maxLength={60}
                                />

                                <InputField
                                    label={strings.common.password}
                                    placeholder={strings.common.password}
                                    secureTextEntry
                                    value={password}
                                    editable={!isLoading}
                                    onChangeText={(text) => {
                                        setPassword(text);
                                        if (passwordError) setPasswordError('');
                                    }}
                                    wrapperStyle={styles.input}
                                    showPasswordEye={true}
                                    maxLength={20}
                                    error={passwordError}
                                    errorTextStyle={styles.errorText}
                                />
                            </View>

                            <TouchableOpacity
                                style={{ alignSelf: 'flex-end', marginTop: verticalScale(10), marginBottom: verticalScale(20), height: 30, justifyContent: 'center' }}
                                onPress={() => {
                                    setEmail('');
                                    setPassword('');
                                    setEmailError('');
                                    setPasswordError('');
                                    navigation.navigate('ForgotPassword');
                                }}
                            >
                                <AppText style={[styles.forgot, { marginTop: 0, marginBottom: 0, alignSelf: 'auto' }]}>{strings.common.forgotPassword}</AppText>
                            </TouchableOpacity>

                            <LoginButton
                                text={strings.common.login}
                                onPress={handleLogin}
                                loading={isLoading}
                                disabled={isLoading}
                            />

                            <View style={styles.signupRow}>
                                <AppText style={styles.signupText}>{strings.common.noAccount}</AppText>
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('ContractorSignup')}
                                    hitSlop={{ top: 15, bottom: 15, left: 10, right: 10 }}
                                    style={styles.signupLinktouch}
                                >
                                    <AppText style={styles.signupLink}>{strings.common.signUp}</AppText>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </CustomBackground>
    );
};

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        width: '100%',
    },
    container: {
        flex: 1,
        paddingHorizontal: horizontalScale(20),
        marginTop: verticalScale(70),
        paddingBottom: verticalScale(40),
        ...Platform.select({
            web: {
                backgroundColor: '#ffffff',
                maxWidth: 450,
                width: '100%',
                alignSelf: 'center',
                borderRadius: 24,
                paddingVertical: 40,
                marginTop: '10%',
                marginBottom: '10%',
                height: 'auto',
                flex: undefined,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            }
        })
    },
    logo: {
        width: verticalScale(196),
        height: horizontalScale(40),
        resizeMode: 'contain',
    },
    title: {
        fontSize: verticalScale(28),
        fontFamily: Fonts.bold,
        marginTop: verticalScale(40),
        color: colors.black,
        textAlign: 'left',
    },
    subtitle: {
        fontSize: fontSize(14),
        fontFamily: Fonts.regular,
        color: colors.gray,
        marginTop: verticalScale(8),
        textAlign: 'left',
    },
    formCard: {
        marginTop: verticalScale(20),
    },
    input: {
        marginTop: verticalScale(18),
    },
    forgot: {
        alignSelf: 'flex-end',
        color: colors.primary,
        fontFamily: Fonts.medium,
        marginTop: verticalScale(12),
        marginBottom: verticalScale(35),
        fontSize: fontSize(13),
    },
    signupRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: verticalScale(25),
    },
    signupText: {
        color: colors.gray,
        fontSize: fontSize(14),
        fontFamily: Fonts.regular,
    },
    signupLink: {
        color: colors.primary,
        fontSize: fontSize(14),
        fontFamily: Fonts.regular,
    },
    errorText: {
        color: colors.red,
        fontSize: verticalScale(12),
        marginTop: verticalScale(6),
        marginLeft: horizontalScale(4),
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        left: 0,
    },
    backIcon: {
        width: 30,
        height: 30,
        resizeMode: 'contain',
    },
    signupLinktouch: {
        height: 44,
        justifyContent: 'center',
        paddingHorizontal: 5,
    },
});


export default ContractorLoginScreen;
