import { useColorScheme } from 'react-native';

const light = { background: '#ffffff', field: '#eef1f0', text: '#16211e', secondary: '#5d6b67', line: '#dfe5e3', accent: '#1f6f5c' };
const dark: typeof light = { background: '#101614', field: '#1e2724', text: '#edf3f1', secondary: '#9fb0ab', line: '#26312e', accent: '#6fd0b6' };

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
