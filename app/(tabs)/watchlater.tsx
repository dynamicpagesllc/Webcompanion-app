import { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Linking, Image, RefreshControl,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../src/hooks/useAuth";
import { getWatchLater, removeFromWatchLater, WatchLaterItem } from "../../src/lib/vaultApi";
import { colors, spacing, radius, getPlatformBadge } from "../../src/lib/theme";
import CircuitBackground from "../../src/components/CircuitBackground";
import PlatformBadge from "../../src/components/PlatformBadge";

export default function WatchLaterScreen() {
  const { session, isAuthenticated, loading: authLoading } = useAuth();
  const [queue, setQueue] = useState<WatchLaterItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const loadQueue = useCallback(async (isRefresh = false) => {
    if (!session) return;
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const data = await getWatchLater(session);
      setQueue(data);
    } catch { Alert.alert("Error", "Could not load Watch Later queue."); }
    finally { setLoading(false); setRefreshing(false); }
  }, [session]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) loadQueue();
    else if (!authLoading && !isAuthenticated) router.replace("/login");
  }, [authLoading, isAuthenticated]);

  const handleRemove = async (item: WatchLaterItem) => {
    if (!session) return;
    try {
      await removeFromWatchLater(session, item.linkId);
      setQueue(prev => {
        const next = prev.filter(q => q.id !== item.id);
        if (currentIndex >= next.length && currentIndex > 0) setCurrentIndex(next.length - 1);
        return next;
      });
    } catch { Alert.alert("Error", "Could not remove from queue."); }
  };

  const handlePlay = (item: WatchLaterItem, index: number) => {
    setCurrentIndex(index);
    Linking.openURL(item.link.url);
  };

  const handlePlayAll = () => {
    if (queue.length === 0) return;
    setCurrentIndex(0);
    Linking.openURL(queue[0].link.url);
  };

  const handleSkip = () => {
    if (currentIndex < queue.length - 1) {
      const next = currentIndex + 1;
      setCurrentIndex(next);
      Linking.openURL(queue[next].link.url);
    }
  };

  const renderItem = ({ item, index }: { item: WatchLaterItem; index: number }) => {
    const isPlaying = index === currentIndex;
    return (
      <TouchableOpacity
        style={[styles.queueRow, isPlaying && styles.queueRowActive]}
        onPress={() => handlePlay(item, index)}
        activeOpacity={0.85}
      >
        {/* Number / equalizer */}
        <View style={[styles.numBadge, isPlaying && styles.numBadgeActive]}>
          {isPlaying ? (
            <View style={styles.eqRow}>
              {[9, 14, 10].map((h, i) => (
                <View key={i} style={[styles.eqBar, { height: h }]} />
              ))}
            </View>
          ) : (
            <Text style={[styles.numText, isPlaying && { color: "#000" }]}>{index + 1}</Text>
          )}
        </View>

        {/* Thumbnail */}
        <View style={styles.thumb}>
          {item.link.thumbnailUrl ? (
            <Image source={{ uri: item.link.thumbnailUrl }} style={styles.thumbImg} resizeMode="cover" />
          ) : (
            <View style={[styles.thumbImg, styles.thumbEmpty]}>
              <Text style={{ color: colors.textMuted, fontSize: 14 }}>▶</Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.queueInfo}>
          {isPlaying && <Text style={styles.nowLabel}>▶ NOW PLAYING</Text>}
          <Text style={[styles.queueTitle, isPlaying && { color: colors.primary }]} numberOfLines={2}>
            {item.link.title || item.link.url}
          </Text>
          <PlatformBadge platform={item.link.platform} size="sm" />
        </View>

        {/* Remove */}
        <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(item)}>
          <Text style={{ color: colors.textMuted, fontSize: 18 }}>✕</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (authLoading) return (
    <View style={styles.center}><CircuitBackground /><ActivityIndicator color={colors.primary} size="large" /></View>
  );

  return (
    <View style={styles.root}>
      <CircuitBackground />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Watch Later</Text>
          <Text style={styles.headerSub}>{queue.length} video{queue.length !== 1 ? "s" : ""} queued</Text>
        </View>
        <View style={styles.headerBtns}>
          {queue.length > 1 && (
            <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
              <Text style={styles.skipBtnText}>Skip ⏭</Text>
            </TouchableOpacity>
          )}
          {queue.length > 0 && (
            <TouchableOpacity style={styles.playAllBtn} onPress={handlePlayAll}>
              <Text style={styles.playAllText}>▶ Play All</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <FlatList
          data={queue}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadQueue(true)} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={{ fontSize: 44 }}>⏰</Text>
              <Text style={styles.emptyTitle}>Queue is empty</Text>
              <Text style={styles.emptySub}>Tap the clock icon on any link card to add it here</Text>
              <TouchableOpacity style={styles.browseBtn} onPress={() => router.push("/(tabs)/vault")}>
                <Text style={styles.browseBtnText}>Browse My Vault</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },

  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: spacing.lg, paddingTop: 52, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    backgroundColor: "rgba(8,12,20,0.95)",
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#fff", letterSpacing: 1 },
  headerSub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  headerBtns: { flexDirection: "row", gap: spacing.sm },
  skipBtn: {
    paddingHorizontal: spacing.md, paddingVertical: 8,
    borderRadius: radius.full, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.bgCard,
  },
  skipBtnText: { fontSize: 11, fontWeight: "700", color: colors.textSecondary },
  playAllBtn: {
    backgroundColor: colors.primary, borderRadius: radius.full,
    paddingHorizontal: spacing.md, paddingVertical: 8,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 8,
  },
  playAllText: { fontSize: 11, fontWeight: "800", color: "#000" },

  list: { padding: spacing.md, paddingBottom: 80, gap: spacing.sm },

  queueRow: {
    flexDirection: "row", alignItems: "center", gap: spacing.md,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    padding: spacing.md,
  },
  queueRowActive: {
    borderColor: colors.primaryBorder,
    backgroundColor: "rgba(0,210,255,0.06)",
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.25, shadowRadius: 10,
    elevation: 4,
  },

  numBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.bgCard2, borderWidth: 1, borderColor: colors.border,
    alignItems: "center", justifyContent: "center",
  },
  numBadgeActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  numText: { fontSize: 11, fontWeight: "800", color: colors.textMuted },
  eqRow: { flexDirection: "row", gap: 2, alignItems: "flex-end", height: 16 },
  eqBar: { width: 3, backgroundColor: "#000", borderRadius: 2 },

  thumb: { width: 64, height: 40, borderRadius: radius.sm, overflow: "hidden" },
  thumbImg: { width: "100%", height: "100%" },
  thumbEmpty: { backgroundColor: "rgba(20,30,50,0.8)", alignItems: "center", justifyContent: "center" },

  queueInfo: { flex: 1, gap: 4 },
  nowLabel: { fontSize: 9, fontWeight: "800", color: colors.primary, letterSpacing: 1.5 },
  queueTitle: { fontSize: 12, fontWeight: "700", color: colors.text, lineHeight: 16 },

  removeBtn: { padding: 4 },

  empty: { alignItems: "center", paddingTop: 60, gap: spacing.sm, paddingHorizontal: spacing.xl },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#fff" },
  emptySub: { fontSize: 12, color: colors.textSecondary, textAlign: "center", lineHeight: 18 },
  browseBtn: {
    marginTop: spacing.sm, backgroundColor: colors.primaryMuted,
    borderRadius: radius.full, paddingHorizontal: spacing.xl, paddingVertical: 10,
    borderWidth: 1, borderColor: colors.primaryBorder,
  },
  browseBtnText: { color: colors.primary, fontWeight: "700", fontSize: 13 },
});
