import type { ThemeId } from './themeIds';

export interface ThemeColors {
    background: string;
    surface: string;
    surfaceMuted: string;
    primary: string;
    onPrimary: string;
    text: string;
    textSecondary: string;
    border: string;
    accent: string;
    support: string;
    success: string;
    onSuccess: string;
    warning: string;
    danger: string;
    focus: string;
    overlay: string;
}

export interface Theme {
    id: ThemeId;
    name: string;
    isDark: boolean;
    colors: ThemeColors;
}

export const themes: Record<ThemeId, Theme> = {
    sunshine: {
        id: 'sunshine',
        name: 'Sunshine Market',
        isDark: false,
        colors: {
            background: '#FFF8E7',
            surface: '#FFFFFF',
            surfaceMuted: '#F6EDD0',
            primary: '#FFD54F',
            onPrimary: '#252820',
            text: '#252820',
            textSecondary: '#5A5E50',
            border: '#CFC6A8',
            accent: '#F28C79',
            support: '#A8C99B',
            success: '#2E7D4F',
            onSuccess: '#FFFFFF',
            warning: '#9A5B00',
            danger: '#B3261E',
            focus: '#252820',
            overlay: 'rgba(37, 40, 32, 0.45)',
        },
    },
    fresh: {
        id: 'fresh',
        name: 'Fresh Pick',
        isDark: false,
        colors: {
            background: '#F7F9EF',
            surface: 'FFFFFF',
            surfaceMuted: '#EAF0D8',
            primary: '#C5EB63',
            onPrimary: '#202C22',
            text: '#202C22',
            textSecondary: '#566052',
            border: '#C3CCAF',
            accent: '#BDB1EB',
            support: '#A8C99B',
            success: '#2E7D4F',
            onSuccess: '#FFFFFF',
            warning: '#9A5B00',
            danger: '#B3261E',
            focus: '#30241F',
            overlay: 'rgba(48, 36, 31, 0.45)',
        },
    },
        tangerine: {
        id: 'tangerine',
        name: 'Tangerine Pop',
        isDark: false,
        colors: {
            background: '#FFF4E9',
            surface: 'FFFFFF',
            surfaceMuted: '#FBE6D2',
            primary: '#FF884D',
            onPrimary: '#30241F',
            text: '#30241F',
            textSecondary: '#68554C',
            border: '#DDC3AE',
            accent: '#BDB1EB',
            support: '#A8C99B',
            success: '#2E7D4F',
            onSuccess: '#FFFFFF',
            warning: '#9A5B00',
            danger: '#B3261E',
            focus: '#30241F',
            overlay: 'rgba(48, 36, 31, 0.45)',
        },
    },
        blueberry: {
        id: 'blueberry',
        name: 'Blueberry Club',
        isDark: false,
        colors: {
            background: '#F7F5FF',
            surface: 'FFFFFF',
            surfaceMuted: '#ECE8FB',
            primary: '#A9A9F5',
            onPrimary: '#26243C',
            text: '#26243C',
            textSecondary: '#585577',
            border: '#CBC7E6',
            accent: '#F4D967',
            support: '#A8C99B',
            success: '#2E7D4F',
            onSuccess: '#FFFFFF',
            warning: '#9A5B00',
            danger: '#B3261E',
            focus: '#30241F',
            overlay: 'rgba(38, 36, 60, 0.45)',
        },
    },
        night: {
        id: 'night',
        name: 'Night Market',
        isDark: true,
        colors: {
            background: '#1C201C',
            surface: '#2B302B',
            surfaceMuted: '#343A34',
            primary: '#FFD54F',
            onPrimary: '#252820',
            text: '#F8F3E6',
            textSecondary: '#C2C0B2',
            border: '#4A514A',
            accent: '#A8C99B',
            support: '#7FA88B',
            success: '#7FD19A',
            onSuccess: '#10261A',
            warning: '#F2B45C',
            danger: '#FF8A80',
            focus: '#FFD54F',
            overlay: 'rgba(0, 0, 0, 0.6)',
        },
    },
}
