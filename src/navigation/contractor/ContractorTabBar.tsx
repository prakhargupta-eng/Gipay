import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Image, Platform } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import RNLinearGradient from 'react-native-linear-gradient';
import Animated, { useAnimatedStyle, withSpring, useSharedValue } from 'react-native-reanimated';
import useResponsive from '@hooks/useResponsive';
import HomeScreen from '@screens/contractor/tabview/home/homeScreen/index';
import MainJobsScreen from '@screens/contractor/tabview/jobs/index';
import ProfileScreen from '@screens/contractor/tabview/profile/ProfileScreen';
import MatchesScreen from '@screens/contractor/tabview/matches';
import WalletScreen from '@screens/contractor/tabview/wallet';
import { useUserStore } from '@store/useUserStore';
import strings from '@constants/strings';
import AppText from '@components/AppText';

const CURVE_WIDTH = 35; // half-width of the notch curve
const NOTCH_DEPTH = 32; // how deep the curve dips

// ─── Tab Icon Images ──────────────────────────────────────────────────
const TAB_ICONS = {
    home: require('@assets/images/contractor/contractorTabIcon/home.png'),
    guards: require('@assets/images/contractor/contractorTabIcon/user.png'),
    jobs: require('@assets/images/contractor/contractorTabIcon/breafcase.png'),
    payments: require('@assets/images/contractor/contractorTabIcon/match.png'),
    account: require('@assets/images/contractor/contractorTabIcon/wallet.png'),
};

type TabIconKey = keyof typeof TAB_ICONS;

// Tab configuration
const TABS: { name: string; iconKey: TabIconKey }[] = [
    { name: strings.tabs.home, iconKey: 'home' },
    { name: strings.tabs.jobs, iconKey: 'jobs' },
    { name: strings.tabs.matches, iconKey: 'payments' },
    { name: strings.tabs.wallet, iconKey: 'account' },
    { name: strings.tabs.profile, iconKey: 'guards' },
];

// Generate smooth notch path for the tab bar
const getTabBarPath = (activeIndex: number, appWidth: number, tabWidth: number, isSmall: boolean): string => {
    const centerX = activeIndex * tabWidth + tabWidth / 2;
    const curveStart = centerX - CURVE_WIDTH;
    const curveEnd = centerX + CURVE_WIDTH;
    const barTop = 5;
    const dip = barTop + NOTCH_DEPTH;
    const barHeight = Platform.OS === 'ios' ? (isSmall ? 70 : 95) : 70;

    return [
        `M0,${barTop}`,
        `L${curveStart - 20},${barTop}`,
        // Smooth curve down
        `C${curveStart},${barTop} ${curveStart + 5},${dip} ${centerX},${dip}`,
        // Smooth curve up
        `C${curveEnd - 5},${dip} ${curveEnd},${barTop} ${curveEnd + 20},${barTop}`,
        `L${appWidth},${barTop}`,
        `L${appWidth},${barHeight}`,
        `L0,${barHeight}`,
        'Z',
    ].join(' ');
};

// ─── Component ──────────────────────────────────────────────────────────
const ContractorTabBar = () => {
    const { appWidth, height: windowHeight, isLargeScreen } = useResponsive();
    const isDesktopSidebar = Platform.OS === 'web' && isLargeScreen;
    const isSmallDevice = windowHeight < 700;
    const tabWidth = appWidth / 5;

    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

    const { contractorTabIndex, setContractorTabIndex, profile } = useUserStore();
    const animationValue = useSharedValue(contractorTabIndex);

    React.useEffect(() => {
        animationValue.value = contractorTabIndex;
    }, [contractorTabIndex]);

    // Animated style for the floating circle
    const animatedCircleStyle = useAnimatedStyle(() => {
        return {
            transform: [
                {
                    translateX: withSpring(
                        animationValue.value * tabWidth + tabWidth / 2 - 28,
                        { damping: 30, stiffness: 90 }
                    ),
                },
            ],
        };
    });

    // Render the active screen content
    const renderScreen = () => {
        switch (contractorTabIndex) {
            case 0:
                return <HomeScreen />;
            case 1:
                return <MainJobsScreen />;
            case 2:
                return <MatchesScreen />;
            case 3:
                return <WalletScreen />;
            case 4:
                return <ProfileScreen />;
            default:
                return <HomeScreen />;
        }
    };

    const renderDesktopSidebar = () => (
        <View style={[styles.sidebarWrapper, isSidebarCollapsed && { width: 80 }]}>
            <View style={styles.sidebarContent}>
                <Pressable 
                  onPress={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
                  style={[styles.sidebarLogoContainer, isSidebarCollapsed && { alignItems: 'center', paddingHorizontal: 0 }]}
                >
                    <AppText style={{ color: 'white', fontSize: 24, marginRight: isSidebarCollapsed ? 0 : 15 }}>☰</AppText>
                    {!isSidebarCollapsed && (
                        <AppText style={{ color: 'white', fontWeight: 'bold', fontSize: 24 }}>GigPay</AppText>
                    )}
                </Pressable>
                {TABS.map((tab, index) => {
                    const isActive = contractorTabIndex === index;
                    return (
                        <Pressable
                            key={index}
                            style={[
                                styles.sidebarTabItem, 
                                isActive && styles.sidebarTabItemActive,
                                isSidebarCollapsed && { paddingHorizontal: 0, justifyContent: 'center' }
                            ]}
                            onPress={() => setContractorTabIndex(index)}
                        >
                            <Image
                                source={TAB_ICONS[tab.iconKey]}
                                style={[
                                    styles.sidebarIcon, 
                                    isActive && styles.sidebarIconActive,
                                    isSidebarCollapsed && { marginRight: 0 }
                                ]}
                                resizeMode="contain"
                            />
                            {!isSidebarCollapsed && (
                                <AppText style={[styles.sidebarText, isActive && styles.sidebarTextActive]}>
                                    {tab.name}
                                </AppText>
                            )}
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );

    const renderBottomBar = () => (
        <View style={[styles.wrapper, { width: appWidth, height: Platform.OS === 'ios' ? (isSmallDevice ? 80 : 110) : 80 }]}>
            {/* Background SVG with smooth notch curve */}
            <View style={styles.svgContainer}>
                <Svg width={appWidth} height={Platform.OS === 'ios' ? (isSmallDevice ? 70 : 90) : 70} viewBox={`0 0 ${appWidth} ${Platform.OS === 'ios' ? (isSmallDevice ? 70 : 90) : 70}`}>
                    <Defs>
                        <LinearGradient id="tabGradient" x1="0" y1="0" x2="1" y2="0">
                            <Stop offset="0" stopColor="#3B1080" />
                            <Stop offset="1" stopColor="#1E0EA5" />
                        </LinearGradient>
                    </Defs>
                    <Path fill="url(#tabGradient)" d={getTabBarPath(contractorTabIndex, appWidth, tabWidth, isSmallDevice)} />
                </Svg>
            </View>

            {/* Floating Active Circle */}
            <Animated.View style={[styles.activeCircle, animatedCircleStyle]}>
                <RNLinearGradient
                    colors={['#3B1080', '#1E0EA5']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.activeCircleGradient}
                >
                    <Image
                        source={TAB_ICONS[TABS[contractorTabIndex].iconKey]}
                        style={styles.activeIcon}
                        resizeMode="contain"
                    />
                </RNLinearGradient>
            </Animated.View>

            {/* Tab Icons and Text */}
            <View style={[styles.container, { height: Platform.OS === 'ios' ? (isSmallDevice ? 56 : 86) : 56 }]}>
                {TABS.map((tab, index) => {
                    const isActive = contractorTabIndex === index;
                    return (
                        <Pressable
                            key={index}
                            style={styles.tabItem}
                            onPress={() => {
                                setContractorTabIndex(index);
                            }}
                        >
                            {!isActive && (
                                <Image
                                    source={TAB_ICONS[tab.iconKey]}
                                    style={styles.inactiveIcon}
                                    resizeMode="contain"
                                />
                            )}
                            {isActive && (
                                <AppText style={styles.activeText}>{tab.name}</AppText>
                            )}
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );

    return (
        <View style={[styles.root, isDesktopSidebar && { flexDirection: 'row' }]}>
            {isDesktopSidebar && renderDesktopSidebar()}
            
            <View style={{ flex: 1 }}>
                {renderScreen()}
            </View>

            {!isDesktopSidebar && renderBottomBar()}
        </View>
    );
};

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    wrapper: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        width: '100%',
        backgroundColor: Platform.OS === 'web' ? '#3B1080' : 'transparent',
    },
    svgContainer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
    },
    inactiveIcon: {
        width: 24,
        height: 24,
        tintColor: '#FFFFFF',
        opacity: 0.85,
    },
    activeIcon: {
        width: 24,
        height: 24,
        tintColor: '#FFFFFF',
    },
    activeCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        position: 'absolute',
        top: -14,
        elevation: 6,
        shadowColor: '#3B1080',
        overflow: 'hidden',
    },
    activeCircleGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeText: {
        color: '#FFFFFF',
        fontWeight: '600',
        fontSize: 12,
        marginTop: 20,
    },
    sidebarWrapper: {
        width: 250,
        height: '100%',
        backgroundColor: '#3B1080',
        borderRightWidth: 1,
        borderRightColor: '#E5E7EB',
    },
    sidebarContent: {
        flex: 1,
        paddingTop: 40,
        paddingHorizontal: 10,
    },
    sidebarLogoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 40,
        paddingHorizontal: 15,
    },
    sidebarTabItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 15,
        marginBottom: 10,
        borderRadius: 12,
    },
    sidebarTabItemActive: {
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    sidebarIcon: {
        width: 24,
        height: 24,
        tintColor: 'rgba(255,255,255,0.7)',
        marginRight: 15,
    },
    sidebarIconActive: {
        tintColor: '#FFFFFF',
    },
    sidebarText: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '500',
    },
    sidebarTextActive: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
});

export default ContractorTabBar;
