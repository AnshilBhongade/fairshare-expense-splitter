import { createContext, useContext } from 'react';

export const palettes = {
  light: {
    bg: '#F6F8F7',
    card: '#FFFFFF',
    text: '#0E1B17',
    sub: '#6B7C76',
    border: '#E6ECE9',
    input: '#F3F6F5',
    primary: '#0F766E',
    primaryText: '#FFFFFF',
    chip: '#E8F1EE',
    owe: '#C2570C',
    get: '#0F766E',
    danger: '#B91C1C',
    overlay: 'rgba(8,20,16,0.45)',
    shadow: 'rgba(15,40,32,0.08)',
  },
  dark: {
    bg: '#0B1411',
    card: '#131F1B',
    text: '#E8F3EF',
    sub: '#8DA59D',
    border: '#1F3029',
    input: '#0E1A16',
    primary: '#2DD4BF',
    primaryText: '#04201B',
    chip: '#1A332C',
    owe: '#FBBF24',
    get: '#2DD4BF',
    danger: '#F87171',
    overlay: 'rgba(0,0,0,0.6)',
    shadow: 'rgba(0,0,0,0.35)',
  },
};

export const AVATAR_COLORS = ['#0F766E', '#7C3AED', '#DB2777', '#EA580C', '#2563EB', '#CA8A04', '#059669', '#DC2626'];

export const ThemeContext = createContext(palettes.light);
export const useTheme = () => useContext(ThemeContext);
