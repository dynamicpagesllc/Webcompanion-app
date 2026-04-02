import { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Linking, ScrollView, Image,
} from "react-native";
import * as WebBrowser from "expo-web-browser";
import { router } from "expo-router";
import { getLoginUrl, saveSession } from "../src/lib/auth";
import { WEBSITE_URL } from "../src/lib/api";
import { colors, spacing, radius, typography } from "../src/lib/theme";
import CircuitBackground from "../src/components/CircuitBackground";

WebBrowser.maybeCompleteAuthSession();

const FEATURES = [
  { icon: "📺", text: "Save links from YouTube, Rumble, Facebook & more" },
  { icon: "🗂️", text: "Organize with categories and subcategories" },
  { icon: "⏰", text: "Build a Watch Later queue" },
  { icon: "🔀", text: "Shuffle Mode — discover your saved content randomly" },
];

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const loginUrl = getLoginUrl();
      const result = await WebBrowser.openAuthSessionAsync(loginUrl, "vidlinkvault://auth-callback");
      if (result.type === "success" || result.type === "dismiss") {
        await attemptSessionCapture();
      }
    } catch {
      Alert.alert("Login Failed", "Could not open the login page. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const attemptSessionCapture = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${WEBSITE_URL}/api/trpc/auth.me?batch=1&input=%7B%220%22%3A%7B%22json%22%3Anull%7D%7D`,
        { credentials: "include" }
      );
      if (response.ok) {
        const data = await response.json();
        const user = data?.[0]?.result?.data?.json;
        if (user?.id) {
          const setCookie = response.headers.get("set-cookie");
          if (setCookie) {
            const cookieMatch = setCookie.match(/app_session_id=([^;]+)/);
            if (cookieMatch) {
              await saveSession(`app_session_id=${cookieMatch[1]}`);
              router.replace("/(tabs)/vault");
              return;
            }
          }
          router.replace("/(tabs)/vault");
          return;
        }
      }
    } catch { /* fall through */ }

    Alert.alert(
      "Complete Sign In",
      "Please sign in on the website, then return to this app and tap 'I've Signed In'.",
      [
        { text: "Open Website", onPress: () => Linking.openURL(`${WEBSITE_URL}/vault`) },
        { text: "I've Signed In", onPress: () => checkWebsiteSession() },
        { text: "Cancel", style: "cancel" },
      ]
    );
    setLoading(false);
  };

  const checkWebsiteSession = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${WEBSITE_URL}/api/trpc/auth.me?batch=1&input=%7B%220%22%3A%7B%22json%22%3Anull%7D%7D`,
        { credentials: "include" }
      );
      if (response.ok) {
        const data = await response.json();
        const user = data?.[0]?.result?.data?.json;
        if (user?.id) { router.replace("/(tabs)/vault"); return; }
      }
      Alert.alert("Not Signed In", "Could not detect your session. Please try again.");
    } catch {
      Alert.alert("Error", "Could not connect to VidLinkVault. Check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <CircuitBackground />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Logo section */}
        <View style={styles.logoSection}>
          {/* Glow rings */}
          <View style={styles.glowRing3} />
          <View style={styles.glowRing2} />
          <View style={styles.glowRing1} />
          <View style={styles.logoCircle}>
            <Text style={styles.logoPlay}>▶</Text>
          </View>
          <Text style={styles.logoTitle}>VidLink</Text>
          <Text style={styles.logoSub}>VAULT</Text>
          <Text style={styles.tagline}>Your Personal Video Link Vault</Text>
        </View>

        {/* Feature cards */}
        <View style={styles.featuresSection}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureCard}>
              <View style={styles.featureIconBox}>
                <Text style={styles.featureEmoji}>{f.icon}</Text>
              </View>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={[styles.signInBtn, loading && { opacity: 0.6 }]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#000" size="small" />
          ) : (
            <Text style={styles.signInText}>Sign In with Manus</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.note}>
          Uses your VidLinkVault account at{"\n"}
          <Text style={{ color: colors.primary }}>vidlinkvault.manus.space</Text>
        </Text>
      </ScrollView>
    </View>
  );
}

const RING_BASE = {
  position: "absolute" as const,
  borderRadius: 9999,
  borderWidth: 1,
  alignSelf: "center" as const,
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { alignItems: "center", paddingHorizontal: spacing.xl, paddingTop: 60, paddingBottom: 40 },

  // Logo
  logoSection: { alignItems: "center", marginBottom: spacing.xxl, position: "relative", paddingTop: 20 },
  glowRing3: { ...RING_BASE, width: 140, height: 140, borderColor: "rgba(0,210,255,0.06)", top: 0 },
  glowRing2: { ...RING_BASE, width: 110, height: 110, borderColor: "rgba(0,210,255,0.12)", top: 15 },
  glowRing1: { ...RING_BASE, width: 82, height: 82, borderColor: "rgba(0,210,255,0.25)", top: 29 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: "rgba(0,210,255,0.1)",
    borderWidth: 2, borderColor: "rgba(0,210,255,0.4)",
    alignItems: "center", justifyContent: "center",
    marginBottom: spacing.lg, marginTop: 4,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 16,
    elevation: 8,
  },
  logoPlay: { fontSize: 28, color: colors.primary, marginLeft: 4 },
  logoTitle: { ...typography.displayLarge, color: colors.primary, marginBottom: 2 },
  logoSub: { fontSize: 12, fontWeight: "700", color: "rgba(0,210,255,0.5)", letterSpacing: 10, marginTop: -4 },
  tagline: { ...typography.bodySmall, marginTop: spacing.sm, textAlign: "center", color: colors.textSecondary },

  // Features
  featuresSection: { width: "100%", gap: spacing.sm, marginBottom: spacing.xxl },
  featureCard: {
    flexDirection: "row", alignItems: "center", gap: spacing.md,
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  featureIconBox: {
    width: 36, height: 36, borderRadius: radius.sm,
    backgroundColor: colors.primaryMuted,
    borderWidth: 1, borderColor: colors.primaryBorder,
    alignItems: "center", justifyContent: "center",
  },
  featureEmoji: { fontSize: 18 },
  featureText: { ...typography.body, flex: 1, color: colors.textSecondary, lineHeight: 20 },

  // Button
  signInBtn: {
    width: "100%",
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: spacing.md,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 12,
    elevation: 6,
  },
  signInText: { fontSize: 15, fontWeight: "800", color: "#000", letterSpacing: 1 },

  note: { ...typography.caption, textAlign: "center", lineHeight: 18 },
});
