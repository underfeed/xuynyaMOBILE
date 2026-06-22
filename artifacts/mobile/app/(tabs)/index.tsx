import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo } from "@/components/Logo";
import { TopicCard, type Topic } from "@/components/TopicCard";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

const API_BASE = "https://buzzlie-2.onrender.com";

export default function TopicsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [search, setSearch] = useState("");

  const fetchTopics = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/topics`);
      if (!res.ok) throw new Error("Ошибка загрузки");
      const data: Topic[] = await res.json();
      setTopics(data);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    fetchTopics().finally(() => setLoading(false));
  }, [fetchTopics]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTopics();
    setRefreshing(false);
  }, [fetchTopics]);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    setCreateError("");
    try {
      const res = await fetch(`${API_BASE}/api/topics`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: newTitle.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Ошибка");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTopics((prev) => [data, ...prev]);
      setShowCreate(false);
      setNewTitle("");
    } catch (e: any) {
      setCreateError(e.message);
    } finally {
      setCreating(false);
    }
  };

  const filtered = search.trim()
    ? topics.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
    : topics;

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12 + webTopInset,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Logo size="md" />
        {token && (
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowCreate(true);
            }}
          >
            <Feather name="plus" size={20} color={colors.primaryForeground} />
          </TouchableOpacity>
        )}
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { paddingHorizontal: 16, paddingVertical: 10 }]}>
        <View
          style={[
            styles.searchInner,
            {
              backgroundColor: colors.muted,
              borderRadius: colors.radius,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} style={{ marginLeft: 12 }} />
          <TextInput
            style={[
              styles.searchInput,
              { color: colors.foreground, fontFamily: "Inter_400Regular" },
            ]}
            placeholder="Поиск по темам..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")} style={{ marginRight: 10 }}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} size="large" />
      ) : error ? (
        <View style={styles.center}>
          <Feather name="wifi-off" size={36} color={colors.mutedForeground} />
          <Text style={[styles.errorText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[styles.retryBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={() => { setLoading(true); fetchTopics().finally(() => setLoading(false)); }}
          >
            <Text style={{ color: colors.primaryForeground, fontFamily: "Inter_500Medium" }}>Повторить</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(t) => String(t.id)}
          renderItem={({ item }) => (
            <TopicCard
              topic={item}
              onPress={() => router.push(`/chat/${item.id}` as any)}
            />
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          contentContainerStyle={[
            styles.list,
            {
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 90),
              paddingTop: 4,
            },
          ]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!filtered.length}
          ListEmptyComponent={
            <View style={styles.center}>
              <Feather name="message-square" size={36} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                {search ? "Темы не найдены" : "Пока нет тем"}
              </Text>
            </View>
          }
        />
      )}

      {/* Create Topic Modal */}
      <Modal visible={showCreate} transparent animationType="slide">
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => { setShowCreate(false); setCreateError(""); setNewTitle(""); }}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              paddingBottom: insets.bottom + 24,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
          <Text style={[styles.sheetTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Новая тема
          </Text>
          <TextInput
            style={[
              styles.sheetInput,
              {
                backgroundColor: colors.muted,
                borderColor: createError ? colors.destructive : colors.border,
                color: colors.foreground,
                borderRadius: colors.radius,
                fontFamily: "Inter_400Regular",
              },
            ]}
            placeholder="Название темы..."
            placeholderTextColor={colors.mutedForeground}
            value={newTitle}
            onChangeText={(t) => { setNewTitle(t); setCreateError(""); }}
            maxLength={150}
            multiline
            autoFocus
          />
          {createError ? (
            <Text style={[styles.createError, { color: colors.destructive, fontFamily: "Inter_400Regular" }]}>
              {createError}
            </Text>
          ) : null}
          <TouchableOpacity
            style={[
              styles.createBtn,
              {
                backgroundColor: newTitle.trim() ? colors.primary : colors.muted,
                borderRadius: colors.radius,
              },
            ]}
            onPress={handleCreate}
            disabled={!newTitle.trim() || creating}
          >
            {creating ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.createBtnText, { color: newTitle.trim() ? colors.primaryForeground : colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                Создать
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  addBtn: { padding: 8 },
  searchWrap: {},
  searchInner: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 15, paddingHorizontal: 10 },
  loader: { flex: 1, justifyContent: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, gap: 12 },
  errorText: { fontSize: 15, textAlign: "center", paddingHorizontal: 32 },
  retryBtn: { paddingHorizontal: 24, paddingVertical: 10, marginTop: 4 },
  emptyText: { fontSize: 15, marginTop: 8 },
  list: { flexGrow: 1 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetTitle: { fontSize: 22, marginBottom: 16 },
  sheetInput: {
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 8,
  },
  createError: { fontSize: 13, marginBottom: 8 },
  createBtn: { paddingVertical: 14, alignItems: "center", marginTop: 8 },
  createBtnText: { fontSize: 16 },
});
