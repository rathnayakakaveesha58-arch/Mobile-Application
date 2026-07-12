import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Switch, 
  ScrollView, 
  SafeAreaView, 
  StatusBar 
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const SettingsScreen = () => {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  // Notification settings states
  const [dailyReminder, setDailyReminder] = useState(true);
  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [milestones, setMilestones] = useState(true);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Appearance Settings */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Appearance</Text>
        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.settingsRow}>
            <View style={styles.settingsRowLeft}>
              <View style={[styles.iconBg, { backgroundColor: colors.primary + '15' }]}>
                <Feather name={isDarkMode ? 'moon' : 'sun'} size={18} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.settingsLabel, { color: colors.textPrimary }]}>Dark Mode</Text>
                <Text style={[styles.settingsDesc, { color: colors.textSecondary }]}>Adjust screen colors to reduce eye strain</Text>
              </View>
            </View>
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleTheme} 
              trackColor={{ false: colors.border, true: colors.primary + '50' }}
              thumbColor={isDarkMode ? colors.primary : '#F4F3F4'}
            />
          </View>
        </View>

        {/* Notifications Settings */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Simulated Alerts & Notifications</Text>
        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          
          {/* Daily Care Reminder */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsRowLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#10B98115' }]}>
                <Feather name="bell" size={18} color="#10B981" />
              </View>
              <View style={{ width: '70%' }}>
                <Text style={[styles.settingsLabel, { color: colors.textPrimary }]}>Daily Care Reminder</Text>
                <Text style={[styles.settingsDesc, { color: colors.textSecondary }]} numberOfLines={2}>Get a daily alert to water and feed your garden</Text>
              </View>
            </View>
            <Switch 
              value={dailyReminder} 
              onValueChange={setDailyReminder} 
              trackColor={{ false: colors.border, true: '#10B98150' }}
              thumbColor={dailyReminder ? '#10B981' : '#F4F3F4'}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Weather integration */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsRowLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#F59E0B15' }]}>
                <Feather name="cloud-rain" size={18} color="#F59E0B" />
              </View>
              <View style={{ width: '70%' }}>
                <Text style={[styles.settingsLabel, { color: colors.textPrimary }]}>Weather Integration</Text>
                <Text style={[styles.settingsDesc, { color: colors.textSecondary }]} numberOfLines={2}>Automatically postpone outdoor watering on rainy days</Text>
              </View>
            </View>
            <Switch 
              value={weatherAlerts} 
              onValueChange={setWeatherAlerts} 
              trackColor={{ false: colors.border, true: '#F59E0B50' }}
              thumbColor={weatherAlerts ? '#F59E0B' : '#F4F3F4'}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Milestones */}
          <View style={styles.settingsRow}>
            <View style={styles.settingsRowLeft}>
              <View style={[styles.iconBg, { backgroundColor: '#8B5CF615' }]}>
                <Feather name="award" size={18} color="#8B5CF6" />
              </View>
              <View style={{ width: '70%' }}>
                <Text style={[styles.settingsLabel, { color: colors.textPrimary }]}>Milestone Celebrations</Text>
                <Text style={[styles.settingsDesc, { color: colors.textSecondary }]} numberOfLines={2}>Receive congratulation alerts when you reach streak milestones</Text>
              </View>
            </View>
            <Switch 
              value={milestones} 
              onValueChange={setMilestones} 
              trackColor={{ false: colors.border, true: '#8B5CF650' }}
              thumbColor={milestones ? '#8B5CF6' : '#F4F3F4'}
            />
          </View>

        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.75,
    marginBottom: 12,
    marginLeft: 4,
    marginTop: 10,
  },
  settingsCard: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  settingsRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingsLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  settingsDesc: {
    fontSize: 11,
  },
  divider: {
    height: 1,
    width: '100%',
  },
});

export default SettingsScreen;
