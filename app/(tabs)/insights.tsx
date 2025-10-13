import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const categories = [
  { name: 'Study', icon: '📚', color: '#5BA3F5' },
  { name: 'Training', icon: '💪', color: '#FF6B7A' },
  { name: 'Work', icon: '💼', color: '#4ACF7C' },
  { name: 'Habit', icon: '⭐', color: '#FFB84D' },
  { name: 'Health', icon: '🏥', color: '#B794F6' },
  { name: 'Personal', icon: '👤', color: '#63B3ED' },
  { name: 'Finance', icon: '💰', color: '#48BB78' },
  { name: 'Other', icon: '📌', color: '#A0AEC0' },
];

export default function InsightsScreen() {
  const [tasks, setTasks] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem('tasks');
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      loadTasks();
      setRefreshing(false);
    }, 800);
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const categoryStats = categories
      .map((cat) => ({
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        count: tasks.filter((t) => t.category === cat.name).length,
        completed: tasks.filter((t) => t.category === cat.name && t.completed).length,
      }))
      .filter((cat) => cat.count > 0);

    return { total, completed, pending, completionRate, categoryStats };
  }, [tasks]);

  // ✅ Proper Circular Progress (using react-native-svg)
  const CircularProgress = ({ percentage, size = 120, color = '#10B981' }) => {
    const strokeWidth = 10;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (circumference * percentage) / 100;

    return (
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            stroke="#334155"
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          <Circle
            stroke={color}
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </Svg>
        <View style={{ position: 'absolute' }}>
          <Text style={styles.circularProgressText}>{percentage}%</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      <View style={styles.header}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>Track your progress and achievements</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#10B981"
            colors={['#10B981']}
          />
        }
      >
        {/* 🟢 Completion Card */}
        <View style={styles.completionCard}>
          <Text style={styles.sectionTitle}>Overall Progress</Text>
          <View style={styles.completionContent}>
            <CircularProgress percentage={stats.completionRate} />
            <View style={styles.completionStats}>
              <View style={styles.completionStatItem}>
                <Text style={styles.completionStatValue}>{stats.completed}</Text>
                <Text style={styles.completionStatLabel}>Completed</Text>
              </View>
              <View style={styles.completionStatDivider} />
              <View style={styles.completionStatItem}>
                <Text style={[styles.completionStatValue, { color: '#FACC15' }]}>
                  {stats.pending}
                </Text>
                <Text style={styles.completionStatLabel}>Pending</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 🧩 Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#10B981' }]}>
            <Ionicons name="checkmark-done-circle" size={32} color="#FFFFFF" />
            <Text style={styles.statCardValue}>{stats.completed}</Text>
            <Text style={styles.statCardLabel}>Tasks Done</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#FACC15' }]}>
            <Ionicons name="time" size={32} color="#FFFFFF" />
            <Text style={styles.statCardValue}>{stats.pending}</Text>
            <Text style={styles.statCardLabel}>Pending</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#3B82F6' }]}>
            <Ionicons name="list" size={32} color="#FFFFFF" />
            <Text style={styles.statCardValue}>{stats.total}</Text>
            <Text style={styles.statCardLabel}>Total Tasks</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#A855F7' }]}>
            <Ionicons name="trending-up" size={32} color="#FFFFFF" />
            <Text style={styles.statCardValue}>{stats.completionRate}%</Text>
            <Text style={styles.statCardLabel}>Success Rate</Text>
          </View>
        </View>

        {/* 📊 Category Breakdown */}
        {stats.categoryStats.length > 0 && (
          <View style={styles.categorySection}>
            <Text style={styles.sectionTitle}>Category Breakdown</Text>
            {stats.categoryStats.map((cat) => {
              const rate = cat.count > 0 ? Math.round((cat.completed / cat.count) * 100) : 0;
              return (
                <View key={cat.name} style={styles.categoryCard}>
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryLeft}>
                      <Text style={styles.categoryIcon}>{cat.icon}</Text>
                      <View>
                        <Text style={styles.categoryName}>{cat.name}</Text>
                        <Text style={styles.categoryCount}>
                          {cat.completed} of {cat.count} completed
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.categoryRate, { color: cat.color }]}>{rate}%</Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[styles.progressBarFill, { width: `${rate}%`, backgroundColor: cat.color }]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* 💤 Empty State */}
        {stats.total === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="analytics-outline" size={80} color="#334155" />
            <Text style={styles.emptyText}>No Data Yet</Text>
            <Text style={styles.emptySubtext}>Start adding tasks to see your insights</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: { fontSize: 32, fontWeight: '700', color: '#F8FAFC' },
  subtitle: { fontSize: 14, color: '#94A3B8', marginTop: 4 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 20 },
  completionCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  completionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  circularProgressText: { fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  completionStats: { flex: 1, marginLeft: 24, gap: 16 },
  completionStatItem: { alignItems: 'center' },
  completionStatValue: { fontSize: 30, fontWeight: '700', color: '#10B981' },
  completionStatLabel: { fontSize: 13, color: '#CBD5E1', marginTop: 4 },
  completionStatDivider: { height: 1, backgroundColor: '#334155' },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 24,
  },
  statCard: {
    width: (width - 52) / 2,
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
  },
  statCardValue: { fontSize: 28, fontWeight: '700', color: '#FFFFFF' },
  statCardLabel: { fontSize: 13, color: '#E2E8F0' },
  categorySection: { marginBottom: 20 },
  categoryCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  categoryIcon: { fontSize: 26 },
  categoryName: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  categoryCount: { fontSize: 13, color: '#94A3B8' },
  categoryRate: { fontSize: 20, fontWeight: '700' },
  progressBarBg: {
    height: 8,
    backgroundColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', borderRadius: 4 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 20, fontWeight: '700', color: '#94A3B8', marginTop: 16 },
  emptySubtext: { fontSize: 14, color: '#64748B', marginTop: 6 },
});
