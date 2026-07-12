import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView, 
  TextInput, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform,
  Alert
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';

const TYPE_PRESETS = [
  // Indoor Plants
  { name: 'Monstera', water: 7, fertilizer: 30, sunlight: 'Medium', photo: 'monstera', category: 'Indoor' },
  { name: 'Aloe Vera', water: 14, fertilizer: 45, sunlight: 'High', photo: 'aloe', category: 'Indoor' },
  { name: 'Snake Plant', water: 21, fertilizer: 60, sunlight: 'Low', photo: 'cactus', category: 'Indoor' },
  { name: 'Peace Lily', water: 5, fertilizer: 30, sunlight: 'Medium', photo: 'monstera', category: 'Indoor' },
  { name: 'Fiddle Leaf Fig', water: 10, fertilizer: 30, sunlight: 'High', photo: 'monstera', category: 'Indoor' },
  { name: 'Fern', water: 4, fertilizer: 21, sunlight: 'Medium', photo: 'monstera', category: 'Indoor' },
  { name: 'Pothos', water: 7, fertilizer: 30, sunlight: 'Low', photo: 'monstera', category: 'Indoor' },
  { name: 'Spider Plant', water: 6, fertilizer: 30, sunlight: 'Medium', photo: 'monstera', category: 'Indoor' },
  { name: 'ZZ Plant', water: 20, fertilizer: 60, sunlight: 'Low', photo: 'cactus', category: 'Indoor' },
  { name: 'Orchid', water: 7, fertilizer: 21, sunlight: 'Medium', photo: 'flower', category: 'Indoor' },
  
  // Outdoor Plants
  { name: 'Rose', water: 2, fertilizer: 14, sunlight: 'High', photo: 'rose', category: 'Outdoor' },
  { name: 'Tomato', water: 2, fertilizer: 14, sunlight: 'High', photo: 'cactus', category: 'Outdoor' },
  { name: 'Basil', water: 2, fertilizer: 14, sunlight: 'High', photo: 'monstera', category: 'Outdoor' },
  { name: 'Lavender', water: 10, fertilizer: 45, sunlight: 'High', photo: 'flower', category: 'Outdoor' },
  { name: 'Jasmine', water: 3, fertilizer: 14, sunlight: 'High', photo: 'flower', category: 'Outdoor' },
  { name: 'Hibiscus', water: 2, fertilizer: 14, sunlight: 'High', photo: 'flower', category: 'Outdoor' },
  { name: 'Sunflower', water: 3, fertilizer: 14, sunlight: 'High', photo: 'flower', category: 'Outdoor' }
];

const PHOTO_OPTIONS = [
  { id: 'monstera', emoji: '🌿', label: 'Leafy' },
  { id: 'aloe', emoji: '🪴', label: 'Potted' },
  { id: 'rose', emoji: '🌹', label: 'Rose' },
  { id: 'cactus', emoji: '🌵', label: 'Cactus' },
  { id: 'fern', emoji: '🌾', label: 'Grass' },
  { id: 'flower', emoji: '🌸', label: 'Blossom' }
];

const AddPlantScreen = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const { addPlant } = usePlants();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState('Monstera');
  const [customType, setCustomType] = useState('');
  const [category, setCategory] = useState('Indoor');
  const [sunlight, setSunlight] = useState('Medium');
  const [wateringInterval, setWateringInterval] = useState('7');
  const [fertilizingInterval, setFertilizingInterval] = useState('30');
  const [height, setHeight] = useState('15');
  const [selectedPhoto, setSelectedPhoto] = useState('monstera');

  // When a preset is selected
  const handlePresetSelect = (preset) => {
    setType(preset.name);
    setCategory(preset.category);
    setSunlight(preset.sunlight);
    setWateringInterval(String(preset.water));
    setFertilizingInterval(String(preset.fertilizer));
    setSelectedPhoto(preset.photo);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a name for your plant.');
      return;
    }

    const finalType = type === 'Custom' ? (customType.trim() || 'Custom Plant') : type;
    const waterDays = parseInt(wateringInterval, 10);
    const fertilizerDays = parseInt(fertilizingInterval, 10);
    const initialHeight = parseFloat(height || 0);

    if (isNaN(waterDays) || waterDays <= 0) {
      Alert.alert('Error', 'Watering frequency must be a positive number of days.');
      return;
    }

    if (isNaN(fertilizerDays) || fertilizerDays <= 0) {
      Alert.alert('Error', 'Fertilization frequency must be a positive number of days.');
      return;
    }

    setIsSubmitting(true);
    const result = await addPlant({
      name: name.trim(),
      type: finalType,
      category,
      sunlight,
      wateringInterval: waterDays,
      fertilizingInterval: fertilizerDays,
      height: initialHeight,
      photo: selectedPhoto
    });
    setIsSubmitting(false);

    if (result.success) {
      navigation.goBack();
    } else {
      Alert.alert('Error', result.error || 'Failed to save plant.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Form Fields */}
        <View style={styles.form}>
          {/* Plant Name */}
          <Text style={[styles.label, { color: colors.textSecondary }]}>Plant Nickname</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              placeholder="e.g. Milo, Spike, Rosie"
              placeholderTextColor={colors.textSecondary + '70'}
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Preset Selector */}
          <Text style={[styles.label, { color: colors.textSecondary }]}>Choose Plant Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetContainer}>
            {TYPE_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.name}
                style={[
                  styles.presetChip,
                  { 
                    backgroundColor: type === preset.name ? colors.primaryLight : colors.card,
                    borderColor: type === preset.name ? colors.primary : colors.border
                  }
                ]}
                onPress={() => handlePresetSelect(preset)}
              >
                <Text style={{ 
                  color: type === preset.name ? colors.primary : colors.textPrimary,
                  fontWeight: type === preset.name ? '800' : '600',
                  fontSize: 12
                }}>
                  {preset.name}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[
                styles.presetChip,
                { 
                  backgroundColor: type === 'Custom' ? colors.primaryLight : colors.card,
                  borderColor: type === 'Custom' ? colors.primary : colors.border
                }
              ]}
              onPress={() => setType('Custom')}
            >
              <Text style={{ 
                color: type === 'Custom' ? colors.primary : colors.textPrimary,
                fontWeight: type === 'Custom' ? '800' : '600',
                fontSize: 12
              }}>
                Custom ⚙️
              </Text>
            </TouchableOpacity>
          </ScrollView>

          {/* Custom Type Input */}
          {type === 'Custom' && (
            <View style={styles.customTypeContainer}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Custom Type Name</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
                  placeholder="e.g. Ficus, Calathea, Bonsai"
                  placeholderTextColor={colors.textSecondary + '70'}
                  value={customType}
                  onChangeText={setCustomType}
                />
              </View>
            </View>
          )}

          {/* Category Indoor/Outdoor */}
          <Text style={[styles.label, { color: colors.textSecondary }]}>Location Category</Text>
          <View style={styles.categoryRow}>
            {['Indoor', 'Outdoor'].map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryBtn,
                  { 
                    backgroundColor: category === cat ? colors.primary : colors.card,
                    borderColor: category === cat ? colors.primary : colors.border
                  }
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text style={{ 
                  color: category === cat ? '#FFF' : colors.textPrimary, 
                  fontWeight: '800',
                  fontSize: 13
                }}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Sunlight Requirements */}
          <Text style={[styles.label, { color: colors.textSecondary }]}>Sunlight Requirements</Text>
          <View style={styles.categoryRow}>
            {['Low', 'Medium', 'High'].map((sun) => (
              <TouchableOpacity
                key={sun}
                style={[
                  styles.sunBtn,
                  { 
                    backgroundColor: sunlight === sun ? colors.primary : colors.card,
                    borderColor: sunlight === sun ? colors.primary : colors.border
                  }
                ]}
                onPress={() => setSunlight(sun)}
              >
                <Text style={{ 
                  color: sunlight === sun ? '#FFF' : colors.textPrimary, 
                  fontWeight: '800',
                  fontSize: 12
                }}>
                  {sun} Light
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Watering Interval */}
          <View style={styles.numericRow}>
            <View style={styles.numericCol}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Water Every (Days)</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                <Feather name="droplet" size={16} color={colors.primary} style={{ marginRight: 8 }} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
                  keyboardType="numeric"
                  value={wateringInterval}
                  onChangeText={setWateringInterval}
                  placeholder="e.g. 7"
                />
              </View>
            </View>

            <View style={styles.numericCol}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Fertilize Every (Days)</Text>
              <View style={[styles.inputWrapper, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                <Feather name="activity" size={16} color="#B45309" style={{ marginRight: 8 }} />
                <TextInput
                  style={[styles.input, { color: colors.textPrimary }]}
                  keyboardType="numeric"
                  value={fertilizingInterval}
                  onChangeText={setFertilizingInterval}
                  placeholder="e.g. 30"
                />
              </View>
            </View>
          </View>

          {/* Initial Height */}
          <Text style={[styles.label, { color: colors.textSecondary }]}>Initial Height (cm)</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
            <Feather name="trending-up" size={16} color={colors.textSecondary} style={{ marginRight: 8 }} />
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              keyboardType="numeric"
              value={height}
              onChangeText={setHeight}
              placeholder="e.g. 15"
            />
          </View>

          {/* Photo Avatar Cover */}
          <Text style={[styles.label, { color: colors.textSecondary }]}>Plant Cover Icon</Text>
          <View style={styles.photoGrid}>
            {PHOTO_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.photoCard,
                  { 
                    backgroundColor: colors.card,
                    borderColor: selectedPhoto === opt.id ? colors.primary : colors.border
                  }
                ]}
                onPress={() => setSelectedPhoto(opt.id)}
              >
                <Text style={styles.photoEmoji}>{opt.emoji}</Text>
                <Text style={[styles.photoLabel, { color: colors.textSecondary }]}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Register Button */}
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
            onPress={handleSave}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Text style={styles.buttonText}>Register Plant 🌿</Text>
            )}
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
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
  form: {
    width: '100%',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    fontWeight: '600',
  },
  presetContainer: {
    paddingBottom: 16,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    marginRight: 8,
    justifyContent: 'center',
  },
  customTypeContainer: {
    marginTop: -4,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  categoryBtn: {
    width: '48.5%',
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sunBtn: {
    width: '31.5%',
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numericRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  numericCol: {
    width: '48.5%',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  photoCard: {
    width: '31%',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  photoEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  photoLabel: {
    fontSize: 9,
    fontWeight: '700',
  },
  button: {
    height: 54,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 20,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
});

export default AddPlantScreen;
