import { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, Alert, Linking, ScrollView,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../src/hooks/useAuth";
import { WEBSITE_URL } from "../../src/lib/api";
import { colors, spacing, radius } from "../../src/lib/theme";
import CircuitBackground from "../../src/components/CircuitBackground";

const MENU_ITEMS = [
  { icon: "💳", label: "Billing & Subscription", color: "#6366f1", onPress: (url: string) => Linking.openURL(`${url}/billing`) },
  { icon: "🌐", label: "Open Full Website",       color: "#0ea5e9", onPress: (url: string) => Linking.openURL(`${url}/vault`) },
  { icon: "💬", label: "Send Feedback",            color: "#22c55e", onPress: (url: string) => Linking.openURL(`${url}/feedback`) },
  { icon: "📤", label: "Share VidLink Vault",      color: "#f59e0b", onPress: () => {} },
];

export default function ProfileScreen() {
  const { user, logout, isAuthenticated, loading } = useAuth();

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: async () => { await logout(); router.replace("/login"); } },
    ]);
  };

  if (!isAuthenticated && !loading) { router.replace("/login"); return null; }

  const initials = (user?.name || "?").split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <View style={styles.root}>
      <CircuitBackground />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Avatar section */}
        <View style={styles.avatarSection}>
          {/* Glow rings */}
          <View style={styles.ring3} />
          <View style={styles.ring2} />
          <View style={styles.ring1} />
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.userName}>{user?.name || "User"}</Text>
          <Text style={styles.userEmail}>{user?.email || ""}</Text>
          <View style={styles.planBadge}>
            <Text style={styles.planBadgeText}>
              {user?.role === "admin" ? "⚡ Admin" : "✦ Basic Plan"}
            </Text>
          </View>
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          {[
            { label: "Links",      value: "—", icon: "🔗" },
            { label: "Categories", value: "—", icon: "🗂" },
            { label: "Queue",      value: "—", icon: "⏰" },
            { label: "Favorites",  value: "—", icon: "♥" },
          ].map((stat, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Menu items */}
        <View style={styles.menuSection}>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={i}
              style={styles.menuRow}
              onPress={() => item.onPress(WEBSITE_URL)}
              activeOpacity={0.8}
            >
              <View style={[styles.menuIconBox, { backgroundColor: item.color + "22", borderColor: item.color + "44" }]}>
                <Text style={styles.menuEmoji}>{item.icon}</Text>
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Share tip */}
        <View style={styles.tipCard}>
          <Text style={styles.tipTitle}>💡 Share from any app</Text>
          <Text style={styles.tipText}>
            While watching a video in YouTube, Rumble, or any browser, tap{" "}
            <Text style={{ fontWeight: "700" }}>Share</Text> and select{" "}
            <Text style={{ color: colors.primary, fontWeight: "700" }}>VidLink Vault</Text> to save it instantly.
          </Text>
        </View>

        {/* App info */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={[styles.infoRow, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={styles.infoLabel}>Connected to</Text>
            <Text style={styles.infoValue} numberOfLines={1}>vidlinkvault.manus.space</Text>
          </View>
        </View>

        {/* Sign out */}
        <TouchableOpacity style={styles.signOutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const RING = {
  position: "absolute" as const,
  borderRadius: 9999,
  borderWidth: 1,
  alignSelf: "center" as const,
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 80 },

  // Avatar
  avatarSection: { alignItems: "center", paddingTop: 60, paddingBottom: spacing.xl, position: "relative" },
  ring3: { ...RING, width: 150, height: 150, borderColor: "rgba(0,210,255,0.05)", top: 40 },
  ring2: { ...RING, width: 116, height: 116, borderColor: "rgba(0,210,255,0.10)", top: 57 },
  ring1: { ...RING, width: 86, height: 86, borderColor: "rgba(0,210,255,0.22)", top: 72 },
  avatarCircle: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: "rgba(0,210,255,0.12)",
    borderWidth: 2, borderColor: "rgba(0,210,255,0.5)",
    alignItems: "center", justifyContent: "center",
    marginBottom: spacing.md,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 16,
    elevation: 8,
  },
  avatarText: { fontSize: 26, fontWeight: "900", color: colors.primary, letterSpacing: 2 },
  userName: { fontSize: 18, fontWeight: "800", color: "#fff", letterSpacing: 0.5, marginBottom: 4 },
  userEmail: { fontSize: 12, color: colors.textSecondary, marginBottom: spacing.sm },
  planBadge: {
    backgroundColor: colors.primaryMuted, borderRadius: radius.full,
    paddingHorizontal: 12, paddingVertical: 4,
    borderWidth: 1, borderColor: colors.primaryBorder,
  },
  planBadgeText: { fontSize: 11, fontWeight: "700", color: colors.primary, letterSpacing: 0.5 },

  // Stats
  statsGrid: {
    flexDirection: "row", flexWrap: "wrap", gap: spacing.sm,
    paddingHorizontal: spacing.lg, marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1, minWidth: "44%",
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, alignItems: "center", gap: 4,
  },
  statIcon: { fontSize: 18 },
  statValue: { fontSize: 22, fontWeight: "900", color: colors.primary },
  statLabel: { fontSize: 10, fontWeight: "600", color: colors.textMuted, letterSpacing: 1, textTransform: "uppercase" },

  // Menu
  menuSection: {
    marginHorizontal: spacing.lg, marginBottom: spacing.lg,
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, overflow: "hidden",
  },
  menuRow: {
    flexDirection: "row", alignItems: "center", gap: spacing.md,
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  menuIconBox: {
    width: 36, height: 36, borderRadius: radius.sm,
    alignItems: "center", justifyContent: "center",
    borderWidth: 1,
  },
  menuEmoji: { fontSize: 18 },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: "600", color: colors.text },
  menuArrow: { fontSize: 20, color: colors.textMuted },

  // Tip
  tipCard: {
    marginHorizontal: spacing.lg, marginBottom: spacing.lg,
    backgroundColor: colors.primaryDim ?? "rgba(0,210,255,0.05)",
    borderRadius: radius.lg, padding: spacing.md,
    borderWidth: 1, borderColor: colors.primaryBorder, gap: spacing.sm,
  },
  tipTitle: { fontSize: 13, fontWeight: "700", color: colors.primary },
  tipText: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },

  // Info
  infoCard: {
    marginHorizontal: spacing.lg, marginBottom: spacing.lg,
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, overflow: "hidden",
  },
  infoRow: { flexDirection: "row", justifyContent: "space-between", padding: spacing.md },
  infoLabel: { fontSize: 12, color: colors.textSecondary },
  infoValue: { fontSize: 12, color: colors.text, flex: 1, textAlign: "right" },

  // Sign out
  signOutBtn: {
    marginHorizontal: spacing.lg, marginBottom: spacing.xl,
    borderRadius: radius.full, paddingVertical: 13, alignItems: "center",
    borderWidth: 1, borderColor: "rgba(239,68,68,0.4)",
    backgroundColor: "rgba(239,68,68,0.08)",
  },
  signOutText: { color: colors.error, fontWeight: "800", fontSize: 14, letterSpacing: 0.5 },
});
