import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function AuthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginVal, setLoginVal] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handle = async () => {
    setError("");
    if (!loginVal.trim() || !password.trim()) {
      setError("Заполните все поля");
      return;
    }
    if (mode === "register" && !username.trim()) {
      setError("Укажите никнейм");
      return;
    }
    setLoading(true);
    try {
      if (mode === "login") {
        await login(loginVal.trim(), password);
      } else {
        await register(loginVal.trim(), username.trim(), password);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/" as any);
    } catch (e: any) {
      setError(e.message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.muted,
      borderColor: error ? colors.destructive : colors.border,
      color: colors.foreground,
      borderRadius: colors.radius,
      fontFamily: "Inter_400Regular",
    },
  ];

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.inner,
          { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 40, paddingBottom: insets.bottom + 40 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoWrap}>
          <Logo size="lg" />
          <Text style={[styles.tagline, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Форум для всех
          </Text>
        </View>

        {/* Tabs */}
        <View style={[styles.tabs, { backgroundColor: colors.muted, borderRadius: colors.radius }]}>
          {(["login", "register"] as const).map((m) => (
            <TouchableOpacity
              key={m}
              style={[
                styles.tab,
                { borderRadius: colors.radius - 2 },
                mode === m && { backgroundColor: colors.card, shadowColor: colors.foreground },
              ]}
              onPress={() => { setMode(m); setError(""); }}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: mode === m ? colors.foreground : colors.mutedForeground,
                    fontFamily: mode === m ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}
              >
                {m === "login" ? "Войти" : "Регистрация"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.form}>
          <View>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              Логин
            </Text>
            <TextInput
              style={inputStyle}
              placeholder="Ваш логин"
              placeholderTextColor={colors.mutedForeground}
              value={loginVal}
              onChangeText={(t) => { setLoginVal(t); setError(""); }}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {mode === "register" && (
            <View>
              <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                Никнейм
              </Text>
              <TextInput
                style={inputStyle}
                placeholder="Отображаемое имя"
                placeholderTextColor={colors.mutedForeground}
                value={username}
                onChangeText={(t) => { setUsername(t); setError(""); }}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          )}

          <View>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              Пароль
            </Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={[inputStyle, { flex: 1 }]}
                placeholder="Не менее 4 символов"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={(t) => { setPassword(t); setError(""); }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={[styles.eyeBtn, { backgroundColor: colors.muted, borderColor: colors.border, borderRadius: colors.radius }]}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          </View>

          {error ? (
            <Text style={[styles.error, { color: colors.destructive, fontFamily: "Inter_400Regular" }]}>
              {error}
            </Text>
          ) : null}

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={handle}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.submitText, { color: colors.primaryForeground, fontFamily: "Inter_700Bold" }]}>
                {mode === "login" ? "Войти" : "Зарегистрироваться"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { paddingHorizontal: 24, gap: 24 },
  logoWrap: { alignItems: "center", gap: 6 },
  tagline: { fontSize: 15 },
  tabs: {
    flexDirection: "row",
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  tabText: { fontSize: 15 },
  form: { gap: 16 },
  label: { fontSize: 13, marginBottom: 6 },
  input: {
    height: 50,
    paddingHorizontal: 14,
    fontSize: 15,
    borderWidth: 1,
  },
  passwordWrap: { flexDirection: "row", gap: 8 },
  eyeBtn: { width: 50, height: 50, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  error: { fontSize: 14, textAlign: "center" },
  submitBtn: { height: 54, alignItems: "center", justifyContent: "center", marginTop: 4 },
  submitText: { fontSize: 17 },
});
