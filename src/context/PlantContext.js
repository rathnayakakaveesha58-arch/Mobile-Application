import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { Alert } from 'react-native';

const PlantContext = createContext();

const MOCK_PLANTS_SEED = [
  {
    id: 'mock-plant-1',
    name: 'Milo',
    type: 'Monstera',
    category: 'Indoor',
    dateAdded: '2026-06-15T12:00:00Z',
    height: 65,
    wateringInterval: 7, // days
    lastWatered: '2026-07-06T10:00:00Z', // Needs water on July 13
    fertilizingInterval: 30, // days
    lastFertilized: '2026-06-28T10:00:00Z',
    sunlight: 'Medium',
    status: 'healthy',
    photo: 'monstera',
  },
  {
    id: 'mock-plant-2',
    name: 'Spike',
    type: 'Aloe Vera',
    category: 'Indoor',
    dateAdded: '2026-05-10T08:00:00Z',
    height: 20,
    wateringInterval: 14, // days
    lastWatered: '2026-06-22T10:00:00Z', // Needs water on July 6 (Overdue!)
    fertilizingInterval: 45, // days
    lastFertilized: '2026-06-10T10:00:00Z',
    sunlight: 'High',
    status: 'needs-water',
    photo: 'aloe',
  },
  {
    id: 'mock-plant-3',
    name: 'Rosie',
    type: 'Rose',
    category: 'Outdoor',
    dateAdded: '2026-06-01T15:00:00Z',
    height: 45,
    wateringInterval: 2, // days
    lastWatered: '2026-07-08T09:00:00Z', // Needs water on July 10
    fertilizingInterval: 14, // days
    lastFertilized: '2026-07-01T09:00:00Z',
    sunlight: 'High',
    status: 'healthy',
    photo: 'rose',
  }
];

const MOCK_DIARIES_SEED = [
  {
    id: 'mock-diary-1',
    plantId: 'mock-plant-1',
    date: '2026-06-15T12:00:00Z',
    height: 60,
    note: 'Welcome home Milo! repotted in rich potting soil with drainage holes.',
    photo: 'monstera'
  },
  {
    id: 'mock-diary-2',
    plantId: 'mock-plant-1',
    date: '2026-06-29T14:30:00Z',
    height: 62,
    note: 'A brand new glossy leaf has started unfurling! Milo seems very happy near the east-facing window.',
    photo: 'monstera'
  },
  {
    id: 'mock-diary-3',
    plantId: 'mock-plant-1',
    date: '2026-07-09T18:00:00Z',
    height: 65,
    note: 'Height is now 65cm. Leaf is fully opened. Cleaned the dust off his big leaves.',
    photo: 'monstera'
  },
  {
    id: 'mock-diary-4',
    plantId: 'mock-plant-2',
    date: '2026-05-10T08:00:00Z',
    height: 18,
    note: 'Planted this cute Aloe pup in a terracotta pot with sandy cactus mix.',
    photo: 'aloe'
  },
  {
    id: 'mock-diary-5',
    plantId: 'mock-plant-2',
    date: '2026-06-15T10:00:00Z',
    height: 20,
    note: 'Growing a bit. Leaves are plump and firm.',
    photo: 'aloe'
  },
  {
    id: 'mock-diary-6',
    plantId: 'mock-plant-3',
    date: '2026-06-01T15:00:00Z',
    height: 40,
    note: 'Planted Rosie in the backyard garden bed. Full direct sun.',
    photo: 'rose'
  },
  {
    id: 'mock-diary-7',
    plantId: 'mock-plant-3',
    date: '2026-07-01T09:00:00Z',
    height: 45,
    note: 'Rosie is starting to produce gorgeous red flower buds! Fed some organic rose food.',
    photo: 'rose'
  }
];

export const PlantProvider = ({ children }) => {
  const { user } = useAuth();
  const [plants, setPlants] = useState([]);
  const [diaries, setDiaries] = useState([]);
  const [weather, setWeather] = useState('sunny'); // 'sunny', 'rainy', 'cloudy'
  const [streak, setStreak] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load plants whenever user changes
  useEffect(() => {
    if (user) {
      loadData();
    } else {
      setPlants([]);
      setDiaries([]);
      setStreak(0);
      setNotifications([]);
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const userPrefix = `@user_${user.uid}`;
      
      // Load Weather
      const savedWeather = await AsyncStorage.getItem(`${userPrefix}_weather`);
      if (savedWeather) setWeather(savedWeather);

      // Load Streak
      const savedStreak = await AsyncStorage.getItem(`${userPrefix}_streak`);
      if (savedStreak) {
        setStreak(parseInt(savedStreak, 10));
      } else {
        setStreak(3); // start with a nice dummy streak
        await AsyncStorage.setItem(`${userPrefix}_streak`, '3');
      }

      // Load Notifications
      const savedNotifs = await AsyncStorage.getItem(`${userPrefix}_notifications`);
      if (savedNotifs) {
        setNotifications(JSON.parse(savedNotifs));
      } else {
        const initialNotif = [
          {
            id: 'notif-1',
            title: 'Welcome to Plant Care! 🌱',
            message: 'Start tracking your green friends and building your care streak.',
            timestamp: new Date().toISOString(),
            read: false,
          }
        ];
        setNotifications(initialNotif);
        await AsyncStorage.setItem(`${userPrefix}_notifications`, JSON.stringify(initialNotif));
      }

      // Load Plants
      const savedPlants = await AsyncStorage.getItem(`${userPrefix}_plants`);
      let loadedPlants = [];
      if (savedPlants) {
        loadedPlants = JSON.parse(savedPlants);
      } else {
        loadedPlants = MOCK_PLANTS_SEED;
        await AsyncStorage.setItem(`${userPrefix}_plants`, JSON.stringify(MOCK_PLANTS_SEED));
      }

      // Load Diaries
      const savedDiaries = await AsyncStorage.getItem(`${userPrefix}_diaries`);
      if (savedDiaries) {
        setDiaries(JSON.parse(savedDiaries));
      } else {
        setDiaries(MOCK_DIARIES_SEED);
        await AsyncStorage.setItem(`${userPrefix}_diaries`, JSON.stringify(MOCK_DIARIES_SEED));
      }

      // Calculate real statuses dynamically based on current time
      const updatedPlants = updatePlantStatuses(loadedPlants, savedWeather || 'sunny');
      setPlants(updatedPlants);
    } catch (err) {
      console.error("Error loading plant data:", err);
      setError("Failed to load plant records.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to dynamically calculate if plants need water
  const updatePlantStatuses = (plantList, currentWeather) => {
    const now = new Date();
    return plantList.map(p => {
      // If weather is rainy and it is an outdoor plant, status is automatically healthy/postponed
      if (currentWeather === 'rainy' && p.category === 'Outdoor') {
        return { ...p, status: 'healthy' };
      }

      const lastWateredTime = new Date(p.lastWatered);
      const diffTime = now - lastWateredTime;
      const diffDays = diffTime / (1000 * 60 * 60 * 24);

      if (diffDays >= p.wateringInterval) {
        return { ...p, status: 'needs-water' };
      }
      return { ...p, status: p.status === 'needs-water' ? 'healthy' : p.status };
    });
  };

  const addNotification = async (title, message) => {
    if (!user) return;
    const newNotif = {
      id: 'notif-' + Math.random().toString(36).substring(2, 9),
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => {
      const updated = [newNotif, ...prev];
      AsyncStorage.setItem(`@user_${user.uid}_notifications`, JSON.stringify(updated));
      return updated;
    });
  };

  const clearNotifications = async () => {
    if (!user) return;
    setNotifications([]);
    await AsyncStorage.removeItem(`@user_${user.uid}_notifications`);
  };

  const changeWeatherMode = async (newWeather) => {
    if (!user) return;
    setWeather(newWeather);
    await AsyncStorage.setItem(`@user_${user.uid}_weather`, newWeather);

    // Re-evaluate plant statuses based on new weather
    setPlants(prev => {
      const updated = updatePlantStatuses(prev, newWeather);
      AsyncStorage.setItem(`@user_${user.uid}_plants`, JSON.stringify(updated));
      return updated;
    });

    let weatherEmoji = '☀️';
    if (newWeather === 'rainy') weatherEmoji = '🌧️';
    if (newWeather === 'cloudy') weatherEmoji = '☁️';

    addNotification(
      `Weather Changed to ${newWeather.toUpperCase()} ${weatherEmoji}`,
      newWeather === 'rainy' 
        ? "Rainy weather detected! Outdoor plants watering schedules have been postponed automatically." 
        : `Weather is now ${newWeather}. Outdoor schedules updated.`
    );
  };

  const addPlant = async (plantData) => {
    setError(null);
    try {
      const newPlant = {
        id: 'plant-' + Math.random().toString(36).substring(2, 9),
        name: plantData.name.trim(),
        type: plantData.type,
        category: plantData.category,
        dateAdded: new Date().toISOString(),
        height: parseFloat(plantData.height || 0),
        wateringInterval: parseInt(plantData.wateringInterval, 10),
        lastWatered: new Date().toISOString(), // watered today on add
        fertilizingInterval: parseInt(plantData.fertilizingInterval, 10),
        lastFertilized: new Date().toISOString(),
        sunlight: plantData.sunlight,
        status: 'healthy',
        photo: plantData.photo || 'custom'
      };

      const updatedPlants = [newPlant, ...plants];
      setPlants(updatedPlants);
      await AsyncStorage.setItem(`@user_${user.uid}_plants`, JSON.stringify(updatedPlants));

      // Add default initial diary entry
      const initialDiary = {
        id: 'diary-' + Math.random().toString(36).substring(2, 9),
        plantId: newPlant.id,
        date: new Date().toISOString(),
        height: newPlant.height,
        note: `Registered ${newPlant.name} in the garden tracker.`,
        photo: newPlant.photo
      };
      const updatedDiaries = [initialDiary, ...diaries];
      setDiaries(updatedDiaries);
      await AsyncStorage.setItem(`@user_${user.uid}_diaries`, JSON.stringify(updatedDiaries));

      addNotification("New Plant Added! 🌿", `"${newPlant.name}" (${newPlant.type}) has been added successfully.`);
      return { success: true, plant: newPlant };
    } catch (err) {
      console.error("Error adding plant:", err);
      setError("Failed to register plant.");
      return { success: false, error: err.message };
    }
  };

  const updatePlant = async (id, updatedFields) => {
    setError(null);
    try {
      const updatedPlants = plants.map(p => {
        if (p.id === id) {
          const updated = { ...p, ...updatedFields };
          return updated;
        }
        return p;
      });

      const evaluated = updatePlantStatuses(updatedPlants, weather);
      setPlants(evaluated);
      await AsyncStorage.setItem(`@user_${user.uid}_plants`, JSON.stringify(evaluated));
      return { success: true };
    } catch (err) {
      console.error("Error updating plant:", err);
      setError("Failed to update plant details.");
      return { success: false, error: err.message };
    }
  };

  const deletePlant = async (id) => {
    setError(null);
    try {
      const plant = plants.find(p => p.id === id);
      const filteredPlants = plants.filter(p => p.id !== id);
      setPlants(filteredPlants);
      await AsyncStorage.setItem(`@user_${user.uid}_plants`, JSON.stringify(filteredPlants));

      const filteredDiaries = diaries.filter(d => d.plantId !== id);
      setDiaries(filteredDiaries);
      await AsyncStorage.setItem(`@user_${user.uid}_diaries`, JSON.stringify(filteredDiaries));

      if (plant) {
        addNotification("Plant Removed 🗑️", `"${plant.name}" was successfully removed from your care log.`);
      }
      return { success: true };
    } catch (err) {
      console.error("Error deleting plant:", err);
      setError("Failed to delete plant records.");
      return { success: false, error: err.message };
    }
  };

  const waterPlant = async (id) => {
    setError(null);
    try {
      const now = new Date().toISOString();
      const plant = plants.find(p => p.id === id);
      if (!plant) throw new Error("Plant not found");

      const res = await updatePlant(id, { 
        lastWatered: now,
        status: 'healthy'
      });

      if (res.success) {
        const newStreak = streak + 1;
        setStreak(newStreak);
        await AsyncStorage.setItem(`@user_${user.uid}_streak`, String(newStreak));

        addNotification("Watered plant! 💧", `You watered "${plant.name}". Care streak increased to ${newStreak} days!`);
        
        if (newStreak % 5 === 0) {
          Alert.alert("Streak Milestone! 🏆", `Awesome! You have kept up your daily plant care streak for ${newStreak} days. Keep going to earn new badges!`);
          addNotification("New Badge Unlocked! 🏅", `Unlocked milestone badge for maintaining a ${newStreak}-day care streak.`);
        }
      }
      return res;
    } catch (err) {
      console.error("Error watering plant:", err);
      setError("Failed to record watering.");
      return { success: false };
    }
  };

  const fertilizePlant = async (id) => {
    setError(null);
    try {
      const now = new Date().toISOString();
      const plant = plants.find(p => p.id === id);
      if (!plant) throw new Error("Plant not found");

      const res = await updatePlant(id, { lastFertilized: now });
      if (res.success) {
        addNotification("Fertilizer Applied! 🌱", `Fed nutritional fertilizer to "${plant.name}".`);
      }
      return res;
    } catch (err) {
      console.error("Error fertilizing plant:", err);
      setError("Failed to record fertilization.");
      return { success: false };
    }
  };

  const addDiaryEntry = async (plantId, entryData) => {
    setError(null);
    try {
      const newHeight = parseFloat(entryData.height);
      const newEntry = {
        id: 'diary-' + Math.random().toString(36).substring(2, 9),
        plantId,
        date: new Date().toISOString(),
        height: newHeight,
        note: entryData.note.trim(),
        photo: entryData.photo || 'custom'
      };

      const updatedDiaries = [newEntry, ...diaries];
      setDiaries(updatedDiaries);
      await AsyncStorage.setItem(`@user_${user.uid}_diaries`, JSON.stringify(updatedDiaries));

      const plant = plants.find(p => p.id === plantId);
      if (plant && newHeight > 0) {
        await updatePlant(plantId, { height: newHeight });
      }

      addNotification("Diary Entry Added 📔", `Logged growth progress for "${plant?.name || 'plant'}".`);
      return { success: true };
    } catch (err) {
      console.error("Error adding diary entry:", err);
      setError("Failed to save diary entry.");
      return { success: false, error: err.message };
    }
  };

  const getAchievements = () => {
    return [
      {
        id: 'first-plant',
        title: 'Sprout Starter',
        description: 'Added your first plant to the database',
        icon: 'heart',
        color: '#10B981',
        unlocked: plants.length >= 1
      },
      {
        id: 'care-streak-5',
        title: 'Green Thumb',
        description: 'Maintained a care streak of 5 days',
        icon: 'award',
        color: '#3B82F6',
        unlocked: streak >= 5
      },
      {
        id: 'streak-master',
        title: 'Botanist Elite',
        description: 'Maintained a care streak of 10 days',
        icon: 'crown',
        color: '#8B5CF6',
        unlocked: streak >= 10
      },
      {
        id: 'jungle-maker',
        title: 'Urban Jungle',
        description: 'Registered 3 or more plants',
        icon: 'compass',
        color: '#F59E0B',
        unlocked: plants.length >= 3
      }
    ];
  };

  const diagnosePlant = (mockType) => {
    const data = {
      'healthy': {
        name: 'Healthy Foliage',
        confidence: 98,
        description: 'Your leaf specimen shows uniform chlorophyll, excellent cell turgor, and zero fungal lesions.',
        symptoms: 'Vibrant green coloration, firm texture, no spots.',
        causes: 'Consistent care, adequate sunlight, correct watering cycles.',
        treatment: 'Maintain current watering frequency, occasionally clean leaves with a damp cloth to remove dust.'
      },
      'rust': {
        name: 'Fungal Rust Disease',
        confidence: 89,
        description: 'Fungal infection caused by rust fungi (Pucciniales). Shows orange-brown powdery pustules under the leaf.',
        symptoms: 'Orange, yellow, or red spot-like pustules on leaf undersides, foliage yellowing and dropping.',
        causes: 'Excessive leaf wetness, high humidity, overcrowded plants blocking airflow.',
        treatment: '1. Immediately prune off and safely discard infected leaves.\n2. Avoid wetting the leaves directly; water the root area.\n3. Apply organic Copper Fungicide spray to protect remaining foliage.'
      },
      'mildew': {
        name: 'Powdery Mildew',
        confidence: 94,
        description: 'Common fungal disease characterized by white, powdery spots on leaves, stems, and buds.',
        symptoms: 'White powdery coating, leaves distorting, stunted growth.',
        causes: 'High humidity, shaded spots, poor ventilation.',
        treatment: '1. Isolate the plant to prevent spreading.\n2. Prune heavily infected parts.\n3. Spray a solution of 1 tsp baking soda, 1/2 tsp liquid soap, and 1L water over foliage weekly.'
      },
      'yellowing': {
        name: 'Dehydration or Nitrogen Deficiency',
        confidence: 76,
        description: 'Foliage yellowing (chlorosis) usually starting from lower leaves, indicating under-watering or lacking soil nutrients.',
        symptoms: 'Crispy yellow leaf tips, pale overall color, drooping stalks.',
        causes: 'Dry root ball, low watering volume, depleted potting soil nutrients.',
        treatment: '1. Give the plant a thorough soak (bottom watering recommended for dry soil).\n2. Fertilize with a nitrogen-rich liquid plant food.\n3. Implement a regular moisture-check before watering.'
      }
    };

    const diagnosis = data[mockType] || data['healthy'];
    addNotification("Diagnostic Complete 🔍", `Diagnosed plant leaf specimen as: ${diagnosis.name}`);
    return diagnosis;
  };

  const getAIAdvice = (plantType, question) => {
    const normalizedQuestion = question.toLowerCase();
    let reply = `Here are some recommendations from your AI Plant Care Advisor for your **${plantType || 'Plant'}**:\n\n`;

    if (normalizedQuestion.includes('yellow') || normalizedQuestion.includes('leaves yellow')) {
      reply += `### Why are leaves turning yellow? 🍂\n` +
               `Yellowing leaves (chlorosis) on your **${plantType || 'plant'}** are a distress signal. Here are the 4 most common reasons:\n\n` +
               `1. **Overwatering (Most Common)**: Roots are waterlogged and suffocating, leading to root rot. Feel the soil. If it is soggy, let it dry out completely.\n` +
               `2. **Underwatering**: Leaves will feel dry and crispy at the tips. Soil will pull away from the pot sides.\n` +
               `3. **Nutrient Deficiency**: Lack of nitrogen. Lower leaves turn yellow first while upper leaves remain pale green. Apply balanced organic fertilizer.\n` +
               `4. **Incorrect Lighting**: Too much sun can burn leaves (causing bleached spots). Too little sun limits chlorophyll production, turning leaves pale yellow.\n\n` +
               `*Recommendation:* Poke your finger 2 inches into the soil. If damp, wait to water. If dry, give a deep water. Add a slow-release nitrogen fertilizer monthly.`;
    } else if (normalizedQuestion.includes('water') || normalizedQuestion.includes('how often')) {
      reply += `### Watering Instructions 💧\n` +
               `Watering requirements depend greatly on the species. For your **${plantType || 'plant'}**, follow these golden rules:\n\n` +
               `- **Snake Plants / Succulents**: Dry out 100% between waterings. Water once every 2-3 weeks.\n` +
               `- **Monsteras / Peace Lilies**: Dry out top 2-3 inches of soil. Water roughly every 7-10 days.\n` +
               `- **Ferns / Calatheas**: Prefer consistently damp (not soggy) soil. Water every 3-5 days.\n\n` +
               `*Pro Tip:* Always ensure your pot has drainage holes. Empty water from the tray after watering so roots don't sit in stagnant water.`;
    } else if (normalizedQuestion.includes('sun') || normalizedQuestion.includes('sunlight') || normalizedQuestion.includes('light')) {
      reply += `### Sunlight Requirements ☀️\n` +
               `Different plants need different light zones:\n\n` +
               `1. **Bright Direct Light** (Cacti, Aloe Vera, Roses): Place right on south/west facing windowsills. Need 6+ hours of sun.\n` +
               `2. **Bright Indirect Light** (Monstera, Fiddle Leaf Fig): Place 3-5 feet away from a sunny window or behind a sheer curtain. Prevents leaf scorch.\n` +
               `3. **Low Light Tolerant** (Snake Plants, ZZ Plants): Can tolerate dark corners, north windows, or office fluorescent lights. Growth will be slower.`;
    } else {
      const adviceMap = {
        'Monstera': 'Monsteras love bright indirect light, moderate watering (when top soil is dry), and occasional leaf dusting. Give them a moss pole to climb as they grow larger.',
        'Aloe Vera': 'Aloe Vera needs sandy, well-draining cactus mix, bright direct sunlight, and minimal watering (every 2 weeks). Do not let water sit in the leaf crown.',
        'Snake Plant': 'Snake Plants are nearly indestructible! They tolerate low light and only need water once a month. Overwatering is their biggest enemy.',
        'Peace Lily': 'Peace Lilies are dramatic! They will droop heavily when thirsty, letting you know exactly when to water. They love humidity and medium light.',
        'Fiddle Leaf Fig': 'Fiddle Leaf Figs are sensitive. They dislike drafty spots, need stable indirect sunlight, and regular wiping of dust off their large leaves.',
        'Rose': 'Roses are outdoor plants that require 6+ hours of direct sun daily. Water deeply 2-3 times a week, prune deadwood in winter, and fertilize in spring.',
        'Fern': 'Ferns require high humidity and moist soil. Mist their leaves daily, keep away from direct dry heat sources, and place in medium/low indirect light.'
      };

      const plantAdvice = adviceMap[plantType] || 'Provide adequate drainage, match the watering frequency to soil moisture levels, and wipe foliage dust monthly to assist photosynthesis.';
      reply += `### General Care Profile\n${plantAdvice}\n\n` +
               `*Tip:* Track height in the Growth Diary weekly to view progress!`;
    }

    return reply;
  };

  return (
    <PlantContext.Provider value={{
      plants,
      diaries,
      weather,
      streak,
      notifications,
      loading,
      error,
      addPlant,
      updatePlant,
      deletePlant,
      waterPlant,
      fertilizePlant,
      addDiaryEntry,
      changeWeatherMode,
      clearNotifications,
      getAchievements,
      diagnosePlant,
      getAIAdvice,
      refreshData: loadData
    }}>
      {children}
    </PlantContext.Provider>
  );
};

export const usePlants = () => useContext(PlantContext);
