import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  TextInput, 
  Modal, 
  Alert 
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';

const PlantDetailsScreen = ({ route, navigation }) => {
  const { plantId } = route.params;
  const { colors } = useTheme();
  const { 
    plants, 
    diaries, 
    weather, 
    waterPlant, 
    fertilizePlant, 
    addDiaryEntry, 
    deletePlant 
  } = usePlants();

  const plant = plants.find(p => p.id === plantId);
  const plantLogs = diaries
    .filter(d => d.plantId === plantId)
    .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort latest first for diary timeline

  const [modalVisible, setModalVisible] = useState(false);
  const [newHeight, setNewHeight] = useState('');
  const [newNote, setNewNote] = useState('');

  if (!plant) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>Plant not found.</Text>
      </SafeAreaView>
    );
  }

  const getWaterAlertDetails = () => {
    if (weather === 'rainy' && plant.category === 'Outdoor') {
      return { text: '🌧️ Postponed (Rain)', isOverdue: false, days: 0 };
    }

    const now = new Date();
    const lastWateredTime = new Date(plant.lastWatered);
    const nextWateredTime = new Date(lastWateredTime.getTime() + plant.wateringInterval * 24 * 60 * 60 * 1000);
    
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dueDate = new Date(nextWateredTime.getFullYear(), nextWateredTime.getMonth(), nextWateredTime.getDate());
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return { text: 'Water Today 💧', isOverdue: true, days: 0 };
    if (diffDays < 0) return { text: `Overdue by ${Math.abs(diffDays)}d ⚠️`, isOverdue: true, days: diffDays };
    return { text: `Water in ${diffDays} days`, isOverdue: false, days: diffDays };
  };

  const getFertilizerAlertDetails = () => {
    const now = new Date();
    const lastFertilisedTime = new Date(plant.lastFertilized || plant.dateAdded);
    const nextFertilisedTime = new Date(lastFertilisedTime.getTime() + plant.fertilizingInterval * 24 * 60 * 60 * 1000);
    
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dueDate = new Date(nextFertilisedTime.getFullYear(), nextFertilisedTime.getMonth(), nextFertilisedTime.getDate());
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return { text: 'Fertilize Today 🌱', isOverdue: true };
    if (diffDays < 0) return { text: `Overdue: ${Math.abs(diffDays)}d ⚠️`, isOverdue: true };
    return { text: `Fertilize in ${diffDays}d`, isOverdue: false };
  };

  const waterDetails = getWaterAlertDetails();
  const fertilizerDetails = getFertilizerAlertDetails();

  const handleAddDiary = async () => {
    if (!newHeight.trim() || !newNote.trim()) {
      Alert.alert('Error', 'Please enter both height and note.');
      return;
    }
    const h = parseFloat(newHeight);
    if (isNaN(h) || h <= 0) {
      Alert.alert('Error', 'Please enter a valid height measurement.');
      return;
    }

    const res = await addDiaryEntry(plantId, {
      height: h,
      note: newNote.trim(),
      photo: plant.photo
    });

    if (res.success) {
      setModalVisible(false);
      setNewHeight('');
      setNewNote('');
    } else {
      Alert.alert('Error', 'Failed to add diary entry.');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Remove Plant',
      `Are you sure you want to delete ${plant.name} and all its growth diary logs?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            const res = await deletePlant(plantId);
            if (res.success) {
              navigation.goBack();
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Plant Main Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatarBg, { backgroundColor: colors.inputBackground }]}>
            <Text style={styles.avatarEmoji}>
              {plant.photo === 'monstera' ? '🌿' : plant.photo === 'aloe' ? '🪴' : plant.photo === 'rose' ? '🌹' : '🌱'}
            </Text>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{plant.name}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{plant.type}</Text>

          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: colors.inputBackground }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{plant.category}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.inputBackground }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>☀️ {plant.sunlight} Sun</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.inputBackground }]}>
              <Text style={[styles.badgeText, { color: colors.textSecondary }]}>📐 {plant.height} cm</Text>
            </View>
          </View>
        </View>

        {/* Dynamic Timers */}
        <View style={styles.timerRow}>
          <View style={[styles.timerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather 
              name="droplet" 
              size={20} 
              color={waterDetails.isOverdue ? colors.expense : colors.primary} 
              style={{ marginBottom: 6 }} 
            />
            <Text style={[styles.timerLabel, { color: colors.textSecondary }]}>Water Schedule</Text>
            <Text style={[
              styles.timerVal, 
              { color: waterDetails.isOverdue ? colors.expense : colors.textPrimary }
            ]}>
              {waterDetails.text}
            </Text>
          </View>

          <View style={[styles.timerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather 
              name="activity" 
              size={20} 
              color={fertilizerDetails.isOverdue ? colors.expense : '#B45309'} 
              style={{ marginBottom: 6 }} 
            />
            <Text style={[styles.timerLabel, { color: colors.textSecondary }]}>Fertilizer Feed</Text>
            <Text style={[
              styles.timerVal, 
              { color: fertilizerDetails.isOverdue ? colors.expense : colors.textPrimary }
            ]}>
              {fertilizerDetails.text}
            </Text>
          </View>
        </View>

        {/* Action Panel */}
        <View style={styles.actionsCard}>
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: colors.primary }]}
            onPress={() => waterPlant(plantId)}
          >
            <Feather name="droplet" size={16} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={styles.actionBtnText}>Water Plant</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#B45309' }]}
            onPress={() => fertilizePlant(plantId)}
          >
            <Feather name="activity" size={16} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={styles.actionBtnText}>Fertilize</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: colors.textSecondary }]}
            onPress={() => navigation.navigate('DiagnoseDisease', { initialType: 'healthy' })}
          >
            <Feather name="search" size={16} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={styles.actionBtnText}>Diagnose</Text>
          </TouchableOpacity>
        </View>

        {/* Simple Growth Progress area */}
        <View style={[styles.chartDummyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginBottom: 12 }]}>Growth Profile</Text>
          
          {plantLogs.length >= 2 ? (
            <View style={styles.growthReport}>
              <Feather name="trending-up" size={32} color={colors.primary} style={{ marginRight: 16 }} />
              <View>
                <Text style={[styles.growthReportTitle, { color: colors.textPrimary }]}>
                  Grown {Math.round(plantLogs[0].height - plantLogs[plantLogs.length - 1].height)} cm
                </Text>
                <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                  Since {new Date(plant.dateAdded).toLocaleDateString()}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
              Add multiple heights in your Growth Diary to visualize growth velocity.
            </Text>
          )}
        </View>

        {/* Growth Diary Timeline */}
        <View style={styles.timelineHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Growth Diary ({plantLogs.length})</Text>
          <TouchableOpacity 
            style={[styles.addDiaryBtn, { backgroundColor: colors.primaryLight }]}
            onPress={() => setModalVisible(true)}
          >
            <Feather name="plus" size={13} color={colors.primary} style={{ marginRight: 4 }} />
            <Text style={[styles.addDiaryBtnText, { color: colors.primary }]}>Add Log</Text>
          </TouchableOpacity>
        </View>

        {plantLogs.length === 0 ? (
          <View style={[styles.emptyTimeline, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>No diary logs registered.</Text>
          </View>
        ) : (
          <View style={styles.timelineList}>
            {plantLogs.map((log, idx) => (
              <View key={log.id} style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View style={[styles.timelineDot, { backgroundColor: colors.primary }]} />
                  {idx !== plantLogs.length - 1 && (
                    <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />
                  )}
                </View>
                <View style={[styles.timelineContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.timelineContentHeader}>
                    <Text style={[styles.logDate, { color: colors.textSecondary }]}>
                      {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </Text>
                    <Text style={[styles.logHeight, { color: colors.primary }]}>{log.height} cm</Text>
                  </View>
                  <Text style={[styles.logNote, { color: colors.textPrimary }]}>{log.note}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Delete button */}
        <TouchableOpacity 
          style={[styles.deleteButton, { borderColor: colors.expense + '40' }]} 
          onPress={handleDelete}
        >
          <Feather name="trash-2" size={16} color={colors.expense} style={{ marginRight: 8 }} />
          <Text style={[styles.deleteText, { color: colors.expense }]}>Remove Plant</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* Add Diary Entry Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalCentered}>
          <View style={[styles.modalView, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Log Growth Entry</Text>
            
            <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>Current Height (cm)</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
              <TextInput
                style={[styles.input, { color: colors.textPrimary }]}
                keyboardType="numeric"
                value={newHeight}
                onChangeText={setNewHeight}
                placeholder="e.g. 18"
                placeholderTextColor={colors.textSecondary + '70'}
              />
            </View>

            <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>Journal Note</Text>
            <View style={[
              styles.inputWrapper, 
              styles.noteWrapper,
              { backgroundColor: colors.inputBackground, borderColor: colors.border }
            ]}>
              <TextInput
                style={[styles.input, styles.noteInput, { color: colors.textPrimary }]}
                multiline
                numberOfLines={3}
                value={newNote}
                onChangeText={setNewNote}
                placeholder="e.g. Repotted Milo into a larger ceramic pot, watered thoroughly."
                placeholderTextColor={colors.textSecondary + '70'}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalBtn, { backgroundColor: colors.inputBackground }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                onPress={handleAddDiary}
              >
                <Text style={{ color: '#FFF', fontWeight: '800' }}>Save Entry</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileCard: {
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarBg: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarEmoji: {
    fontSize: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '550',
    marginTop: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    marginTop: 14,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  timerCard: {
    width: '48.5%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  timerLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  timerVal: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 6,
  },
  actionsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionBtn: {
    width: '31%',
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '850',
  },
  chartDummyCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 20,
  },
  growthReport: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  growthReportTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  addDiaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addDiaryBtnText: {
    fontSize: 11,
    fontWeight: '800',
  },
  emptyTimeline: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 20,
  },
  timelineList: {
    width: '100%',
    marginBottom: 20,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  timelineLeft: {
    width: 24,
    alignItems: 'center',
    marginRight: 6,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  timelineContentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  logDate: {
    fontSize: 10,
    fontWeight: '700',
  },
  logHeight: {
    fontSize: 11,
    fontWeight: '800',
  },
  logNote: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    marginTop: 10,
    marginBottom: 30,
  },
  deleteText: {
    fontSize: 13,
    fontWeight: '800',
  },
  modalCentered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    width: '85%',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 18,
    textAlign: 'center',
  },
  modalLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  noteWrapper: {
    height: 80,
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 13,
    fontWeight: '600',
  },
  noteInput: {
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  modalBtn: {
    width: '48%',
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PlantDetailsScreen;
