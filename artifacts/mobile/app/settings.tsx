import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

const API_BASE = "https://buzzlie-2.onrender.com";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, token, refreshUser } = useAuth();

  const [newUsername, setNewUsername] = useState("");
  const [usernameSaving, setUsernameSaving] = useState(false);
  const [usernameError, setUsernameError] = useState("");

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdError, setPwdError] = useState("");

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const changeUsername = async () => {
    if (!newUsername.trim()) return;
    setUsernameSaving(true);
    setUsernameError("");
    try {
      const res = await fetch(`${API_BASE}/api/users/me/username`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ new_username: newUsername.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Ошибка");
      await refreshUser();
      setNewUsername("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Готово", "Никнейм изменён");
    } catch (e: any) {
      setUsernameError(e.message);
    } finally {
      setUsernameSaving(false);
    }
  };

  const changePassword = async () => {
    if (!currentPwd || !newPwd) return;
    if (newPwd.length < 4) {
      setPwdError("Пароль должен быть не менее 4 символов");
      return;
    }
    setPwdSaving(true);
    setPwdError("");
    try {
      const res = await fetch(`${API_BASE}/api/users/me/password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ current_password: currentPwd, new_password: newPwd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Ошибка");
      setCurrentPwd("");
      setNewPwd("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Готово", "Пароль изменён");
    } catch (e: any) {
      setPwdError(e.message);
    } finally {
      setPwdSaving(false);
    }
  };

  if (!user) {
    router.replace("/auth" as any);
    return null;
  }

  const inputStyle = (hasError: boolean) => [
    styles.input,
    {
      backgroundColor: colors.muted,
      borderColor: hasError ? colors.destructive : colors.border,
      color: colors.foreground,
      borderRadius: colors.radius,
      fontFamily: "Inter_400Regular",
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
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
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
          Настройки
        </Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.content}>
        {/* Change Username */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Изменить никнейм
          </Text>
          <Text style={[styles.cardSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Текущий: {user.username}
          </Text>
          <TextInput
            style={inputStyle(!!usernameError)}
            placeholder="Новый никнейм"
            placeholderTextColor={colors.mutedForeground}
            value={newUsername}
            onChangeText={(t) => { setNewUsername(t); setUsernameError(""); }}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {usernameError ? (
            <Text style={[styles.errText, { color: colors.destructive, fontFamily: "Inter_400Regular" }]}>
              {usernameError}
            </Text>
          ) : null}
          <TouchableOpacity
            style={[
              styles.btn,
              {
                backgroundColor: newUsername.trim() ? colors.primary : colors.muted,
                borderRadius: colors.radius,
              },
            ]}
            onPress={changeUsername}
            disabled={!newUsername.trim() || usernameSaving}
          >
            {usernameSaving ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.btnText, { color: newUsername.trim() ? colors.primaryForeground : colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                Сохранить
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Change Password */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Изменить пароль
          </Text>
          <TextInput
            style={inputStyle(!!pwdError)}
            placeholder="Текущий пароль"
            placeholderTextColor={colors.mutedForeground}
            value={currentPwd}
            onChangeText={(t) => { setCurrentPwd(t); setPwdError(""); }}
            secureTextEntry
          />
          <TextInput
            style={inputStyle(!!pwdError)}
            placeholder="Новый пароль (мин. 4 символа)"
            placeholderTextColor={colors.mutedForeground}
            value={newPwd}
            onChangeText={(t) => { setNewPwd(t); setPwdError(""); }}
            secureTextEntry
          />
          {pwdError ? (
            <Text style={[styles.errText, { color: colors.destructive, fontFamily: "Inter_400Regular" }]}>
              {pwdError}
            </Text>
          ) : null}
          <TouchableOpacity
            style={[
              styles.btn,
              {
                backgroundColor: currentPwd && newPwd ? colors.primary : colors.muted,
                borderRadius: colors.radius,
              },
            ]}
            onPress={changePassword}
            disabled={!currentPwd || !newPwd || pwdSaving}
          >
            {pwdSaving ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.btnText, { color: currentPwd && newPwd ? colors.primaryForeground : colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                Изменить пароль
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  content: { padding: 16, gap: 14 },
  card: { padding: 16, borderWidth: 1, gap: 12 },
  cardTitle: { fontSize: 17 },
  cardSub: { fontSize: 13, marginTop: -6 },
  input: { height: 50, paddingHorizontal: 14, fontSize: 15, borderWidth: 1 },
  errText: { fontSize: 13, marginTop: -4 },
  btn: { height: 50, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 16 },
});
