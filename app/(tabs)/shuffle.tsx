import { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Linking, Image, ScrollView,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../src/hooks/useAuth";
import { getShuffleLinks, getCategories, VideoLink, Category } from "../../src/lib/vaultApi";
import { colors, spacing, radius, getPlatformBadge } from "../../src/lib/theme";
import CircuitBackground from "../../src/components/CircuitBackground";
import PlatformBadge from "../../src/components/PlatformBadge";

const COUNTS = [5, 10, 20, 50];

export default function ShuffleScreen() {
  const { session, isAuthenticated, loading: authLoading } = useAuth();
  const [links, setLinks] = useState<VideoLink[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [count, setCount] = useState(10);
  const [favOnly, setFavOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasShuffled, setHasShuffled] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) loadCategories();
    else if (!authLoading && !isAuthenticated) router.replace("/login");
  }, [authLoading, isAuthenticated]);

  const loadCategories = async () => {
    if (!session) return;
    try { const cats = await getCategories(session); setCategories(cats); } catch { /* ignore */ }
  };

  const handleShuffle = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    try {
      const data = await getShuffleLinks(session, {
        count,
        categoryId: selectedCategory ?? undefined,
        favoritesOnly: favOnly,
      });
      setLinks(data);
      setCurrentIndex(0);
      setHasShuffled(true);
    } catch { Alert.alert("Error", "Could not shuffle links."); }
    finally { setLoading(false); }
  }, [session, count, selectedCategory, favOnly]);

  const handlePlay = (item: VideoLink, index: number) => {
    setCurrentIndex(index);
    Linking.openURL(item.url);
  };

  const handlePlayAll = () => {
    if (links.length === 0) return;
    setCurrentIndex(0);
    Linking.openURL(links[0].url);
  };

  const handleSkip = () => {
    if (currentIndex < links.length - 1) {
      const next = currentIndex + 1;
      setCurrentIndex(next);
      Linking.openURL(links[next].url);
    }
  };

  const currentLink = links[currentIndex];

  if (authLoading) return (
    <View style={styles.center}><CircuitBackground /><ActivityIndicator color={colors.primary} size="large" /></View>
  );

  return (
    <View style={styles.root}>
      <CircuitBackground />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Shuffle Mode</Text>
            <Text style={styles.headerSub}>Random links from your vault</Text>
          </View>
          <TouchableOpacity
            style={[styles.shuffleBtn, loading && styles.shuffleBtnDisabled]}
            onPress={handleShuffle}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000" size="small" />
            ) : (
              <Text style={styles.shuffleBtnText}>{hasShuffled ? "🔀 Reshuffle" : "🔀 Shuffle"}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Filter card */}
        <View style={styles.filterCard}>
          <Text style={styles.filterTitle}>FILTERS</Text>

          {/* Count */}
          <Text style={styles.filterLabel}>Number of links</Text>
          <View style={styles.countRow}>
            {COUNTS.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.countChip, count === c && styles.countChipActive]}
                onPress={() => setCount(c)}
              >
                <Text style={[styles.countChipText, count === c && styles.countChipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Category */}
          <Text style={styles.filterLabel}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.catRow}>
              <TouchableOpacity
                style={[styles.catChip, selectedCategory === null && styles.catChipActive]}
                onPress={() => setSelectedCategory(null)}
              >
                <Text style={[styles.catChipText, selectedCategory === null && styles.catChipTextActive]}>All</Text>
              </TouchableOpacity>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.catChip, selectedCategory === cat.id && styles.catChipActive]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Text style={[styles.catChipText, selectedCategory === cat.id && styles.catChipTextActive]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Favorites only */}
          <TouchableOpacity
            style={[styles.favToggle, favOnly && styles.favToggleActive]}
            onPress={() => setFavOnly(p => !p)}
          >
            <Text style={{ fontSize: 14 }}>{favOnly ? "♥" : "♡"}</Text>
            <Text style={[styles.favToggleText, favOnly && { color: "#f43f5e" }]}>Favorites only</Text>
          </TouchableOpacity>
        </View>

        {/* Now Up hero */}
        {hasShuffled && currentLink && (
          <View style={styles.heroCard}>
            <Text style={styles.heroLabel}>🎲 NOW UP</Text>
            {currentLink.thumbnailUrl ? (
              <View style={styles.heroThumbWrap}>
                <Image source={{ uri: currentLink.thumbnailUrl }} style={styles.heroThumb} resizeMode="cover" />
                <View style={styles.heroThumbOverlay} />
                <View style={styles.heroBadgePos}>
                  <PlatformBadge platform={currentLink.platform} size="sm" />
                </View>
              </View>
            ) : null}
            <View style={styles.heroBody}>
              <Text style={styles.heroTitle} numberOfLines={2}>{currentLink.title || currentLink.url}</Text>
              <View style={styles.heroActions}>
                <TouchableOpacity style={styles.heroPlayBtn} onPress={() => handlePlay(currentLink, currentIndex)}>
                  <Text style={styles.heroPlayText}>▶  Play Now</Text>
                </TouchableOpacity>
                {currentIndex < links.length - 1 && (
                  <TouchableOpacity style={styles.heroSkipBtn} onPress={handleSkip}>
                    <Text style={styles.heroSkipText}>Skip ⏭</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Empty / prompt state */}
        {!hasShuffled && !loading && (
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 52 }}>🎲</Text>
            <Text style={styles.emptyTitle}>Ready to shuffle?</Text>
            <Text style={styles.emptySub}>Set your filters above and tap Shuffle to get a random selection from your vault</Text>
            <TouchableOpacity style={styles.bigShuffleBtn} onPress={handleShuffle}>
              <Text style={styles.bigShuffleBtnText}>🔀  Start Shuffling</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Queue list */}
        {hasShuffled && links.length > 0 && (
          <View style={styles.queueSection}>
            <View style={styles.queueHeader}>
              <Text style={styles.queueTitle}>{links.length} links in queue</Text>
              <TouchableOpacity style={styles.playAllBtn} onPress={handlePlayAll}>
                <Text style={styles.playAllText}>▶ Play All</Text>
              </TouchableOpacity>
            </View>
            {links.map((item, index) => {
              const isPlaying = index === currentIndex;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.queueRow, isPlaying && styles.queueRowActive]}
                  onPress={() => handlePlay(item, index)}
                  activeOpacity={0.85}
                >
                  <View style={[styles.numBadge, isPlaying && styles.numBadgeActive]}>
                    <Text style={[styles.numText, isPlaying && { color: "#000" }]}>{index + 1}</Text>
                  </View>
                  <View style={styles.queueThumb}>
                    {item.thumbnailUrl ? (
                      <Image source={{ uri: item.thumbnailUrl }} style={styles.queueThumbImg} resizeMode="cover" />
                    ) : (
                      <View style={[styles.queueThumbImg, styles.queueThumbEmpty]}>
                        <Text style={{ color: colors.textMuted, fontSize: 12 }}>▶</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.queueInfo}>
                    {isPlaying && <Text style={styles.nowLabel}>▶ NOW PLAYING</Text>}
                    <Text style={[styles.queueItemTitle, isPlaying && { color: colors.primary }]} numberOfLines={2}>
                      {item.title || item.url}
                    </Text>
                    <PlatformBadge platform={item.platform} size="sm" />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  scroll: { paddingBottom: 80 },

  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: spacing.lg, paddingTop: 52, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    backgroundColor: "rgba(8,12,20,0.95)",
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#fff", letterSpacing: 1 },
  headerSub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  shuffleBtn: {
    backgroundColor: colors.primary, borderRadius: radius.full,
    paddingHorizontal: spacing.md, paddingVertical: 8,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 8,
  },
  shuffleBtnDisabled: { opacity: 0.5 },
  shuffleBtnText: { fontSize: 12, fontWeight: "800", color: "#000" },

  filterCard: {
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.sm,
  },
  filterTitle: { fontSize: 10, fontWeight: "800", color: colors.textMuted, letterSpacing: 1.5 },
  filterLabel: { fontSize: 11, fontWeight: "700", color: colors.textSecondary, marginTop: 4 },
  countRow: { flexDirection: "row", gap: spacing.sm },
  countChip: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: radius.full,
    backgroundColor: colors.bgCard2, borderWidth: 1, borderColor: colors.border,
  },
  countChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  countChipText: { fontSize: 13, fontWeight: "700", color: colors.textMuted },
  countChipTextActive: { color: "#000" },
  catRow: { flexDirection: "row", gap: spacing.sm, paddingVertical: 2 },
  catChip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full,
    backgroundColor: colors.bgCard2, borderWidth: 1, borderColor: colors.border,
  },
  catChipActive: { backgroundColor: colors.primaryMuted, borderColor: colors.primaryBorder },
  catChipText: { fontSize: 12, fontWeight: "600", color: colors.textMuted },
  catChipTextActive: { color: colors.primary },
  favToggle: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.full,
    backgroundColor: colors.bgCard2, borderWidth: 1, borderColor: colors.border,
    alignSelf: "flex-start",
  },
  favToggleActive: { backgroundColor: "rgba(244,63,94,0.1)", borderColor: "rgba(244,63,94,0.3)" },
  favToggleText: { fontSize: 13, fontWeight: "600", color: colors.textMuted },

  heroCard: {
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    backgroundColor: colors.bgCard, borderRadius: radius.xl ?? radius.lg,
    borderWidth: 1, borderColor: colors.primaryBorder, overflow: "hidden",
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 12,
    elevation: 6,
  },
  heroLabel: { fontSize: 11, fontWeight: "800", color: colors.primary, letterSpacing: 2, padding: spacing.md, paddingBottom: 0 },
  heroThumbWrap: { position: "relative", height: 180, marginTop: spacing.sm },
  heroThumb: { width: "100%", height: "100%" },
  heroThumbOverlay: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: "60%",
    backgroundColor: "rgba(8,12,20,0.7)",
  },
  heroBadgePos: { position: "absolute", bottom: spacing.sm, left: spacing.sm },
  heroBody: { padding: spacing.md, gap: spacing.md },
  heroTitle: { fontSize: 15, fontWeight: "800", color: "#fff", lineHeight: 20 },
  heroActions: { flexDirection: "row", gap: spacing.sm },
  heroPlayBtn: {
    flex: 1, backgroundColor: colors.primary, borderRadius: radius.full,
    paddingVertical: 11, alignItems: "center",
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 8,
  },
  heroPlayText: { fontSize: 14, fontWeight: "900", color: "#000" },
  heroSkipBtn: {
    paddingHorizontal: spacing.lg, borderRadius: radius.full,
    paddingVertical: 11, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.bgCard2, alignItems: "center",
  },
  heroSkipText: { fontSize: 13, fontWeight: "700", color: colors.textSecondary },

  emptyState: { alignItems: "center", paddingTop: 40, paddingHorizontal: spacing.xl, gap: spacing.sm },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: "#fff" },
  emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: "center", lineHeight: 20 },
  bigShuffleBtn: {
    marginTop: spacing.md, backgroundColor: colors.primary, borderRadius: radius.full,
    paddingHorizontal: spacing.xl, paddingVertical: 13,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 12,
  },
  bigShuffleBtnText: { fontSize: 15, fontWeight: "900", color: "#000" },

  queueSection: { marginHorizontal: spacing.lg, marginTop: spacing.lg, gap: spacing.sm },
  queueHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  queueTitle: { fontSize: 13, fontWeight: "700", color: colors.textSecondary },
  playAllBtn: {
    backgroundColor: colors.primaryMuted, borderRadius: radius.full,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: colors.primaryBorder,
  },
  playAllText: { fontSize: 11, fontWeight: "700", color: colors.primary },

  queueRow: {
    flexDirection: "row", alignItems: "center", gap: spacing.md,
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md,
  },
  queueRowActive: {
    borderColor: colors.primaryBorder,
    backgroundColor: "rgba(0,210,255,0.06)",
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 8,
  },
  numBadge: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: colors.bgCard2, borderWidth: 1, borderColor: colors.border,
    alignItems: "center", justifyContent: "center",
  },
  numBadgeActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  numText: { fontSize: 11, fontWeight: "800", color: colors.textMuted },
  queueThumb: { width: 56, height: 36, borderRadius: radius.sm, overflow: "hidden" },
  queueThumbImg: { width: "100%", height: "100%" },
  queueThumbEmpty: { backgroundColor: "rgba(20,30,50,0.8)", alignItems: "center", justifyContent: "center" },
  queueInfo: { flex: 1, gap: 3 },
  nowLabel: { fontSize: 9, fontWeight: "800", color: colors.primary, letterSpacing: 1.5 },
  queueItemTitle: { fontSize: 11, fontWeight: "700", color: colors.text, lineHeight: 15 },
});
