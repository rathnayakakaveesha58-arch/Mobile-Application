import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  StatusBar,
  TextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';
import { useMock } from '../config/firebase';

const ProfileScreen = ({ navigation }) => {
  const { user, updateProfileInfo, logout } = useAuth();
  const { colors, isDarkMode } = useTheme();
  const { getAchievements, plants, streak } = usePlants();

  const achievements = getAchievements();
  
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateName = async () => {
    if (!displayName.trim()) {
      Alert.alert("Invalid Input", "Display name cannot be empty.");
      return;
    }

    setIsUpdating(true);
    const result = await updateProfileInfo(displayName.trim());
    setIsUpdating(false);

    if (result.success) {
      setIsEditing(false);
      Alert.alert("Success", "Profile name updated successfully.");
    } else {
      Alert.alert("Error", result.error || "Failed to update profile name.");
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatarBg, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'G'}
            </Text>
          </View>

          {/* Name Editor */}
          {isEditing ? (
            <View style={styles.editNameRow}>
              <TextInput
                style={[styles.nameInput, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.inputBackground }]}
                value={displayName}
                onChangeText={setDisplayName}
                maxLength={20}
                autoFocus
              />
              <TouchableOpacity 
                style={[styles.saveNameBtn, { backgroundColor: colors.income }]}
                onPress={handleUpdateName}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Feather name="check" size={16} color="#FFFFFF" />
                )}
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.cancelNameBtn, { backgroundColor: colors.expense }]}
                onPress={() => {
                  setDisplayName(user?.displayName || '');
                  setIsEditing(false);
                }}
              >
                <Feather name="x" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.nameDisplayRow}>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>
                {user?.displayName || 'Gardener'}
              </Text>
              <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.editIcon}>
                <Feather name="edit-2" size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          )}

          <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
            {user?.email || 'gardener@plantcare.com'}
          </Text>

          {/* Mini garden stats row */}
          <View style={styles.gardenStatsRow}>
            <View style={styles.miniStat}>
              <Text style={[styles.miniStatLabel, { color: colors.textSecondary }]}>Garden Size</Text>
              <Text style={[styles.miniStatVal, { color: colors.primary }]}>{plants.length} Plants</Text>
            </View>
            <View style={styles.miniStatDivider} />
            <View style={styles.miniStat}>
              <Text style={[styles.miniStatLabel, { color: colors.textSecondary }]}>Care Streak</Text>
              <Text style={[styles.miniStatVal, { color: colors.primary }]}>{streak} Days 🔥</Text>
            </View>
          </View>
          
          {/* Status Indicator */}
          <View style={[
            styles.modeIndicator, 
            { backgroundColor: useMock ? colors.accent + '15' : colors.income + '15' }
          ]}>
            <Text style={[
              styles.modeIndicatorText, 
              { color: useMock ? colors.accent : colors.income }
            ]}>
              {useMock ? 'Demo Mode (Offline Cache)' : 'Cloud Connected (Firebase)'}
            </Text>
          </View>
        </View>

        {/* Dynamic Achievements List Grid */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Garden Badges & Achievements</Text>
        <View style={styles.achievementsGrid}>
          {achievements.map((badge) => (
            <View 
              key={badge.id} 
              style={[
                styles.achievementBox, 
                { 
                  backgroundColor: colors.card, 
                  borderColor: badge.unlocked ? badge.color : colors.border,
                  opacity: badge.unlocked ? 1 : 0.4
                }
              ]}
            >
              <View style={[
                styles.badgeIconContainer, 
                { backgroundColor: badge.unlocked ? badge.color + '15' : colors.inputBackground }
              ]}>
                <Feather 
                  name={badge.icon} 
                  size={24} 
                  color={badge.unlocked ? badge.color : colors.textSecondary} 
                />
              </View>
              <Text style={[styles.achievementTitle, { color: colors.textPrimary, fontWeight: badge.unlocked ? '800' : '600' }]}>
                {badge.title}
              </Text>
              <Text style={[styles.achievementDesc, { color: colors.textSecondary }]}>
                {badge.description}
              </Text>
            </View>
          ))}
        </View>

        {/* Action Panel Links */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Settings & Actions</Text>
        <View style={[styles.settingsContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {/* Settings Row */}
          <TouchableOpacity 
            style={styles.settingsRow}
            onPress={() => navigation.navigate('Settings')}
          >
            <View style={styles.settingsRowLeft}>
              <Feather name="settings" size={20} color={colors.textPrimary} style={styles.settingsIcon} />
              <Text style={[styles.settingsLabel, { color: colors.textPrimary }]}>App Settings</Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity 
          style={[styles.logoutButton, { borderColor: colors.expense }]}
          onPress={logout}
          activeOpacity={0.7}
        >
          <Feather name="log-out" size={20} color={colors.expense} />
          <Text style={[styles.logoutButtonText, { color: colors.expense }]}>Sign Out</Text>
        </TouchableOpacity>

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
  profileCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  avatarBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  nameDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
  },
  editIcon: {
    padding: 6,
    marginLeft: 4,
  },
  editNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    width: '100%',
    justifyContent: 'center',
  },
  nameInput: {
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    fontSize: 14,
    fontWeight: '600',
    width: '60%',
  },
  saveNameBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  cancelNameBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  userEmail: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 14,
  },
  gardenStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 12,
    marginBottom: 16,
  },
  miniStat: {
    alignItems: 'center',
  },
  miniStatLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  miniStatVal: {
    fontSize: 13,
    fontWeight: '800',
  },
  miniStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  modeIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  modeIndicatorText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.75,
    marginBottom: 12,
    marginLeft: 4,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  achievementBox: {
    width: '48%',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  achievementTitle: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
  },
  achievementDesc: {
    fontSize: 9,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 12,
    paddingHorizontal: 4,
  },
  settingsContainer: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    marginBottom: 24,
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
  },
  settingsIcon: {
    marginRight: 12,
  },
  settingsLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    marginTop: 10,
  },
  logoutButtonText: {
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 8,
  },
});

export default ProfileScreen;
