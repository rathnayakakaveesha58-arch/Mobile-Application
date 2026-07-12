import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const PlantSummaryCard = ({ totalPlants, careStreak, actionRequiredCount }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Total Plants Summary */}
      <View style={styles.headerContainer}>
        <Text style={[styles.headerLabel, { color: colors.textSecondary }]}>My Garden Size</Text>
        <Text style={[styles.headerValue, { color: colors.primary }]}>
          {totalPlants} {totalPlants === 1 ? 'Plant' : 'Plants'}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Stats Grid Row */}
      <View style={styles.row}>
        {/* Care Streak */}
        <View style={styles.statContainer}>
          <View style={[styles.iconBg, { backgroundColor: '#FEF3C7' }]}>
            <Feather name="zap" size={18} color="#D97706" />
          </View>
          <View style={styles.statTextContainer}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Care Streak</Text>
            <Text style={[styles.statValue, { color: colors.textPrimary }]}>
              {careStreak} Days 🔥
            </Text>
          </View>
        </View>

        <View style={[styles.verticalDivider, { backgroundColor: colors.border }]} />

        {/* Needs Water Action */}
        <View style={styles.statContainer}>
          <View style={[styles.iconBg, { backgroundColor: actionRequiredCount > 0 ? '#FEE2E2' : '#D1FAE5' }]}>
            <Feather 
              name={actionRequiredCount > 0 ? "droplet" : "check"} 
              size={18} 
              color={actionRequiredCount > 0 ? "#DC2626" : "#059669"} 
            />
          </View>
          <View style={styles.statTextContainer}>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Attention</Text>
            <Text style={[styles.statValue, { color: actionRequiredCount > 0 ? '#DC2626' : '#059669' }]}>
              {actionRequiredCount > 0 ? `${actionRequiredCount} Need Care` : 'All Healthy'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    marginVertical: 12,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.75,
    marginBottom: 4,
  },
  headerValue: {
    fontSize: 30,
    fontWeight: '900',
  },
  divider: {
    height: 1,
    width: '100%',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  statTextContainer: {
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '750',
  },
  verticalDivider: {
    width: 1,
    height: 32,
    marginHorizontal: 12,
  },
});

export default PlantSummaryCard;
