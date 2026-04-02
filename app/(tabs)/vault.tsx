import { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, ActivityIndicator, RefreshControl, Alert, Linking, Image,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../../src/hooks/useAuth";
import {
  getLinks, getCategories, deleteLink, toggleFavorite, addToWatchLater,
  VideoLink, Category,
} from "../../src/lib/vaultApi";
import { colors, spacing, radius, typography, getPlatformBadge, getPlatformLabel } from "../../src/lib/theme";
import CircuitBackground from "../../src/components/CircuitBackground";
import PlatformBadge from "../../src/components/PlatformBadge";

export default function VaultScreen() {
  const { session, isAuthenticated, loading: authLoading } = useAuth();
  const [links, setLinks] = useState<VideoLink[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (isRefresh = false) => {
    if (!session) return;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [linksData, catsData] = await Promise.all([
        getLinks(session, { categoryId: selectedCategory ?? undefined, search: search || undefined, limit: 50 }),
        getCategories(session),
      ]);
      setLinks(linksData.links);
      setCategories(catsData);
    } catch {
      Alert.alert("Error", "Could not load your vault. Check your connection.");
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, [session, selectedCategory, search]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) loadData();
    else if (!authLoading && !isAuthenticated) router.replace("/login");
  }, [authLoading, isAuthenticated, selectedCategory]);

  const handleDelete = (id: number, title: string | null) => {
    Alert.alert("Delete Link", `Remove "${title || "this link"}" from your vault?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        if (!session) return;
        try { await deleteLink(session, id); setLinks(p => p.filter(l => l.id !== id)); }
        catch { Alert.alert("Error", "Could not delete the link."); }
      }},
    ]);
  };

  const handleFavorite = async (link: VideoLink) => {
    if (!session) return;
    try {
      await toggleFavorite(session, link.id, !link.isFavorite);
      setLinks(p => p.map(l => l.id === link.id ? { ...l, isFavorite: !l.isFavorite } : l));
    } catch { /* ignore */ }
  };

  const handleWatchLater = async (link: VideoLink) => {
    if (!session) return;
    try { await addToWatchLater(session, link.id); Alert.alert("Added!", `"${link.title || "Link"}" added to Watch Later.`); }
    catch { /* ignore */ }
  };

  const renderLink = ({ item }: { item: VideoLink }) => {
    const badge = getPlatformBadge(item.platform);
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => Linking.openURL(item.url)}
        activeOpacity={0.85}
        onLongPress={() => Alert.alert(item.title || "Link", item.url, [
          { text: "Open", onPress: () => Linking.openURL(item.url) },
          { text: item.isFavorite ? "Unfavorite" : "Favorite", onPress: () => handleFavorite(item) },
          { text: "Watch Later", onPress: () => handleWatchLater(item) },
          { text: "Delete", style: "destructive", onPress: () => handleDelete(item.id, item.title) },
          { text: "Cancel", style: "cancel" },
        ])}
      >
        {/* Thumbnail */}
        <View style={styles.thumbWrap}>
          {item.thumbnailUrl ? (
            <Image source={{ uri: item.thumbnailUrl }} style={styles.thumb} resizeMode="cover" />
          ) : (
            <View style={[styles.thumb, styles.thumbEmpty]}>
              <Text style={{ color: colors.textMuted, fontSize: 22 }}>▶</Text>
            </View>
          )}
          {/* Gradient overlay */}
          <View style={styles.thumbGradient} />
          {/* Platform badge */}
          <View style={styles.badgePos}>
            <PlatformBadge platform={item.platform} size="sm" />
          </View>
          {/* Play button */}
          <View style={styles.playWrap}>
            <View style={styles.playBtn}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
          </View>
          {/* Favorite */}
          {item.isFavorite && (
            <View style={styles.favPos}>
              <Text style={{ color: "#f43f5e", fontSize: 14 }}>♥</Text>
            </View>
          )}
        </View>

        {/* Card body */}
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title || item.url}</Text>
          {item.description ? <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text> : null}
          <View style={styles.cardActions}>
            <TouchableOpacity onPress={() => handleFavorite(item)} style={styles.actionBtn}>
              <Text style={{ fontSize: 15, color: item.isFavorite ? "#f43f5e" : colors.textMuted }}>
                {item.isFavorite ? "♥" : "♡"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleWatchLater(item)} style={styles.actionBtn}>
              <Text style={{ fontSize: 15, color: colors.textMuted }}>⏰</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id, item.title)} style={styles.actionBtn}>
              <Text style={{ fontSize: 15, color: colors.error }}>🗑</Text>
            </TouchableOpacity>
          </View>
        </View>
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
          <Text style={styles.headerTitle}>My Vault</Text>
          <Text style={styles.headerSub}>{links.length} saved links</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push("/save")} activeOpacity={0.8}>
          <Text style={styles.addBtnText}>+ Save Link</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Text style={{ fontSize: 14, marginRight: 8 }}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search your vault..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={() => loadData()}
            returnKeyType="search"
          />
          {search ? (
            <TouchableOpacity onPress={() => { setSearch(""); loadData(); }}>
              <Text style={{ color: colors.textMuted, fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Category filter pills */}
      <FlatList
        horizontal showsHorizontalScrollIndicator={false}
        data={[{ id: null as number | null, name: "All" }, ...categories]}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.pillsRow}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.pill, selectedCategory === item.id && styles.pillActive]}
            onPress={() => setSelectedCategory(item.id)}
          >
            <Text style={[styles.pillText, selectedCategory === item.id && styles.pillTextActive]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Grid */}
      {loading ? (
        <View style={styles.center}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <FlatList
          data={links}
          numColumns={2}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderLink}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.gridRow}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadData(true)} tintColor={colors.primary} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={{ fontSize: 44 }}>🗄️</Text>
              <Text style={styles.emptyTitle}>{search ? "No results found" : "Your vault is empty"}</Text>
              <Text style={styles.emptySub}>{search ? "Try a different search term" : "Tap '+ Save Link' to get started"}</Text>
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
  addBtn: {
    backgroundColor: colors.primary, borderRadius: radius.full,
    paddingHorizontal: spacing.md, paddingVertical: 8,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 8,
  },
  addBtnText: { fontSize: 12, fontWeight: "800", color: "#000" },

  searchRow: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  searchBox: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, height: 40,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 14 },

  pillsRow: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, gap: spacing.sm },
  pill: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgCard,
  },
  pillActive: { backgroundColor: colors.primaryMuted, borderColor: colors.primaryBorder },
  pillText: { fontSize: 12, fontWeight: "600", color: colors.textMuted },
  pillTextActive: { color: colors.primary },

  grid: { paddingHorizontal: spacing.md, paddingBottom: 80, paddingTop: spacing.sm },
  gridRow: { gap: spacing.sm, marginBottom: spacing.sm },

  card: {
    flex: 1, backgroundColor: colors.bgCard,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: "hidden",
  },
  thumbWrap: { position: "relative", width: "100%", aspectRatio: 16 / 9 },
  thumb: { width: "100%", height: "100%" },
  thumbEmpty: { backgroundColor: "rgba(20,30,50,0.8)", alignItems: "center", justifyContent: "center" },
  thumbGradient: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: "50%",
    backgroundColor: "rgba(8,12,20,0.6)",
  },
  badgePos: { position: "absolute", top: 6, left: 6 },
  favPos: { position: "absolute", top: 6, right: 6 },
  playWrap: { position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" },
  playBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: "rgba(0,210,255,0.85)",
    alignItems: "center", justifyContent: "center",
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 8,
  },
  playIcon: { fontSize: 12, color: "#000", marginLeft: 2 },

  cardBody: { padding: spacing.sm },
  cardTitle: { fontSize: 11, fontWeight: "700", color: colors.text, lineHeight: 15, marginBottom: 3 },
  cardDesc: { fontSize: 10, color: colors.textMuted, marginBottom: 4 },
  cardActions: { flexDirection: "row", gap: 8, marginTop: 4 },
  actionBtn: { padding: 2 },

  empty: { alignItems: "center", paddingTop: 60, gap: spacing.sm },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#fff" },
  emptySub: { fontSize: 12, color: colors.textSecondary, textAlign: "center" },
});
