import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator
} from 'react-native';
import { tasksAPI, usersAPI } from '../services/api';
import { colors, spacing, radius, STATUS_CONFIG, PRIORITY_CONFIG } from '../utils/theme';
import { useAuth } from '../context/AuthContext';

const OptionPicker = ({ label, options, selected, onSelect, getColor }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.optionRow}>
      {options.map((opt) => {
        const color = getColor ? getColor(opt) : null;
        return (
          <TouchableOpacity
            key={opt}
            style={[styles.optionChip, selected === opt && styles.optionChipActive,
              selected === opt && color && { borderColor: color, backgroundColor: `${color}20` }]}
            onPress={() => onSelect(opt)}
          >
            <Text style={[styles.optionText, selected === opt && { color: color || colors.primary }]}>
              {opt.charAt(0).toUpperCase() + opt.slice(1).replace('-', ' ')}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const CreateTaskScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('medium');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tags, setTags] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await usersAPI.getAll();
      setUsers(res.data.users);
    } catch (err) {
      Alert.alert('Error', 'Could not load users list.');
    } finally {
      setUsersLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Missing Field', 'Task title is required.');
      return;
    }
    if (!assignedTo) {
      Alert.alert('Missing Field', 'Please assign this task to a user.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        assignedTo,
        dueDate: dueDate || undefined,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      };
      await tasksAPI.create(payload);
      Alert.alert('Success', 'Task created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>Create Task</Text>

        {/* Title */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="What needs to be done?"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Add more details..."
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Status */}
        <OptionPicker
          label="Status"
          options={['pending', 'in-progress', 'completed']}
          selected={status}
          onSelect={setStatus}
          getColor={(opt) => STATUS_CONFIG[opt]?.color}
        />

        {/* Priority */}
        <OptionPicker
          label="Priority"
          options={['low', 'medium', 'high']}
          selected={priority}
          onSelect={setPriority}
          getColor={(opt) => PRIORITY_CONFIG[opt]?.color}
        />

        {/* Assign to user */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Assign To *</Text>
          {usersLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : users.length === 0 ? (
            <Text style={styles.noUsers}>No users available.</Text>
          ) : (
            <View style={styles.usersGrid}>
              {users.map((u) => (
                <TouchableOpacity
                  key={u._id}
                  style={[styles.userChip, assignedTo === u._id && styles.userChipActive]}
                  onPress={() => setAssignedTo(u._id)}
                >
                  <View style={styles.userAvatar}>
                    <Text style={styles.userAvatarText}>{u.name[0].toUpperCase()}</Text>
                  </View>
                  <View>
                    <Text style={[styles.userName, assignedTo === u._id && styles.userNameActive]}>
                      {u.name}
                    </Text>
                    <Text style={styles.userRole}>{u.role === 'admin' ? '👑 Admin' : '👤 User'}</Text>
                  </View>
                  {assignedTo === u._id && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Due Date */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Due Date (optional)</Text>
          <TextInput
            style={styles.input}
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {/* Tags */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tags (comma separated)</Text>
          <TextInput
            style={styles.input}
            value={tags}
            onChangeText={setTags}
            placeholder="design, frontend, urgent"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.btnDisabled]}
          onPress={handleCreate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.submitText}>Create Task ✓</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingTop: 56, paddingBottom: spacing.xxl },
  back: { marginBottom: spacing.sm },
  backText: { color: colors.error, fontSize: 15, fontWeight: '600' },
  pageTitle: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5, marginBottom: spacing.xl },
  inputGroup: { marginBottom: spacing.lg },
  label: { fontSize: 13, color: colors.textSecondary, marginBottom: 8, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 14,
    color: colors.textPrimary, fontSize: 15,
    borderWidth: 1, borderColor: colors.border,
  },
  textArea: { height: 100, paddingTop: 14 },
  optionRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  optionChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.full,
    backgroundColor: colors.bgCard, borderWidth: 2, borderColor: colors.border,
  },
  optionChipActive: { borderColor: colors.primary },
  optionText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  usersGrid: { gap: spacing.sm },
  userChip: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.bgCard, borderRadius: radius.md, padding: spacing.md,
    borderWidth: 2, borderColor: colors.border,
  },
  userChipActive: { borderColor: colors.primary, backgroundColor: 'rgba(108,99,255,0.1)' },
  userAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
  },
  userAvatarText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  userName: { color: colors.textPrimary, fontWeight: '600', fontSize: 14 },
  userNameActive: { color: colors.primary },
  userRole: { color: colors.textMuted, fontSize: 11, marginTop: 1 },
  checkmark: { marginLeft: 'auto', color: colors.primary, fontSize: 18, fontWeight: '700' },
  noUsers: { color: colors.textMuted, fontSize: 14 },
  submitBtn: {
    backgroundColor: colors.primary, borderRadius: radius.md,
    paddingVertical: 16, alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  submitText: { color: colors.white, fontSize: 16, fontWeight: '700' },
});

export default CreateTaskScreen;
