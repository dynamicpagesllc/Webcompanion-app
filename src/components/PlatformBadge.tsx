import { View, Text, StyleSheet } from "react-native";
import { getPlatformBadge, getPlatformLabel } from "../lib/theme";

interface PlatformBadgeProps {
  platform?: string | null;
  size?: "sm" | "md";
}

export default function PlatformBadge({ platform, size = "sm" }: PlatformBadgeProps) {
  const badge = getPlatformBadge(platform);
  const label = getPlatformLabel(platform);
  const isSmall = size === "sm";

  return (
    <View style={[
      styles.badge,
      {
        backgroundColor: badge.bg,
        borderColor: badge.border,
        paddingHorizontal: isSmall ? 6 : 8,
        paddingVertical: isSmall ? 2 : 3,
      }
    ]}>
      <Text style={[styles.text, { color: badge.text, fontSize: isSmall ? 9 : 11 }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 20,
    borderWidth: 1,
  },
  text: {
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
