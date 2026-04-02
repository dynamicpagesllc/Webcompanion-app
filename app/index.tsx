import { useEffect } from "react";
import { View, ActivityIndicator, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { getSession, fetchCurrentUser } from "../src/lib/auth";
import { colors, typography } from "../src/lib/theme";

export default function Index() {
  useEffect(() => {
    async function checkAuth() {
      try {
        const session = await getSession();
        if (session) {
          const user = await fetchCurrentUser(session);
          if (user) {
            router.replace("/(tabs)/vault");
            return;
          }
        }
        router.replace("/login");
      } catch {
        router.replace("/login");
      }
    }
    checkAuth();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>VidLink</Text>
      <Text style={styles.logoSub}>VAULT</Text>
      <ActivityIndicator color={colors.primary} size="large" style={{ marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    fontSize: 36,
    fontWeight: "800",
    color: colors.primary,
    letterSpacing: 2,
  },
  logoSub: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(0,210,255,0.5)",
    letterSpacing: 8,
    marginTop: -4,
  },
});
