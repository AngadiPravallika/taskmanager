import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, RefreshControl, ActivityIndicator, Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { tasksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius, STATUS_CONFIG, PRIORITY_CONFIG } from '../utils/theme';

const STATUS_FILTERS = ['all', 'pending', 'in-progress', 'completed'];
const PRIORITY_FILTERS = ['all', 'high', 'medium', 'low'];

const TaskCard = ({ task, onPress, isAdmin }) => {
  const statusCfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
  const priorityCfg = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(task)}>
      <View style={styles.cardHeader}>
        <View style={[styles.priorityDot, { backgroundColor: priorityCfg.color }]} />
        <Text style={styles.cardTitle} numberOfLines={1}>{task.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
          <Text style={[styles.statusText, { color: statusCfg.color }]}>
            {statusCfg.icon} {statusCfg.label}
          </Text>
        </View>
      </View>

      {task.description ? (
        <Text style={styles.cardDesc} numberOfLines={2}>{task.description}</Text>
      ) : null}

      <View style={styles.cardFooter}>
        {isAdmin && task.assignedTo && (
          <View style={styles.assignee}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{task.assignedTo.name?.[0]?.toUpperCase()}</Text>
            </View>
            <Text style={styles.assigneeName}>{task.assignedTo.name}</Text>
          </View>
        )}
        <View style={[styles.priorityBadge, { backgroundColor: priorityCfg.bg }]}>
          <Text style={[styles.priorityText, { color: priorityCfg.color }]}>
            {priorityCfg.label}
          </Text>
        </View>
        {task.dueDate && (
          <Text style={styles.dueDate}>
            📅 {new Date(task.dueDate).toLocaleDateString()}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const TaskListScreen = ({ navigation }) => {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const fetchTasks = async () => {
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (priorityFilter !== 'all') params.priority = priorityFilter;
      if (search.trim()) params.search = search.trim();

      const res = await tasksAPI.getAll(params);
      setTasks(res.data.tasks);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => {
    setLoading(true);
    fetchTasks();
  }, [statusFilter, priorityFilter]));

  const handleSearch = () => fetchTasks();

  const onRefresh = () => { setRefreshing(true); fetchTasks(); };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>📭</Text>
      <Text style={styles.emptyTitle}>No tasks found</Text>
      <Text style={styles.emptySubtitle}>
        {isAdmin ? 'Create a task to get started.' : 'No tasks assigned to you yet.'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tasks</Text>
        {isAdmin && (
          <TouchableOpacity
            style={styles.createBtn}
            onPress={() => navigation.navigate('CreateTask')}
          >
            <Text style={styles.createBtnText}>＋ New</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search tasks..."
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Text style={styles.searchBtnText}>🔍</Text>
        </TouchableOpacity>
      </View>

      {/* Status Filter */}
      <View style={styles.filterRow}>
        {STATUS_FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, statusFilter === f && styles.filterChipActive]}
            onPress={() => setStatusFilter(f)}
          >
            <Text style={[styles.filterChipText, statusFilter === f && styles.filterChipTextActive]}>
              {f === 'all' ? 'All' : STATUS_CONFIG[f]?.label || f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Priority Filter */}
      <View style={styles.filterRow}>
        {PRIORITY_FILTERS.map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.filterChip, priorityFilter === p && styles.filterChipPriority]}
            onPress={() => setPriorityFilter(p)}
          >
            <Text style={[styles.filterChipText, priorityFilter === p && styles.filterChipTextActive]}>
              {p === 'all' ? 'All Priority' : PRIORITY_CONFIG[p]?.label || p}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Task Count */}
      <Text style={styles.taskCount}>{tasks.length} task{tasks.length !== 1 ? 's' : ''}</Text>

      {/* List */}
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              isAdmin={isAdmin}
              onPress={(t) => navigation.navigate('TaskDetail', { taskId: t._id })}
            />
          )}
          ListEmptyComponent={renderEmpty}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          contentContainerStyle={[styles.list, tasks.length === 0 && styles.listEmpty]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingTop: 56, paddingBottom: spacing.sm,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 },
  createBtn: {
    backgroundColor: colors.primary, borderRadius: radius.full,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  createBtnText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  searchRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.sm, marginBottom: spacing.sm },
  searchInput: {
    flex: 1, backgroundColor: colors.bgCard, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 12,
    color: colors.textPrimary, fontSize: 15,
    borderWidth: 1, borderColor: colors.border,
  },
  searchBtn: {
    backgroundColor: colors.bgCard, borderRadius: radius.md, padding: 12,
    borderWidth: 1, borderColor: colors.border, justifyContent: 'center', alignItems: 'center',
  },
  searchBtnText: { fontSize: 18 },
  filterRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.xs, marginBottom: spacing.xs },
  filterChip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full,
    backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border,
  },
  filterChipActive: { backgroundColor: 'rgba(108,99,255,0.2)', borderColor: colors.primary },
  filterChipPriority: { backgroundColor: 'rgba(108,99,255,0.2)', borderColor: colors.primary },
  filterChipText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  filterChipTextActive: { color: colors.primary },
  taskCount: { paddingHorizontal: spacing.lg, color: colors.textMuted, fontSize: 12, marginBottom: spacing.sm },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  listEmpty: { flexGrow: 1 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.full },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardDesc: { color: colors.textSecondary, fontSize: 13, lineHeight: 18, marginBottom: spacing.sm },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  assignee: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  avatar: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  assigneeName: { color: colors.textMuted, fontSize: 12 },
  priorityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  priorityText: { fontSize: 11, fontWeight: '700' },
  dueDate: { color: colors.textMuted, fontSize: 11 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl },
  emptyEmoji: { fontSize: 56, marginBottom: spacing.md },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.xs },
  emptySubtitle: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
});

export default TaskListScreen;
