import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme as RNUseColorScheme } from 'react-native';

const ThemeContext = createContext();

const LIGHT_PALETTE = {
  background: '#F8F9FA',
  card: '#FFFFFF',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  primary: '#4F46E5', // Indigo
  primaryLight: '#EEF2F6',
  income: '#10B981', // Emerald
  expense: '#EF4444', // Rose
  accent: '#F59E0B', // Amber
  border: '#E2E8F0',
  shadow: '#0F172A',
  inputBackground: '#F1F5F9',
  tabBar: '#FFFFFF',
};

const DARK_PALETTE = {
  background: '#0F172A', // Slate 900
  card: '#1E293B', // Slate 800
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  primary: '#818CF8', // Indigo 400
  primaryLight: '#312E81',
  income: '#34D399', // Emerald 400
  expense: '#F87171', // Rose 400
  accent: '#FBBF24', // Amber 400
  border: '#334155',
  shadow: '#000000',
  inputBackground: '#0F172A',
  tabBar: '#1E293B',
};

export const ThemeProvider = ({ children }) => {
  const systemScheme = RNUseColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(systemScheme === 'dark');

  useEffect(() => {
    // Load theme from storage on start
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@app_theme');
        if (savedTheme !== null) {
          setIsDarkMode(savedTheme === 'dark');
        } else {
          setIsDarkMode(systemScheme === 'dark');
        }
      } catch (error) {
        console.error('Failed to load theme preference', error);
      }
    };
    loadTheme();
  }, [systemScheme]);

  const toggleTheme = async () => {
    try {
      const nextTheme = !isDarkMode;
      setIsDarkMode(nextTheme);
      await AsyncStorage.setItem('@app_theme', nextTheme ? 'dark' : 'light');
    } catch (error) {
      console.error('Failed to save theme preference', error);
    }
  };

  const colors = isDarkMode ? DARK_PALETTE : LIGHT_PALETTE;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
