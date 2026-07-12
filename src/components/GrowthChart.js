import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePlants } from '../context/PlantContext';

const GrowthChart = () => {
  const { colors } = useTheme();
  const { plants, diaries } = usePlants();
  const [selectedPlantId, setSelectedPlantId] = useState(
    plants.length > 0 ? plants[0].id : null
  );

  // Fallback to update selected plant if state updates and selected ID is null
  if (!selectedPlantId && plants.length > 0) {
    setSelectedPlantId(plants[0].id);
  }

  const selectedPlant = plants.find(p => p.id === selectedPlantId);
  
  // Filter diaries matching the selected plant, sorted by date ascending
  const plantLogs = diaries
    .filter(d => d.plantId === selectedPlantId)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  // Find max height for scaling
  const maxVal = Math.max(
    ...plantLogs.map(l => l.height),
    20 // default min peak to avoid division by zero
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.chartTitle, { color: colors.textPrimary }]}>Height Progress (cm)</Text>

      {/* Plant Selector list */}
      {plants.length > 0 ? (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.selectorList}
        >
          {plants.map(p => (
            <TouchableOpacity
              key={p.id}
              style={[
                styles.plantChip,
                { 
                  backgroundColor: selectedPlantId === p.id ? colors.primaryLight : colors.inputBackground,
                  borderColor: selectedPlantId === p.id ? colors.primary : 'transparent'
                }
              ]}
              onPress={() => setSelectedPlantId(p.id)}
            >
              <Text 
                style={[
                  styles.chipText, 
                  { 
                    color: selectedPlantId === p.id ? colors.primary : colors.textSecondary,
                    fontWeight: selectedPlantId === p.id ? '800' : '600'
                  }
                ]}
              >
                🌿 {p.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : null}

      {/* Render Chart Content */}
      {plants.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={{ color: colors.textSecondary, textAlign: 'center', fontSize: 13 }}>
            Register a plant to activate growth tracking.
          </Text>
        </View>
      ) : plantLogs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={{ color: colors.textSecondary, textAlign: 'center', fontSize: 13 }}>
            No growth records logged yet for {selectedPlant?.name}. Add diary entries with height details.
          </Text>
        </View>
      ) : (
        <View style={styles.chartWrapper}>
          <View style={styles.chartMain}>
            {/* Grid Y-axis indicators */}
            <View style={styles.yAxis}>
              <Text style={[styles.axisText, { color: colors.textSecondary }]}>{Math.round(maxVal)} cm</Text>
              <Text style={[styles.axisText, { color: colors.textSecondary }]}>{Math.round(maxVal / 2)} cm</Text>
              <Text style={[styles.axisText, { color: colors.textSecondary }]}>0 cm</Text>
            </View>

            {/* Growth Bars */}
            <View style={styles.chartBarArea}>
              {plantLogs.map((log, idx) => {
                const percentage = (log.height / maxVal) * 100;
                const dateObj = new Date(log.date);
                const dateLabel = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;

                return (
                  <View key={log.id || idx} style={styles.barColumn}>
                    <View style={styles.barsContainer}>
                      <View style={[
                        styles.barFill, 
                        { height: `${Math.max(percentage, 5)}%`, backgroundColor: colors.primary }
                      ]}>
                        <Text style={styles.barValText}>{log.height}</Text>
                      </View>
                    </View>
                    <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
                      {dateLabel}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
          
          <Text style={[styles.caption, { color: colors.textSecondary }]}>
            Current Height: <Text style={{ color: colors.primary, fontWeight: '700' }}>{selectedPlant?.height} cm</Text> ({plantLogs.length} logs recorded)
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 3,
    marginVertical: 12,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 12,
  },
  selectorList: {
    paddingBottom: 14,
  },
  plantChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
  },
  emptyContainer: {
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartWrapper: {
    width: '100%',
    marginTop: 10,
  },
  chartMain: {
    flexDirection: 'row',
    height: 150,
    alignItems: 'stretch',
    marginBottom: 10,
  },
  yAxis: {
    width: 45,
    justifyContent: 'space-between',
    paddingVertical: 10,
    alignItems: 'flex-start',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  axisText: {
    fontSize: 9,
    fontWeight: '700',
  },
  chartBarArea: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingLeft: 10,
    paddingRight: 5,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    maxWidth: 40,
  },
  barsContainer: {
    height: '100%',
    width: '100%',
    justifyContent: 'flex-end',
    paddingBottom: 4,
  },
  barFill: {
    width: '100%',
    borderRadius: 8,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 6,
  },
  barValText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
  },
  dateLabel: {
    fontSize: 9,
    fontWeight: '600',
    marginTop: 6,
  },
  caption: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
});

export default GrowthChart;
