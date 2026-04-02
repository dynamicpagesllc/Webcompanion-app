import { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, ScrollView, Image, Switch,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../src/hooks/useAuth";
import { saveLink, fetchMetadata, getCategories, addToWatchLater, Category } from "../src/lib/vaultApi";
import { colors, spacing, radius, getPlatformBadge, getPlatformLabel } from "../src/lib/theme";
import CircuitBackground from "../src/components/CircuitBackground";
import PlatformBadge from "../src/components/PlatformBadge";

export default function SaveScreen() {
  const params = useLocalSearchParams<{ url?: string; text?: string }>();
  const { session, isAuthenticated } = useAuth();

  const [url, setUrl] = useState(params.url || params.text || "");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [metadata, setMetadata] = useState<{ title?: string | null; thumbnailUrl?: string | null; platform?: string | null; description?: string | null } | null>(null);
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addToQueue, setAddToQueue] = useState(false);
  const [urlFocused, setUrlFocused] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { router.replace("/login"); return; }
    loadCategories();
    if (url) handleFetchMetadata(url);
  }, [isAuthenticated]);

  const loadCategories = async () => {
    if (!session) return;
    try { const cats = await getCategories(session); setCategories(cats); } catch { /* ignore */ }
  };

  const handlePaste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text && (text.startsWith("http://") || text.startsWith("https://"))) {
      setUrl(text); handleFetchMetadata(text);
    } else Alert.alert("No URL", "No URL found in clipboard.");
  };

  const handleFetchMetadata = async (inputUrl: string) => {
    if (!session || !inputUrl) return;
    setLoadingMeta(true);
    try {
      const meta = await fetchMetadata(session, inputUrl);
      setMetadata(meta);
      if (meta.title && !title) setTitle(meta.title);
    } catch { /* ignore */ } finally { setLoadingMeta(false); }
  };

  const handleSave = async () => {
    if (!session || !url) return;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      Alert.alert("Invalid URL", "Please enter a valid URL starting with http:// or https://");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveLink(session, { url, title: title || undefined, categoryId: selectedCategory ?? undefined });
      if (addToQueue && saved?.id) {
        try { await addToWatchLater(session, saved.id); } catch { /* ignore */ }
      }
      Alert.alert("Saved! ✓", `"${title || "Link"}" added to your vault${addToQueue ? " and Watch Later queue" : ""}.`, [
        { text: "Save Another", onPress: () => { setUrl(""); setTitle(""); setNotes(""); setMetadata(null); setAddToQueue(false); } },
        { text: "Go to Vault", onPress: () => router.replace("/(tabs)/vault") },
      ]);
    } catch (e: any) {
      Alert.alert("Error", e?.message || "Could not save the link. Please try again.");
    } finally { setSaving(false); }
  };

  const platform = metadata?.platform ?? "other";
  const badge = getPlatformBadge(platform);

  return (
    <View style={styles.root}>
      <CircuitBackground />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Save Link</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* URL Input */}
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>VIDEO URL</Text>
          <View style={[styles.urlRow, urlFocused && styles.urlRowFocused]}>
            <View style={styles.detectDot} />
            <TextInput
              style={styles.urlInput}
              placeholder="Paste or type a URL..."
              placeholderTextColor={colors.textMuted}
              value={url}
              onChangeText={setUrl}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="go"
              onFocus={() => setUrlFocused(true)}
              onBlur={() => setUrlFocused(false)}
              onSubmitEditing={() => url && handleFetchMetadata(url)}
            />
            <TouchableOpacity style={styles.pasteBtn} onPress={handlePaste}>
              <Text style={styles.pasteBtnText}>Paste</Text>
            </TouchableOpacity>
          </View>
          {url && !loadingMeta && !metadata && (
            <TouchableOpacity style={styles.fetchBtn} onPress={() => handleFetchMetadata(url)}>
              <Text style={styles.fetchBtnText}>🔍 Auto-detect Preview</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Loading */}
        {loadingMeta && (
          <View style={styles.loadingCard}>
            <ActivityIndicator color={colors.primary} size="small" />
            <Text style={styles.loadingText}>Fetching preview...</Text>
          </View>
        )}

        {/* Metadata Preview */}
        {metadata && !loadingMeta && (
          <View style={styles.previewCard}>
            {metadata.thumbnailUrl && (
              <View style={styles.previewThumbWrap}>
                <Image source={{ uri: metadata.thumbnailUrl }} style={styles.previewThumb} resizeMode="cover" />
                <View style={styles.previewThumbOverlay} />
                <View style={styles.previewBadgePos}>
                  <PlatformBadge platform={platform} size="sm" />
                </View>
              </View>
            )}
            <View style={styles.previewBody}>
              <View style={styles.previewDetectRow}>
                <View style={styles.detectGreenDot} />
                <Text style={styles.previewDetectText}>Auto-detected</Text>
              </View>
              {metadata.title && (
                <Text style={styles.previewTitle} numberOfLines={3}>{metadata.title}</Text>
              )}
              {metadata.description && (
                <Text style={styles.previewDesc} numberOfLines={2}>{metadata.description}</Text>
              )}
            </View>
          </View>
        )}

        {/* Title override */}
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>TITLE (OPTIONAL)</Text>
          <TextInput
            style={styles.input}
            placeholder="Override the auto-detected title..."
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
            returnKeyType="next"
          />
        </View>

        {/* Notes */}
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>NOTES (OPTIONAL)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Add personal notes about this video..."
            placeholderTextColor={colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            returnKeyType="done"
          />
        </View>

        {/* Category */}
        {categories.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>CATEGORY (OPTIONAL)</Text>
            <View style={styles.chipRow}>
              <TouchableOpacity
                style={[styles.chip, selectedCategory === null && styles.chipActive]}
                onPress={() => setSelectedCategory(null)}
              >
                <Text style={[styles.chipText, selectedCategory === null && styles.chipTextActive]}>None</Text>
              </TouchableOpacity>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.chip, selectedCategory === cat.id && styles.chipActive]}
                  onPress={() => setSelectedCategory(cat.id)}
                >
                  <Text style={[styles.chipText, selectedCategory === cat.id && styles.chipTextActive]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Watch Later toggle */}
        <View style={styles.toggleCard}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>Also add to Watch Later</Text>
            <Text style={styles.toggleSub}>Queue this link for sequential playback</Text>
          </View>
          <Switch
            value={addToQueue}
            onValueChange={setAddToQueue}
            trackColor={{ false: colors.border, true: colors.primaryBorder }}
            thumbColor={addToQueue ? colors.primary : colors.textMuted}
          />
        </View>

        {/* Save button */}
        <TouchableOpacity
          style={[styles.saveBtn, (!url || saving) && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={!url || saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.saveBtnText}>💾  Save to Vault</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 40 },

  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: spacing.lg, paddingTop: 52, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    backgroundColor: "rgba(8,12,20,0.95)",
  },
  backBtn: { width: 60 },
  backText: { fontSize: 16, color: colors.primary, fontWeight: "700" },
  headerTitle: { fontSize: 16, fontWeight: "800", color: "#fff", letterSpacing: 1 },

  card: {
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.sm,
  },
  fieldLabel: { fontSize: 10, fontWeight: "800", color: colors.textMuted, letterSpacing: 1.5 },

  urlRow: {
    flexDirection: "row", alignItems: "center", gap: spacing.sm,
    backgroundColor: colors.bgCard2, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    paddingHorizontal: spacing.md, height: 46,
  },
  urlRowFocused: {
    borderColor: colors.primaryBorder,
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 8,
    elevation: 4,
  },
  detectDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.textMuted },
  urlInput: { flex: 1, color: colors.text, fontSize: 13 },
  pasteBtn: {
    backgroundColor: colors.primaryMuted, borderRadius: radius.sm,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: colors.primaryBorder,
  },
  pasteBtnText: { color: colors.primary, fontWeight: "700", fontSize: 12 },
  fetchBtn: {
    backgroundColor: colors.bgCard2, borderRadius: radius.sm,
    paddingVertical: 8, alignItems: "center",
    borderWidth: 1, borderColor: colors.border,
  },
  fetchBtnText: { color: colors.textSecondary, fontSize: 13 },

  loadingCard: {
    flexDirection: "row", alignItems: "center", gap: spacing.md,
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    backgroundColor: colors.bgCard, borderRadius: radius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  loadingText: { color: colors.textSecondary, fontSize: 13 },

  previewCard: {
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.primaryBorder, overflow: "hidden",
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 8,
  },
  previewThumbWrap: { position: "relative", height: 160 },
  previewThumb: { width: "100%", height: "100%" },
  previewThumbOverlay: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: "50%",
    backgroundColor: "rgba(8,12,20,0.7)",
  },
  previewBadgePos: { position: "absolute", bottom: spacing.sm, left: spacing.sm },
  previewBody: { padding: spacing.md, gap: spacing.sm },
  previewDetectRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  detectGreenDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#22c55e" },
  previewDetectText: { fontSize: 10, fontWeight: "700", color: "#22c55e", letterSpacing: 1 },
  previewTitle: { fontSize: 13, fontWeight: "700", color: colors.text, lineHeight: 18 },
  previewDesc: { fontSize: 11, color: colors.textSecondary, lineHeight: 16 },

  input: {
    backgroundColor: colors.bgCard2, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: 10,
    color: colors.text, fontSize: 13,
    borderWidth: 1, borderColor: colors.border,
  },
  notesInput: { height: 72, textAlignVertical: "top" },

  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full,
    backgroundColor: colors.bgCard2, borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: "600", color: colors.textMuted },
  chipTextActive: { color: "#000", fontWeight: "800" },

  toggleCard: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md,
  },
  toggleInfo: { flex: 1, gap: 2 },
  toggleLabel: { fontSize: 14, fontWeight: "700", color: colors.text },
  toggleSub: { fontSize: 11, color: colors.textSecondary },

  saveBtn: {
    marginHorizontal: spacing.lg, marginTop: spacing.lg,
    backgroundColor: colors.primary, borderRadius: radius.full,
    paddingVertical: 14, alignItems: "center",
    shadowColor: colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 12,
    elevation: 6,
  },
  saveBtnDisabled: { opacity: 0.45 },
  saveBtnText: { color: "#000", fontWeight: "900", fontSize: 15, letterSpacing: 0.5 },

  cancelBtn: { marginHorizontal: spacing.lg, marginTop: spacing.sm, paddingVertical: 12, alignItems: "center" },
  cancelBtnText: { color: colors.textMuted, fontSize: 14 },
});
