import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Switch, TextInput
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, radius } from '../utils/theme';

const ProfileScreen = () => {
  const { user, logout, isAdmin } = useAuth();
  const [showAbout, setShowAbout] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  const menuItems = [
    {
      group: 'Account',
      items: [
        { icon: '👤', label: 'Name', value: user?.name },
        { icon: '📧', label: 'Email', value: user?.email },
        {
          icon: '🎭', label: 'Role',
          value: isAdmin ? '👑 Administrator' : '👤 User',
        },
      ],
    },
    {
      group: 'App',
      items: [
        { icon: 'ℹ️', label: 'Version', value: '1.0.0', onPress: () => setShowAbout(!showAbout) },
      ],
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatarCircle, isAdmin && styles.avatarAdmin]}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <View style={[styles.roleBadge, isAdmin && styles.roleBadgeAdmin]}>
          <Text style={styles.roleBadgeText}>{isAdmin ? '👑 Admin' : '👤 User'}</Text>
        </View>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Info Cards */}
      {menuItems.map((group) => (
        <View key={group.group} style={styles.section}>
          <Text style={styles.groupLabel}>{group.group}</Text>
          <View style={styles.card}>
            {group.items.map((item, i) => (
              <React.Fragment key={item.label}>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={item.onPress}
                  disabled={!item.onPress}
                  activeOpacity={item.onPress ? 0.7 : 1}
                >
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    {item.value && <Text style={styles.menuValue}>{item.value}</Text>}
                  </View>
                  {item.onPress && <Text style={styles.menuArrow}>›</Text>}
                </TouchableOpacity>
                {i < group.items.length - 1 && <View style={styles.divider} />}
              </React.Fragment>
            ))}
          </View>
        </View>
      ))}

      {/* About */}
      {showAbout && (
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>TaskFlow</Text>
          <Text style={styles.aboutText}>
            A full-stack task management app with role-based access control.
            Built with React Native (Expo) + Node.js + MongoDB.
          </Text>
          <Text style={styles.aboutText}>
            Admin users can create, assign, and manage tasks.
            Regular users can view and update status of assigned tasks.
          </Text>
        </View>
      )}

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 Log Out</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>TaskFlow v1.0.0 · Built with ❤️</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingTop: 56, paddingBottom: spacing.xxl },
  avatarSection: { alignItems: 'center', marginBottom: spacing.xl },
  avatarCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: colors.primary, justifyContent: 'center',
    alignItems: 'center', marginBottom: spacing.md,
    borderWidth: 3, borderColor: 'rgba(108,99,255,0.4)',
  },
  avatarAdmin: { borderColor: '#FFD700', borderWidth: 3 },
  avatarText: { color: colors.white, fontSize: 38, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.3 },
  roleBadge: {
    backgroundColor: 'rgba(144,144,176,0.2)', borderRadius: radius.full,
    paddingHorizontal: 14, paddingVertical: 5, marginTop: spacing.xs,
  },
  roleBadgeAdmin: { backgroundColor: 'rgba(255,215,0,0.15)' },
  roleBadgeText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  email: { color: colors.textMuted, fontSize: 14, marginTop: 4 },
  section: { marginBottom: spacing.lg },
  groupLabel: { fontSize: 12, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm },
  card: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md },
  menuIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  menuContent: { flex: 1 },
  menuLabel: { color: colors.textSecondary, fontSize: 13 },
  menuValue: { color: colors.textPrimary, fontWeight: '600', fontSize: 15, marginTop: 1 },
  menuArrow: { color: colors.textMuted, fontSize: 22 },
  divider: { height: 1, backgroundColor: colors.divider, marginLeft: 60 },
  aboutCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  aboutTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm },
  aboutText: { color: colors.textSecondary, fontSize: 13, lineHeight: 20, marginBottom: spacing.sm },
  logoutBtn: {
    backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)',
    marginBottom: spacing.lg,
  },
  logoutText: { color: colors.error, fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center', color: colors.textMuted, fontSize: 12 },
});

export default ProfileScreen;
