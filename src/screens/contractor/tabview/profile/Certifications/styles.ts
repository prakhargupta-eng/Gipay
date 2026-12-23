import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, fontSize } from '@styles/mixins';
import colors from '@styles/colors';
import fonts from '@assets/Fonts';

export const screenStyles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.white,
    },
    container: {
        flex: 1,
    },
    listContent: {
        paddingTop: verticalScale(20),
        paddingHorizontal: horizontalScale(20),
        paddingBottom: verticalScale(100),
    },
    fab: {
        position: 'absolute',
        bottom: verticalScale(40),
        right: horizontalScale(24),
        borderRadius: horizontalScale(30),
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    fabIcon: {
        width: horizontalScale(60),
        height: horizontalScale(60),
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: verticalScale(20),
    },
    emptyText: {
        fontSize: fontSize(16),
        fontFamily: fonts.medium,
        color: colors.textSecondary,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.white,
        borderTopLeftRadius: horizontalScale(32),
        borderTopRightRadius: horizontalScale(32),
        padding: horizontalScale(24),
        paddingBottom: verticalScale(40),
    },
    modalHandle: {
        width: horizontalScale(40),
        height: verticalScale(4),
        backgroundColor: '#E5E7EB',
        borderRadius: horizontalScale(2),
        alignSelf: 'center',
        marginBottom: verticalScale(16),
    },
    modalTitle: {
        fontSize: fontSize(14),
        fontFamily: fonts.medium,
        color: '#9CA3AF',
        marginBottom: verticalScale(16),
    },
    inputLabel: {
        fontSize: fontSize(14),
        fontFamily: fonts.medium,
        color: '#9CA3AF',
        marginBottom: verticalScale(8),
    },
    twoColumnRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: horizontalScale(12),
        marginBottom: verticalScale(20),
    },
    columnField: {
        flex: 1,
        minWidth: 0,
    },
    halfDropdownWrapper: {
        width: '100%',
    },
    disabledDropdown: {
        backgroundColor: '#F3F4F6',
        borderColor: '#E5E7EB',
    },
    datePickerButton: {
        height: verticalScale(52),
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: verticalScale(12),
        paddingHorizontal: horizontalScale(16),
        backgroundColor: colors.white,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    placeholderDateText: {
        color: colors.textSecondary || '#9CA3AF',
        fontSize: fontSize(15),
        fontFamily: fonts.regular,
        flex: 1,
        marginRight: horizontalScale(8),
    },
    selectedDateText: {
        color: colors.black,
        fontSize: fontSize(15),
        fontFamily: fonts.medium,
        flex: 1,
        marginRight: horizontalScale(8),
    },
    dropdownArrowIcon: {
        width: horizontalScale(14),
        height: horizontalScale(14),
        tintColor: colors.textSecondary,
        flexShrink: 0,
    },
    uploadBox: {
        height: verticalScale(160),
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: horizontalScale(16),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: verticalScale(24),
        backgroundColor: colors.white,
    },
    uploadIconContainer: {
        width: horizontalScale(48),
        height: horizontalScale(48),
        borderRadius: horizontalScale(24),
        backgroundColor: '#F3F7FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: verticalScale(12),
    },
    uploadIcon: {
        width: horizontalScale(24),
        height: horizontalScale(24),
    },
    uploadTitle: {
        fontSize: fontSize(16),
        fontFamily: fonts.semiBold,
        color: colors.black,
        marginBottom: verticalScale(4),
    },
    uploadSubtitle: {
        fontSize: fontSize(14),
        fontFamily: fonts.medium,
        color: '#9CA3AF',
    },
    uploadPlaceholder: {
        fontSize: fontSize(14),
        fontFamily: fonts.regular,
        color: colors.textSecondary,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    modalBtn: {
        width: '48%',
        height: verticalScale(50),
        borderRadius: horizontalScale(12),
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelBtn: {
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.primary,
    },
    saveBtn: {
        backgroundColor: '#1B00A6',
    },
    cancelBtnText: {
        color: '#1B00A6',
        fontFamily: fonts.bold,
        fontSize: fontSize(18),
    },
    saveBtnText: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: fontSize(18),
    },
    dropdownWrapper: {
        marginBottom: verticalScale(20),
    },
    selectedFileContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: horizontalScale(20),
    },
    fileIcon: {
        width: horizontalScale(24),
        height: horizontalScale(24),
        marginRight: horizontalScale(10),
    },
    fileNameText: {
        flex: 1,
        minWidth: 0,
        fontSize: fontSize(14),
        fontFamily: fonts.medium,
        color: colors.black,
    },
    errorText: {
        fontSize: fontSize(12),
        fontFamily: fonts.regular,
        color: colors.red,
        marginTop: verticalScale(4),
    },
    apiErrorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: horizontalScale(10),
        paddingHorizontal: horizontalScale(12),
        paddingVertical: verticalScale(10),
        marginBottom: verticalScale(16),
        marginTop: -verticalScale(8),
    },
    apiErrorIcon: {
        width: horizontalScale(16),
        height: horizontalScale(16),
        tintColor: colors.red,
        marginRight: horizontalScale(8),
        flexShrink: 0,
    },
    apiErrorText: {
        flex: 1,
        fontSize: fontSize(13),
        fontFamily: fonts.medium,
        color: colors.red,
        lineHeight: verticalScale(18),
    },
});

export const itemStyles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.white,
        borderRadius: horizontalScale(16),
        paddingHorizontal: horizontalScale(16),
        paddingVertical: verticalScale(14),
        marginBottom: verticalScale(14),
        borderWidth: 1,
        borderColor: '#EFEFEF',
        // Subtle soft elevation
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 3,
        elevation: 1,
    },
    iconContainer: {
        width: horizontalScale(42),
        height: horizontalScale(42),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: horizontalScale(12),
        flexShrink: 0,
    },
    certIcon: {
        width: horizontalScale(36),
        height: verticalScale(44),
    },
    detailsContainer: {
        flex: 1,
        minWidth: 0,
        justifyContent: 'center',
        marginRight: horizontalScale(10),
    },
    name: {
        fontSize: fontSize(15),
        fontFamily: fonts.semiBold,
        color: colors.black,
        flexShrink: 1,
    },
    expiryDateText: {
        fontSize: fontSize(13),
        fontFamily: fonts.regular,
        color: '#6B7280',
        marginTop: verticalScale(4),
        flexShrink: 1,
    },
    rightActionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 0,
    },
    statusBadge: {
        paddingHorizontal: horizontalScale(12),
        paddingVertical: verticalScale(5),
        borderRadius: horizontalScale(20),
        flexShrink: 0,
    },
    statusText: {
        fontSize: fontSize(13),
        fontFamily: fonts.medium,
        maxWidth: horizontalScale(110)
    },
    badgeValid: {
        backgroundColor: '#E8F8EE',
    },
    badgeTextValid: {
        color: '#16A34A',
    },
    badgeExpiringSoon: {
        backgroundColor: '#FEF6E7',
    },
    badgeTextExpiringSoon: {
        color: '#EAA023',
    },
    badgeExpired: {
        backgroundColor: '#FEE4E2',
    },
    badgeTextExpired: {
        color: '#F04438',
    },
    deleteButton: {
        padding: horizontalScale(6),
        marginLeft: horizontalScale(8),
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteIcon: {
        width: horizontalScale(20),
        height: horizontalScale(20),
    },
    editButton: {
        padding: horizontalScale(6),
        marginLeft: horizontalScale(8),
        justifyContent: 'center',
        alignItems: 'center',
    },
    editIcon: {
        width: horizontalScale(18),
        height: horizontalScale(18),
        tintColor: colors.black,
    },
});
