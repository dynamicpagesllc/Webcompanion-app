import { Tabs } from "expo-router";
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../src/lib/theme";

function TabIcon({ focused, icon, label }: { focused: boolean; icon: string; label: string }) {
  return (
    <View style={styles.tabItem}>
      {focused && <View style={styles.tabGlow} />}
      <Text style={[styles.tabEmoji, { opacity: focused ? 1 : 0.45 }]}>{icon}</Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: "rgba(8,12,20,0.97)",
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 10,
          paddingTop: 6,
        },
        tabBarShowLabel: false,
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="vault"
        options={{
          title: "My Vault",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="🗄️" label="Vault" />,
        }}
      />
      <Tabs.Screen
        name="watchlater"
        options={{
          title: "Watch Later",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="⏰" label="Later" />,
        }}
      />
      <Tabs.Screen
        name="shuffle"
        options={{
          title: "Shuffle",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="🔀" label="Shuffle" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} icon="👤" label="Profile" />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabItem: { alignItems: "center", gap: 2, position: "relative", paddingTop: 2 },
  tabGlow: {
    position: "absolute",
    top: -4, left: -12, right: -12, height: 2,
    backgroundColor: colors.primary,
    borderRadius: 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  tabEmoji: { fontSize: 20 },
  tabLabel: { fontSize: 10, color: colors.textMuted, fontWeight: "500" },
  tabLabelActive: { color: colors.primary, fontWeight: "700" },
});
