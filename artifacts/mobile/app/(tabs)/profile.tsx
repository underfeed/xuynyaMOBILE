import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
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

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, token, logout, refreshUser } = useAuth();
  const [editingBio, setEditingBio] = useState(false);
  const [bio, setBio] = useState(user?.bio ?? "");
  const [savingBio, setSavingBio] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + webTopInset }]}>
        <View style={styles.guestContainer}>
          <Feather name="user" size={56} color={colors.border} />
          <Text style={[styles.guestTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Войдите, чтобы продолжить
          </Text>
          <TouchableOpacity
            style={[styles.loginBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={() => router.push("/auth" as any)}
          >
            <Text style={{ color: colors.primaryForeground, fontFamily: "Inter_600SemiBold", fontSize: 16 }}>
              Войти / Зарегистрироваться
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const saveBio = async () => {
    setSavingBio(true);
    try {
      const res = await fetch(`${API_BASE}/api/users/me/bio`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bio }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.detail || "Ошибка");
      }
      await refreshUser();
      setEditingBio(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e: any) {
      Alert.alert("Ошибка", e.message);
    } finally {
      setSavingBio(false);
    }
  };

  const pickAvatar = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Нет доступа к галерее");
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      if (Platform.OS === "web") {
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        formData.append("file", blob, "avatar.jpg");
      } else {
        formData.append("file", {
          uri: asset.uri,
          type: "image/jpeg",
          name: "avatar.jpg",
        } as any);
      }
      const res = await fetch(`${API_BASE}/api/users/me/avatar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.detail || "Ошибка загрузки");
      }
      await refreshUser();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e: any) {
      Alert.alert("Ошибка", e.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Выйти?", "Вы уверены, что хотите выйти?", [
      { text: "Отмена", style: "cancel" },
      { text: "Выйти", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 90) }}
      showsVerticalScrollIndicator={false}
    >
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
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          Профиль
        </Text>
        <TouchableOpacity onPress={handleLogout}>
          <Feather name="log-out" size={22} color={colors.destructive} />
        </TouchableOpacity>
      </View>

      {/* Avatar & Name */}
      <View style={styles.avatarSection}>
        <TouchableOpacity onPress={pickAvatar} style={styles.avatarWrapper}>
          {uploadingAvatar ? (
            <View style={[styles.avatarLoading, { backgroundColor: colors.muted, borderRadius: 48 }]}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : (
            <Avatar uri={user.avatar} username={user.username} size={88} />
          )}
          <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
            <Feather name="camera" size={14} color="#fff" />
          </View>
        </TouchableOpacity>
        <Text style={[styles.username, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          {user.username}
        </Text>
        {user.login && (
          <Text style={[styles.login, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            @{user.login}
          </Text>
        )}
        {user.is_admin && (
          <View style={[styles.adminBadge, { backgroundColor: colors.primary + "22" }]}>
            <Text style={[styles.adminText, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
              Администратор
            </Text>
          </View>
        )}
      </View>

      {/* Bio */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            О себе
          </Text>
          <TouchableOpacity onPress={() => { setEditingBio(!editingBio); setBio(user.bio ?? ""); }}>
            <Feather name={editingBio ? "x" : "edit-2"} size={18} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
        {editingBio ? (
          <>
            <TextInput
              style={[
                styles.bioInput,
                {
                  backgroundColor: colors.muted,
                  color: colors.foreground,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                  fontFamily: "Inter_400Regular",
                },
              ]}
              value={bio}
              onChangeText={setBio}
              placeholder="Расскажите о себе..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              maxLength={300}
            />
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
              onPress={saveBio}
              disabled={savingBio}
            >
              {savingBio ? (
                <ActivityIndicator color={colors.primaryForeground} />
              ) : (
                <Text style={{ color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }}>Сохранить</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <Text style={[styles.bioText, { color: user.bio ? colors.foreground : colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {user.bio || "Не указано"}
          </Text>
        )}
      </View>

      {/* Settings link */}
      <TouchableOpacity
        style={[styles.settingsBtn, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
        onPress={() => router.push("/settings" as any)}
      >
        <Feather name="settings" size={20} color={colors.mutedForeground} />
        <Text style={[styles.settingsBtnText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
          Настройки аккаунта
        </Text>
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 24 },
  avatarSection: { alignItems: "center", paddingVertical: 28, gap: 8 },
  avatarWrapper: { position: "relative", marginBottom: 4 },
  avatarLoading: { width: 88, height: 88, alignItems: "center", justifyContent: "center" },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  username: { fontSize: 22 },
  login: { fontSize: 15, marginTop: -4 },
  adminBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6, marginTop: 4 },
  adminText: { fontSize: 13 },
  section: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
  },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 16 },
  bioInput: {
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: 10,
  },
  saveBtn: { paddingVertical: 12, alignItems: "center" },
  bioText: { fontSize: 15, lineHeight: 22 },
  settingsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
  },
  settingsBtnText: { flex: 1, fontSize: 16 },
  guestContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingTop: 120 },
  guestTitle: { fontSize: 20 },
  loginBtn: { paddingHorizontal: 28, paddingVertical: 14 },
});
