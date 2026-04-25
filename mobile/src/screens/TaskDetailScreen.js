import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator, Modal
} from 'react-native';
import { tasksAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius, STATUS_CONFIG, PRIORITY_CONFIG } from '../utils/theme';

const StatusPicker = ({ visible, current, onSelect, onClose }) => (
  <Modal visible={visible} transparent animationType="fade">
    <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
      <View style={styles.modalSheet}>
        <Text style={styles.modalTitle}>Update Status</Text>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <TouchableOpacity
            key={key}
            style={[styles.statusOption, current === key && styles.statusOptionActive]}
            onPress={() => onSelect(key)}
          >
            <View style={[styles.statusOptionDot, { backgroundColor: cfg.color }]} />
            <Text style={[styles.statusOptionText, current === key && { color: cfg.color }]}>
              {cfg.icon} {cfg.label}
            </Text>
            {current === key && <Text style={styles.checkmark}>✓</Text>}
          </TouchableOpacity>
        ))}
      </View>
    </TouchableOpacity>
  </Modal>
);

const TaskDetailScreen = ({ route, navigation }) => {
  const { taskId } = route.params;
  const { isAdmin } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  const fetchTask = async () => {
    try {
      const res = await tasksAPI.getById(taskId);
      setTask(res.data.task);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Could not load task.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setShowStatusPicker(false);
    if (newStatus === task.status) return;
    setUpdating(true);
    try {
      const res = await tasksAPI.update(taskId, { status: newStatus });
      setTask(res.data.task);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive', onPress: async () => {
            try {
              await tasksAPI.delete(taskId);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Error', err.response?.data?.message || 'Failed to delete task.');
            }
          }
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!task) return null;

  const statusCfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
  const priorityCfg = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Back button */}
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {/* Status & Priority row */}
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: statusCfg.bg }]}>
            <Text style={[styles.badgeText, { color: statusCfg.color }]}>
              {statusCfg.icon} {statusCfg.label}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: priorityCfg.bg }]}>
            <Text style={[styles.badgeText, { color: priorityCfg.color }]}>
              ⚡ {priorityCfg.label} Priority
            </Text>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>{task.title}</Text>

        {/* Description */}
        {task.description ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.description}>{task.description}</Text>
          </View>
        ) : null}

        {/* Meta info */}
        <View style={styles.metaCard}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Assigned To</Text>
            <View style={styles.assigneeRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {task.assignedTo?.name?.[0]?.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.metaValue}>{task.assignedTo?.name}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Created By</Text>
            <Text style={styles.metaValue}>{task.createdBy?.name}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Created</Text>
            <Text style={styles.metaValue}>
              {new Date(task.createdAt).toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric'
              })}
            </Text>
          </View>
          {task.dueDate && (
            <>
              <View style={styles.divider} />
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Due Date</Text>
                <Text style={[styles.metaValue, styles.dueDateValue]}>
                  📅 {new Date(task.dueDate).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'short', day: 'numeric'
                  })}
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Tags */}
        {task.tags?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Tags</Text>
            <View style={styles.tagsRow}>
              {task.tags.map((tag, i) => (
                <View key={i} style={styles.tag}>
                  <Text style={styles.tagText}># {tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.statusBtn, updating && styles.btnDisabled]}
            onPress={() => setShowStatusPicker(true)}
            disabled={updating}
          >
            {updating ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.actionBtnText}>🔄 Update Status</Text>
            )}
          </TouchableOpacity>

          {isAdmin && (
            <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={handleDelete}>
              <Text style={styles.deleteText}>🗑️ Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      <StatusPicker
        visible={showStatusPicker}
        current={task.status}
        onSelect={handleStatusChange}
        onClose={() => setShowStatusPicker(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingTop: 56, paddingBottom: spacing.xxl },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  back: { marginBottom: spacing.lg },
  backText: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  badgeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full },
  badgeText: { fontSize: 12, fontWeight: '700' },
  title: { fontSize: 24, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5, marginBottom: spacing.lg },
  section: { marginBottom: spacing.lg },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.xs },
  description: { color: colors.textSecondary, fontSize: 15, lineHeight: 22 },
  metaCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm },
  metaLabel: { color: colors.textMuted, fontSize: 13 },
  metaValue: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.divider },
  assigneeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  dueDateValue: { color: colors.pending },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  tag: {
    backgroundColor: 'rgba(108,99,255,0.15)', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: radius.full,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
  },
  tagText: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  actions: { gap: spacing.sm },
  actionBtn: {
    borderRadius: radius.md, paddingVertical: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  statusBtn: { backgroundColor: colors.primary },
  deleteBtn: {
    backgroundColor: 'transparent', borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.4)',
  },
  actionBtnText: { color: colors.white, fontSize: 15, fontWeight: '700' },
  deleteText: { color: colors.error, fontSize: 15, fontWeight: '700' },
  btnDisabled: { opacity: 0.6 },
  modalOverlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.bgCard, borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl, padding: spacing.lg, paddingBottom: 40,
    borderWidth: 1, borderColor: colors.border,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.md },
  statusOption: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingVertical: spacing.md, paddingHorizontal: spacing.sm,
    borderRadius: radius.md, marginBottom: spacing.xs,
  },
  statusOptionActive: { backgroundColor: colors.bgInput },
  statusOptionDot: { width: 10, height: 10, borderRadius: 5 },
  statusOptionText: { flex: 1, color: colors.textSecondary, fontSize: 15, fontWeight: '600' },
  checkmark: { color: colors.primary, fontSize: 18, fontWeight: '700' },
});

export default TaskDetailScreen;
