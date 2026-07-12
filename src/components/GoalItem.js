import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const CATEGORY_ICONS = {
  'Education': { name: 'book-open', color: '#8B5CF6', bg: '#EDE9FE' },
  'Travel': { name: 'compass', color: '#10B981', bg: '#D1FAE5' },
  'Vehicle': { name: 'truck', color: '#F59E0B', bg: '#FEF3C7' },
  'Emergency Fund': { name: 'shield', color: '#EF4444', bg: '#FEE2E2' },
  'Home': { name: 'home', color: '#3B82F6', bg: '#DBEAFE' },
  'Personal': { name: 'user', color: '#EC4899', bg: '#FCE7F3' },
  'Other': { name: 'grid', color: '#6B7280', bg: '#F3F4F6' }
};

const GoalItem = ({ item, onPress }) => {
  const { colors } = useTheme();

  const categoryInfo = CATEGORY_ICONS[item.category] || CATEGORY_ICONS['Other'];
  
  // Calculate progress percentage
  const percentage = item.targetAmount > 0 
    ? Math.min(100, Math.round((item.savedAmount / item.targetAmount) * 100)) 
    : 0;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const options = { month: 'short', day: 'numeric', year: 'numeric' };
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', options);
    } catch (e) {
      return dateStr;
    }
  };

  const isCompleted = item.status === 'completed' || percentage >= 100;

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.topRow}>
        <View style={styles.leftSection}>
          {/* Category Icon */}
          <View style={[styles.iconContainer, { backgroundColor: categoryInfo.bg }]}>
            <Feather name={categoryInfo.name} size={18} color={categoryInfo.color} />
          </View>

          {/* Goal Title */}
          <View style={styles.textContainer}>
            <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={styles.subRow}>
              <Text style={[styles.categoryText, { color: colors.textSecondary }]}>
                {item.category}
              </Text>
              <Text style={[styles.dot, { color: colors.textSecondary }]}>•</Text>
              <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                by {formatDate(item.targetDate)}
              </Text>
            </View>
          </View>
        </View>

        {/* Status Indicator */}
        <View style={styles.rightSection}>
          {isCompleted ? (
            <View style={[styles.badge, { backgroundColor: colors.income + '15' }]}>
              <Feather name="check" size={12} color={colors.income} />
              <Text style={[styles.badgeText, { color: colors.income }]}>Completed</Text>
            </View>
          ) : (
            <Text style={[styles.percentageText, { color: colors.primary }]}>{percentage}%</Text>
          )}
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressSection}>
        <View style={[styles.progressBarBg, { backgroundColor: colors.inputBackground }]}>
          <View style={[
            styles.progressBarFill, 
            { 
              width: `${percentage}%`, 
              backgroundColor: isCompleted ? colors.income : colors.primary 
            }
          ]} />
        </View>
      </View>

      {/* Goal Amounts */}
      <View style={styles.bottomRow}>
        <Text style={[styles.savedText, { color: colors.textPrimary }]}>
          Rs. {item.savedAmount.toLocaleString()} <Text style={{ color: colors.textSecondary, fontWeight: '500' }}>saved</Text>
        </Text>
        <Text style={[styles.targetText, { color: colors.textSecondary }]}>
          Target: Rs. {item.targetAmount.toLocaleString()}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dot: {
    fontSize: 10,
    marginHorizontal: 6,
  },
  dateText: {
    fontSize: 12,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '800',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 4,
  },
  progressSection: {
    width: '100%',
    marginBottom: 10,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  savedText: {
    fontSize: 13,
    fontWeight: '700',
  },
  targetText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default GoalItem;
