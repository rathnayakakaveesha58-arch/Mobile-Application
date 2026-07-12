import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme as RNUseColorScheme } from 'react-native';

const ThemeContext = createContext();

const LIGHT_PALETTE = {
  background: '#F4F7F5', // Soft, very light mint/grey
  card: '#FFFFFF',
  textPrimary: '#111E15', // Deep dark green-black
  textSecondary: '#526356', // Muted slate-green
  primary: '#16A34A', // Vibrant botanical Green
  primaryLight: '#E8F5E9', // Soft light green
  income: '#10B981', // Emerald for active/healthy states
  expense: '#EF4444', // Coral red for alerts/delete
  accent: '#F59E0B', // Amber for sunlight/moderate warnings
  border: '#E1EBE3', // Muted border
  shadow: '#0C1E11',
  inputBackground: '#EDF2EE', // Soft green-grey input bg
  tabBar: '#FFFFFF',
};

const DARK_PALETTE = {
  background: '#0B0F0C', // Deep black-green
  card: '#141A16', // Dark green card bg
  textPrimary: '#F1F7F3', // Light off-white green
  textSecondary: '#8B9E90', // Soft grey-green
  primary: '#4CAF50', // Brighter green for readability in dark mode
  primaryLight: '#18301B', // Dark forest green
  income: '#34D399', // Emerald
  expense: '#F87171', // Rose
  accent: '#FBBF24', // Amber
  border: '#222B24', // Border color
  shadow: '#000000',
  inputBackground: '#0B0F0C',
  tabBar: '#141A16',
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
