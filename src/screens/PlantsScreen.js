import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  TextInput, 
  FlatList,
  ActivityIndicator
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';

const PlantsScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const { plants, loading, waterPlant, weather } = usePlants();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All'); // 'All', 'Indoor', 'Outdoor', 'Needs Care'

  const getWaterAlertText = (plant) => {
    // If rainy weather and outdoor plant
    if (weather === 'rainy' && plant.category === 'Outdoor') {
      return '🌧️ Postponed (Rain)';
    }

    const now = new Date();
    const lastWateredTime = new Date(plant.lastWatered);
    const nextWateredTime = new Date(lastWateredTime.getTime() + plant.wateringInterval * 24 * 60 * 60 * 1000);
    
    // Reset to start of day for comparison
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dueDate = new Date(nextWateredTime.getFullYear(), nextWateredTime.getMonth(), nextWateredTime.getDate());
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Water Today 💧';
    if (diffDays < 0) return `Overdue: ${Math.abs(diffDays)}d ⚠️`;
    return `Water in ${diffDays}d`;
  };

  // Filter list
  const filteredPlants = plants.filter(p => {
    // Search
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.type.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Category Filter
    if (!matchesSearch) return false;
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Indoor') return p.category === 'Indoor';
    if (activeFilter === 'Outdoor') return p.category === 'Outdoor';
    if (activeFilter === 'Needs Care') return p.status === 'needs-water';
    return true;
  });

  const renderPlantCard = ({ item }) => {
    const isWaterOverdue = item.status === 'needs-water' && !(weather === 'rainy' && item.category === 'Outdoor');
    const alertText = getWaterAlertText(item);

    return (
      <TouchableOpacity 
        style={[
          styles.card, 
          { 
            backgroundColor: colors.card, 
            borderColor: isWaterOverdue ? colors.expense + '40' : colors.border 
          }
        ]}
        onPress={() => navigation.navigate('PlantDetails', { plantId: item.id })}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.avatarBg, { backgroundColor: colors.inputBackground }]}>
            <Text style={styles.avatarEmoji}>
              {item.photo === 'monstera' ? '🌿' : item.photo === 'aloe' ? '🪴' : item.photo === 'rose' ? '🌹' : '🌱'}
            </Text>
          </View>
          <TouchableOpacity 
            style={[
              styles.waterQuickBtn, 
              { backgroundColor: isWaterOverdue ? colors.expense + '15' : colors.primary + '12' }
            ]}
            onPress={() => waterPlant(item.id)}
          >
            <Feather name="droplet" size={15} color={isWaterOverdue ? colors.expense : colors.primary} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.plantName, { color: colors.textPrimary }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.plantType, { color: colors.textSecondary }]} numberOfLines={1}>
          {item.type}
        </Text>

        <View style={styles.cardFooter}>
          <View style={[styles.badge, { backgroundColor: colors.inputBackground }]}>
            <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{item.category}</Text>
          </View>
          <Text 
            style={[
              styles.timerText, 
              { color: isWaterOverdue ? colors.expense : colors.textSecondary, fontWeight: isWaterOverdue ? '800' : '600' }
            ]}
          >
            {alertText}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      
      {/* Search Header Area */}
      <View style={[styles.headerArea, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>My Garden</Text>
        
        {/* Search Bar */}
        <View style={[styles.searchBar, { backgroundColor: colors.inputBackground }]}>
          <Feather name="search" size={18} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.textPrimary }]}
            placeholder="Search plants by name or type..."
            placeholderTextColor={colors.textSecondary + '70'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Feather name="x" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Scroll chips */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.filterContainer}
        >
          {['All', 'Indoor', 'Outdoor', 'Needs Care'].map(filter => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                { 
                  backgroundColor: activeFilter === filter ? colors.primary : colors.inputBackground,
                  borderColor: activeFilter === filter ? colors.primary : 'transparent'
                }
              ]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text 
                style={[
                  styles.filterText, 
                  { 
                    color: activeFilter === filter ? '#FFF' : colors.textSecondary,
                    fontWeight: activeFilter === filter ? '800' : '600'
                  }
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Plants Grid */}
      {loading && plants.length === 0 ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : filteredPlants.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyContainer}>
          <View style={[styles.emptyLogoBg, { backgroundColor: colors.primary + '10' }]}>
            <Feather name="heart" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Plants Found</Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            {plants.length === 0 
              ? "Your garden is empty. Tap the '+' button below to add your first plant!" 
              : "Try adjusting your search query or category filters."}
          </Text>
        </ScrollView>
      ) : (
        <FlatList
          data={filteredPlants}
          renderItem={renderPlantCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.gridContainer}
          columnWrapperStyle={styles.gridRow}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Floating Add Plant Button */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('AddPlant')}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={24} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerArea: {
    paddingHorizontal: 20,
    paddingTop: 10,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  filterContainer: {
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
  },
  gridContainer: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 100,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  card: {
    width: '47.5%',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarBg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 22,
  },
  waterQuickBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantName: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  plantType: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  timerText: {
    fontSize: 9,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 50,
  },
  emptyLogoBg: {
    width: 72,
    height: 72,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default PlantsScreen;
