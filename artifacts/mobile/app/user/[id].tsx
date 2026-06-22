import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/Avatar";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

const API_BASE = "https://buzzlie-2.onrender.com";

interface PublicUser {
  id: number;
  username: string;
  avatar: string | null;
  bio: string | null;
  is_admin: boolean;
  muted_until: string | null;
}

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user: me, token } = useAuth();
  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [muteHours, setMuteHours] = useState("1");
  const [muting, setMuting] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  useEffect(() => {
    fetch(`${API_BASE}/api/users/${id}`)
      .then((r) => r.json())
      .then((d) => setProfile(d))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleMute = async (hours: number) => {
    if (!token || !me?.is_admin) return;
    setMuting(true);
    try {
      const res = await fetch(`${API_BASE}/api/users/admin/mute/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ hours }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Ошибка");
      setProfile((p) => p ? { ...p, muted_until: data.muted_until } : p);
      Alert.alert("Готово", hours === 0 ? "Мут снят" : `Пользователь замьючен на ${hours}ч`);
    } catch (e: any) {
      Alert.alert("Ошибка", e.message);
    } finally {
      setMuting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Пользователь не найден</Text>
      </View>
    );
  }

  const isMuted = profile.muted_until && new Date(profile.muted_until) > new Date();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 60 }}
    >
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
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          Профиль
        </Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.profileSection}>
        <Avatar uri={profile.avatar} username={profile.username} size={80} />
        <Text style={[styles.username, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          {profile.username}
        </Text>
        {profile.is_admin && (
          <View style={[styles.adminBadge, { backgroundColor: colors.primary + "22" }]}>
            <Text style={[styles.adminText, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
              Администратор
            </Text>
          </View>
        )}
        {isMuted && (
          <View style={[styles.mutedBadge, { backgroundColor: colors.destructive + "22" }]}>
            <Feather name="volume-x" size={12} color={colors.destructive} />
            <Text style={[styles.mutedText, { color: colors.destructive, fontFamily: "Inter_500Medium" }]}>
              Замьючен до {new Date(profile.muted_until!).toLocaleString("ru-RU")}
            </Text>
          </View>
        )}
        {profile.bio ? (
          <Text style={[styles.bio, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
            {profile.bio}
          </Text>
        ) : null}
      </View>

      {/* Admin Panel */}
      {me?.is_admin && !profile.is_admin && (
        <View style={[styles.adminPanel, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.adminPanelTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Управление
          </Text>
          <View style={styles.muteRow}>
            <TextInput
              style={[
                styles.hoursInput,
                {
                  backgroundColor: colors.muted,
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius,
                  fontFamily: "Inter_400Regular",
                },
              ]}
              value={muteHours}
              onChangeText={setMuteHours}
              keyboardType="number-pad"
              placeholder="часы"
              placeholderTextColor={colors.mutedForeground}
            />
            <TouchableOpacity
              style={[styles.muteBtn, { backgroundColor: colors.destructive, borderRadius: colors.radius }]}
              onPress={() => handleMute(Number(muteHours) || 1)}
              disabled={muting}
            >
              {muting ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
                  Замьютить
                </Text>
              )}
            </TouchableOpacity>
            {isMuted && (
              <TouchableOpacity
                style={[styles.unmuteBtn, { backgroundColor: colors.muted, borderColor: colors.border, borderRadius: colors.radius }]}
                onPress={() => handleMute(0)}
                disabled={muting}
              >
                <Text style={{ color: colors.foreground, fontFamily: "Inter_500Medium", fontSize: 14 }}>
                  Снять мут
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 20 },
  profileSection: { alignItems: "center", paddingVertical: 28, paddingHorizontal: 24, gap: 8 },
  username: { fontSize: 22 },
  adminBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6 },
  adminText: { fontSize: 13 },
  mutedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  mutedText: { fontSize: 13 },
  bio: { fontSize: 15, lineHeight: 22, textAlign: "center" },
  adminPanel: {
    marginHorizontal: 16,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  adminPanelTitle: { fontSize: 16 },
  muteRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  hoursInput: {
    width: 70,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 15,
    borderWidth: 1,
    textAlign: "center",
  },
  muteBtn: { paddingHorizontal: 16, height: 44, alignItems: "center", justifyContent: "center" },
  unmuteBtn: {
    paddingHorizontal: 14,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
