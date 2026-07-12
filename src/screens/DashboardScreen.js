import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  ActivityIndicator
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';

// Import Components
import PlantSummaryCard from '../components/PlantSummaryCard';

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const { 
    plants, 
    diaries,
    weather,
    streak,
    notifications,
    loading,
    waterPlant,
    fertilizePlant,
    changeWeatherMode,
    clearNotifications,
    getAchievements
  } = usePlants();

  const achievements = getAchievements();

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Find plants that need care (status === 'needs-water' OR need fertilizing soon)
  // Or simply display plants that need water
  const plantsNeedingCare = plants.filter(p => p.status === 'needs-water');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      {loading && plants.length === 0 ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header Row */}
          <View style={styles.userRow}>
            <View>
              <Text style={[styles.greetingText, { color: colors.textPrimary }]}>
                {getGreeting()}, {user?.displayName || 'Gardener'}!
              </Text>
              <Text style={[styles.subGreeting, { color: colors.textSecondary }]}>
                Let's care for your plants today!
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.profileShortcut, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => navigation.navigate('Profile')}
            >
              <Feather name="user" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Plant Care Summary Cards */}
          <PlantSummaryCard 
            totalPlants={plants.length} 
            careStreak={streak} 
            actionRequiredCount={plantsNeedingCare.length} 
          />

          {/* Weather Simulation Card */}
          <View style={[styles.weatherCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.weatherHeader}>
              <View>
                <Text style={[styles.weatherTitle, { color: colors.textPrimary }]}>Simulated Weather</Text>
                <Text style={[styles.weatherSub, { color: colors.textSecondary }]}>
                  Impacts outdoor plant care
                </Text>
              </View>
              <View style={[styles.weatherIconBg, { backgroundColor: colors.primaryLight }]}>
                {weather === 'sunny' && <Feather name="sun" size={22} color="#D97706" />}
                {weather === 'rainy' && <Feather name="cloud-rain" size={22} color="#2563EB" />}
                {weather === 'cloudy' && <Feather name="cloud" size={22} color="#475569" />}
              </View>
            </View>

            {/* Weather Buttons */}
            <View style={[styles.weatherTabs, { backgroundColor: colors.inputBackground }]}>
              {['sunny', 'rainy', 'cloudy'].map((mode) => {
                const isSelected = weather === mode;
                const modeLabels = { sunny: 'Sunny ☀️', rainy: 'Rainy 🌧️', cloudy: 'Cloudy ☁️' };
                return (
                  <TouchableOpacity
                    key={mode}
                    style={[
                      styles.weatherTab,
                      isSelected && [styles.activeWeatherTab, { backgroundColor: colors.card }]
                    ]}
                    onPress={() => changeWeatherMode(mode)}
                  >
                    <Text 
                      style={[
                        styles.weatherTabText, 
                        { 
                          color: isSelected ? colors.textPrimary : colors.textSecondary,
                          fontWeight: isSelected ? '800' : '500'
                        }
                      ]}
                    >
                      {modeLabels[mode]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {weather === 'rainy' && (
              <Text style={[styles.weatherAlertText, { color: colors.primary }]}>
                🌧️ Rainfall automatically postpones outdoor watering tasks!
              </Text>
            )}
          </View>

          {/* Care Checklist Section */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Today's Care Tasks</Text>
            <Text style={[styles.taskCountText, { color: colors.textSecondary }]}>
              {plantsNeedingCare.length} remaining
            </Text>
          </View>

          {plantsNeedingCare.length === 0 ? (
            <View style={[styles.emptyTasksCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.successIconBg, { backgroundColor: colors.primary + '15' }]}>
                <Feather name="check-circle" size={24} color={colors.primary} />
              </View>
              <Text style={[styles.emptyTasksTitle, { color: colors.textPrimary }]}>All Caught Up!</Text>
              <Text style={[styles.emptyTasksSub, { color: colors.textSecondary }]}>
                Your plants are well hydrated and healthy. Nice job!
              </Text>
            </View>
          ) : (
            <View style={styles.taskList}>
              {plantsNeedingCare.map((plant) => (
                <View 
                  key={plant.id} 
                  style={[styles.taskItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={styles.taskLeft}>
                    <View style={[styles.plantEmojiBg, { backgroundColor: colors.inputBackground }]}>
                      <Text style={styles.plantEmojiText}>
                        {plant.photo === 'monstera' ? '🌿' : plant.photo === 'aloe' ? '🪴' : plant.photo === 'rose' ? '🌹' : '🌱'}
                      </Text>
                    </View>
                    <View style={styles.taskTextContainer}>
                      <Text style={[styles.taskPlantName, { color: colors.textPrimary }]}>{plant.name}</Text>
                      <Text style={[styles.taskPlantSub, { color: colors.textSecondary }]}>
                        {plant.type} • {plant.category}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity 
                    style={[styles.waterTaskBtn, { backgroundColor: colors.primary }]}
                    onPress={() => waterPlant(plant.id)}
                  >
                    <Feather name="droplet" size={13} color="#FFF" style={{ marginRight: 4 }} />
                    <Text style={styles.waterTaskBtnText}>Water</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Streak Achievements */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Garden Badges</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>View All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.achievementsGrid}>
            {achievements.map((badge) => (
              <View 
                key={badge.id} 
                style={[
                  styles.badgeBox, 
                  { 
                    backgroundColor: colors.card, 
                    borderColor: badge.unlocked ? badge.color : colors.border,
                    opacity: badge.unlocked ? 1 : 0.4
                  }
                ]}
              >
                <View style={[
                  styles.badgeIconBg, 
                  { backgroundColor: badge.unlocked ? badge.color + '15' : colors.inputBackground }
                ]}>
                  <Feather 
                    name={badge.icon} 
                    size={18} 
                    color={badge.unlocked ? badge.color : colors.textSecondary} 
                  />
                </View>
                <Text 
                  style={[
                    styles.badgeTitle, 
                    { color: colors.textPrimary, fontWeight: badge.unlocked ? '800' : '600' }
                  ]}
                  numberOfLines={1}
                >
                  {badge.title}
                </Text>
              </View>
            ))}
          </View>

          {/* Recent Activity Logs */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Care Log Activity</Text>
            {notifications.length > 0 && (
              <TouchableOpacity onPress={clearNotifications}>
                <Text style={[styles.seeAllText, { color: colors.expense }]}>Clear Logs</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {notifications.length === 0 ? (
            <View style={[styles.emptyActivityCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="bell-off" size={24} color={colors.textSecondary} style={{ marginBottom: 6 }} />
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>No recent activity logged.</Text>
            </View>
          ) : (
            <View style={styles.notificationsList}>
              {notifications.slice(0, 4).map((notif) => (
                <View key={notif.id} style={[styles.notifItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.notifLeft}>
                    <Feather name="activity" size={16} color={colors.primary} style={styles.notifIcon} />
                    <View style={styles.notifTextContainer}>
                      <Text style={[styles.notifTitle, { color: colors.textPrimary }]}>{notif.title}</Text>
                      <Text style={[styles.notifMsg, { color: colors.textSecondary }]}>{notif.message}</Text>
                    </View>
                  </View>
                  <Text style={[styles.notifTime, { color: colors.textSecondary }]}>
                    {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              ))}
            </View>
          )}

        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 10,
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: '950',
  },
  subGreeting: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  profileShortcut: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  weatherCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  weatherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  weatherTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  weatherSub: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
  },
  weatherIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  weatherTabs: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
  },
  weatherTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeWeatherTab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  weatherTabText: {
    fontSize: 11,
  },
  weatherAlertText: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  taskCountText: {
    fontSize: 11,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '750',
  },
  emptyTasksCard: {
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  successIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyTasksTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  emptyTasksSub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  taskList: {
    width: '100%',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  taskLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  plantEmojiBg: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  plantEmojiText: {
    fontSize: 18,
  },
  taskTextContainer: {
    flex: 1,
  },
  taskPlantName: {
    fontSize: 13,
    fontWeight: '850',
  },
  taskPlantSub: {
    fontSize: 11,
    marginTop: 2,
  },
  waterTaskBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  waterTaskBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },
  achievementsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  badgeBox: {
    width: '23%',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  badgeTitle: {
    fontSize: 9,
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  emptyActivityCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  notificationsList: {
    width: '100%',
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  notifLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  notifIcon: {
    marginRight: 10,
  },
  notifTextContainer: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  notifMsg: {
    fontSize: 11,
    lineHeight: 14,
  },
  notifTime: {
    fontSize: 9,
    fontWeight: '600',
  },
});

export default DashboardScreen;
