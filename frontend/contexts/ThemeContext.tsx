import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeMode = 'light' | 'dark';
type FontFamily = 'system' | 'serif' | 'monospace';
type FontSize = 'small' | 'medium' | 'large' | 'xlarge';

interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  text: string;
  textSecondary: string;
  primary: string;
  error: string;
  border: string;
  placeholder: string;
  shadow: string;
}

interface ThemeContextType {
  themeMode: ThemeMode;
  toggleTheme: () => void;
  colors: ThemeColors;
  fontFamily: FontFamily;
  setFontFamily: (font: FontFamily) => void;
  getFontStyle: () => any;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  getFontSizeValue: () => number;
  twoColumnMode: boolean;
  setTwoColumnMode: (enabled: boolean) => void;
}

const lightColors: ThemeColors = {
  background: '#f5f5f5',
  surface: '#ffffff',
  card: '#ffffff',
  text: '#333333',
  textSecondary: '#666666',
  primary: '#2196F3',
  error: '#F44336',
  border: '#e0e0e0',
  placeholder: '#999999',
  shadow: '#000000',
};

const darkColors: ThemeColors = {
  background: '#121212',
  surface: '#1e1e1e',
  card: '#2d2d2d',
  text: '#ffffff',
  textSecondary: '#b0b0b0',
  primary: '#64B5F6',
  error: '#EF5350',
  border: '#3d3d3d',
  placeholder: '#808080',
  shadow: '#000000',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [fontFamily, setFontFamilyState] = useState<FontFamily>('system');
  const [fontSize, setFontSizeState] = useState<FontSize>('medium');
  const [twoColumnMode, setTwoColumnModeState] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      const savedFont = await AsyncStorage.getItem('fontFamily');
      const savedFontSize = await AsyncStorage.getItem('fontSize');
      const savedColumnMode = await AsyncStorage.getItem('twoColumnMode');
      
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setThemeMode(savedTheme);
      }
      
      if (savedFont === 'system' || savedFont === 'serif' || savedFont === 'monospace') {
        setFontFamilyState(savedFont);
      }

      if (savedFontSize === 'small' || savedFontSize === 'medium' || savedFontSize === 'large' || savedFontSize === 'xlarge') {
        setFontSizeState(savedFontSize);
      }

      if (savedColumnMode !== null) {
        setTwoColumnModeState(savedColumnMode === 'true');
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const toggleTheme = async () => {
    const newTheme = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(newTheme);
    try {
      await AsyncStorage.setItem('theme', newTheme);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const setFontFamily = async (font: FontFamily) => {
    setFontFamilyState(font);
    try {
      await AsyncStorage.setItem('fontFamily', font);
    } catch (error) {
      console.error('Error saving font:', error);
    }
  };

  const setFontSize = async (size: FontSize) => {
    setFontSizeState(size);
    try {
      await AsyncStorage.setItem('fontSize', size);
    } catch (error) {
      console.error('Error saving font size:', error);
    }
  };

  const setTwoColumnMode = async (enabled: boolean) => {
    setTwoColumnModeState(enabled);
    try {
      await AsyncStorage.setItem('twoColumnMode', enabled.toString());
    } catch (error) {
      console.error('Error saving column mode:', error);
    }
  };

  const getFontStyle = () => {
    switch (fontFamily) {
      case 'serif':
        return { fontFamily: 'serif' };
      case 'monospace':
        return { fontFamily: 'monospace' };
      default:
        return {};
    }
  };

  const getFontSizeValue = () => {
    switch (fontSize) {
      case 'small':
        return 14;
      case 'medium':
        return 16;
      case 'large':
        return 18;
      case 'xlarge':
        return 22;
      default:
        return 16;
    }
  };

  const colors = themeMode === 'light' ? lightColors : darkColors;

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        toggleTheme,
        colors,
        fontFamily,
        setFontFamily,
        getFontStyle,
        fontSize,
        setFontSize,
        getFontSizeValue,
        twoColumnMode,
        setTwoColumnMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
