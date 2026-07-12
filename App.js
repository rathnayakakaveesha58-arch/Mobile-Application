import React from 'react';
import { ThemeProvider } from './src/context/ThemeContext';
import { AuthProvider } from './src/context/AuthContext';
import { PlantProvider } from './src/context/PlantContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PlantProvider>
          <AppNavigator />
        </PlantProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
