import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, RefreshControl,
  TouchableOpacity, ActivityIndicator
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';
import { colors, spacing, radius, STATUS_CONFIG } from '../utils/theme';

const StatCard = ({ icon, label, value, color, bg }) => (
  <View style={[styles.statCard, { borderLeftColor: color }]}>
    <View style={[styles.statIcon, { backgroundColor: bg }]}>
      <Text style={styles.statEmoji}>{icon}</Text>
    </View>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const DashboardScreen = ({ navigation }) => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [statsRes, tasksRes] = await Promise.all([
        tasksAPI.getStats(),
        tasksAPI.getAll(),
      ]);
      setStats(statsRes.data.stats);
      setRecentTasks(tasksRes.data.tasks.slice(0, 5));
    } catch (err) {
      console.error('Dashboard fetch error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchData(); }, []));

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good day,</Text>
          <Text style={styles.userName}>{user?.name?.split(' ')[0]} 👋</Text>
        </View>
        <View style={[styles.roleBadge, isAdmin && styles.roleBadgeAdmin]}>
          <Text style={styles.roleBadgeText}>{isAdmin ? '👑 Admin' : '👤 User'}</Text>
        </View>
      </View>

      {/* Stats */}
      <Text style={styles.sectionTitle}>Overview</Text>
      <View style={styles.statsGrid}>
        <StatCard
          icon="📋" label="Total" value={stats?.total ?? 0}
          color={colors.primary} bg="rgba(108,99,255,0.15)"
        />
        <StatCard
          icon="⏳" label="Pending" value={stats?.pending ?? 0}
          color={colors.pending} bg={colors.pendingBg}
        />
        <StatCard
          icon="🔄" label="In Progress" value={stats?.['in-progress'] ?? 0}
          color={colors.inProgress} bg={colors.inProgressBg}
        />
        <StatCard
          icon="✅" label="Done" value={stats?.completed ?? 0}
          color={colors.completed} bg={colors.completedBg}
        />
      </View>

      {/* Progress Bar */}
      {stats?.total > 0 && (
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Completion Rate</Text>
            <Text style={styles.progressValue}>
              {Math.round(((stats?.completed ?? 0) / stats.total) * 100)}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${((stats?.completed ?? 0) / stats.total) * 100}%` },
              ]}
            />
          </View>
        </View>
      )}

      {/* Recent Tasks */}
      <View style={styles.recentHeader}>
        <Text style={styles.sectionTitle}>Recent Tasks</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Tasks')}>
          <Text style={styles.viewAll}>View all →</Text>
        </TouchableOpacity>
      </View>

      {recentTasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📭</Text>
          <Text style={styles.emptyText}>No tasks yet</Text>
        </View>
      ) : (
        recentTasks.map((task) => {
          const cfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
          return (
            <TouchableOpacity
              key={task._id}
              style={styles.taskCard}
              onPress={() => navigation.navigate('TaskDetail', { taskId: task._id })}
            >
              <View style={[styles.taskStatusDot, { backgroundColor: cfg.color }]} />
              <View style={styles.taskInfo}>
                <Text style={styles.taskTitle} numberOfLines={1}>{task.title}</Text>
                <Text style={styles.taskAssignee}>
                  {isAdmin ? `👤 ${task.assignedTo?.name}` : cfg.label}
                </Text>
              </View>
              <View style={[styles.taskBadge, { backgroundColor: cfg.bg }]}>
                <Text style={[styles.taskBadgeText, { color: cfg.color }]}>{cfg.icon}</Text>
              </View>
            </TouchableOpacity>
          );
        })
      )}

      {/* Admin shortcut */}
      {isAdmin && (
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => navigation.navigate('CreateTask')}
        >
          <Text style={styles.createBtnText}>＋ Create New Task</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingTop: 60 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.xl },
  greeting: { fontSize: 14, color: colors.textSecondary },
  userName: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 },
  roleBadge: {
    backgroundColor: 'rgba(144,144,176,0.15)', borderRadius: radius.full,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  roleBadgeAdmin: { backgroundColor: 'rgba(108,99,255,0.2)' },
  roleBadgeText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.md },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: colors.bgCard,
    borderRadius: radius.md, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border,
    borderLeftWidth: 3,
  },
  statIcon: { width: 36, height: 36, borderRadius: radius.sm, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm },
  statEmoji: { fontSize: 18 },
  statValue: { fontSize: 28, fontWeight: '800' },
  statLabel: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  progressContainer: {
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  progressLabel: { color: colors.textSecondary, fontSize: 13 },
  progressValue: { color: colors.completed, fontWeight: '700', fontSize: 13 },
  progressBar: { height: 8, backgroundColor: colors.bgInput, borderRadius: radius.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.completed, borderRadius: radius.full },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  viewAll: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: spacing.xl },
  emptyEmoji: { fontSize: 40, marginBottom: spacing.sm },
  emptyText: { color: colors.textMuted, fontSize: 15 },
  taskCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    padding: spacing.md, marginBottom: spacing.sm,
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  taskStatusDot: { width: 8, height: 8, borderRadius: 4, marginRight: spacing.md },
  taskInfo: { flex: 1 },
  taskTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  taskAssignee: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  taskBadge: { width: 32, height: 32, borderRadius: radius.sm, justifyContent: 'center', alignItems: 'center' },
  taskBadgeText: { fontSize: 16 },
  createBtn: {
    backgroundColor: colors.primary, borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center', marginTop: spacing.lg,
  },
  createBtnText: { color: colors.white, fontSize: 15, fontWeight: '700' },
});

export default DashboardScreen;
