import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

// Import Screens
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import DashboardScreen from '../screens/DashboardScreen';
import PlantsScreen from '../screens/PlantsScreen';
import AddPlantScreen from '../screens/AddPlantScreen';
import PlantDetailsScreen from '../screens/PlantDetailsScreen';
import DiseaseScreen from '../screens/DiseaseScreen';
import AdvisorScreen from '../screens/AdvisorScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';

const RootStack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();
const PlantsStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Plants Stack Navigation
const PlantsStackScreen = () => {
  const { colors } = useTheme();
  return (
    <PlantsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
      }}
    >
      <PlantsStack.Screen 
        name="PlantsList" 
        component={PlantsScreen} 
        options={{ headerShown: false }}
      />
      <PlantsStack.Screen 
        name="PlantDetails" 
        component={PlantDetailsScreen} 
        options={{ title: 'Plant Details' }}
      />
      <PlantsStack.Screen 
        name="AddPlant" 
        component={AddPlantScreen} 
        options={{ title: 'Register Plant' }}
      />
      <PlantsStack.Screen 
        name="DiagnoseDisease" 
        component={DiseaseScreen} 
        options={{ title: 'Disease Diagnosis' }}
      />
    </PlantsStack.Navigator>
  );
};

// Profile Stack Navigation
const ProfileStackScreen = () => {
  const { colors } = useTheme();
  return (
    <ProfileStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
      }}
    >
      <ProfileStack.Screen 
        name="ProfileMain" 
        component={ProfileScreen} 
        options={{ headerShown: false }}
      />
      <ProfileStack.Screen 
        name="Settings" 
        component={SettingsScreen} 
        options={{ title: 'App Settings' }}
      />
    </ProfileStack.Navigator>
  );
};

// Tab Navigation
const TabNavigator = () => {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = 'home';
          } else if (route.name === 'My Plants') {
            iconName = 'droplet';
          } else if (route.name === 'AI Advisor') {
            iconName = 'message-square';
          } else if (route.name === 'Profile') {
            iconName = 'user';
          }

          return <Feather name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 10,
          paddingTop: 8,
        },
        headerStyle: {
          backgroundColor: colors.card,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '800',
          fontSize: 18,
        },
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen} 
        options={{ title: 'Plant Assistant' }}
      />
      <Tab.Screen 
        name="My Plants" 
        component={PlantsStackScreen} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="AI Advisor" 
        component={AdvisorScreen} 
        options={{ title: 'AI Care Advisor' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStackScreen} 
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { user, loading } = useAuth();

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {loading ? (
          <RootStack.Screen name="Splash" component={SplashScreen} />
        ) : user ? (
          <RootStack.Screen name="MainApp" component={TabNavigator} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthStackScreens} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

// Auth stack subnavigator
const AuthStackScreens = () => {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
};

export default AppNavigator;
