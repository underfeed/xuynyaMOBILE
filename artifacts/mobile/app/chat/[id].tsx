import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessageBubble, type Message } from "@/components/MessageBubble";
import { useAuth } from "@/contexts/AuthContext";
import { uploadChatImage } from "@/lib/supabase";
import { useColors } from "@/hooks/useColors";

const API_BASE = "https://buzzlie-2.onrender.com";

interface Topic {
  id: number;
  title: string;
  creator_id: number;
  creator_username: string;
  is_pinned: boolean;
  message_count: number;
  created_at: string;
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const topicId = Number(id);
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, token } = useAuth();

  const [topic, setTopic] = useState<Topic | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const fetchTopic = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/topics/${topicId}`);
      if (res.ok) setTopic(await res.json());
    } catch {}
  }, [topicId]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/topics/${topicId}/messages`);
      if (res.ok) {
        const data: Message[] = await res.json();
        setMessages(data.reverse());
      }
    } catch {}
  }, [topicId]);

  useEffect(() => {
    Promise.all([fetchTopic(), fetchMessages()]).finally(() => setLoading(false));
  }, [fetchTopic, fetchMessages]);

  // WebSocket
  useEffect(() => {
    if (Platform.OS === "web") return; // WebSocket on web needs special handling
    const wsBase = API_BASE.replace("https://", "wss://").replace("http://", "ws://");
    const wsUrl = `${wsBase}/ws/${topicId}${token ? `?token=${token}` : ""}`;
    let ws: WebSocket;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    const connect = () => {
      ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      ws.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload.type === "message") {
            const msg: Message = {
              id: payload.id,
              user_id: payload.user_id,
              username: payload.username,
              avatar: payload.avatar,
              text: payload.text,
              image_url: payload.image_url,
              created_at: payload.created_at,
            };
            setMessages((prev) => {
              if (prev.some((m) => m.id === msg.id)) return prev;
              return [msg, ...prev];
            });
          } else if (payload.type === "message_deleted") {
            setMessages((prev) => prev.filter((m) => m.id !== payload.id));
          }
        } catch {}
      };
      ws.onclose = () => {
        reconnectTimer = setTimeout(connect, 3000);
      };
    };

    connect();
    return () => {
      clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, [topicId, token]);

  const sendMessage = async () => {
    if (!text.trim() || !token) return;
    const msgText = text.trim();
    setText("");
    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/topics/${topicId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: msgText }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.detail || "Ошибка");
      }
      const msg: Message = await res.json();
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [msg, ...prev];
      });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e: any) {
      setText(msgText);
      Alert.alert("Ошибка", e.message);
    } finally {
      setSending(false);
    }
  };

  const pickImage = async () => {
    if (!token) return;
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Нет доступа к галерее");
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    setSending(true);
    try {
      // 1. Загружаем в Supabase Storage, получаем публичный URL
      const publicUrl = await uploadChatImage(asset.uri);

      // 2. Отправляем публичный URL через WebSocket как обычное сообщение
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ text: "", image_url: publicUrl }));
      } else {
        // Fallback: REST если WS недоступен (например на web)
        const res = await fetch(`${API_BASE}/api/topics/${topicId}/messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ text: "", image_url: publicUrl }),
        });
        if (!res.ok) {
          const d = await res.json();
          throw new Error(d.detail || "Ошибка");
        }
        const msg: Message = await res.json();
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [msg, ...prev];
        });
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e: any) {
      Alert.alert("Ошибка", e.message);
    } finally {
      setSending(false);
    }
  };

  const deleteMessage = (msg: Message) => {
    if (!user) return;
    if (msg.user_id !== user.id && !user.is_admin) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert("Удалить сообщение?", undefined, [
      { text: "Отмена", style: "cancel" },
      {
        text: "Удалить",
        style: "destructive",
        onPress: async () => {
          try {
            await fetch(`${API_BASE}/api/topics/${topicId}/messages/${msg.id}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${token}` },
            });
            setMessages((prev) => prev.filter((m) => m.id !== msg.id));
          } catch {}
        },
      },
    ]);
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Custom Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + webTopInset,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text
            style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}
            numberOfLines={1}
          >
            {topic?.title ?? "Загрузка..."}
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {topic ? `${topic.message_count} сообщений` : ""}
          </Text>
        </View>
        {topic?.is_pinned && (
          <Feather name="bookmark" size={18} color={colors.primary} style={{ marginRight: 4 }} />
        )}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <FlatList
          inverted
          data={messages}
          keyExtractor={(m) => String(m.id)}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              isOwn={user?.id === item.user_id}
              isAdmin={!!user?.is_admin}
              onLongPress={() => deleteMessage(item)}
            />
          )}
          contentContainerStyle={[
            styles.messageList,
            { paddingTop: 12 },
          ]}
          scrollEnabled={!!messages.length}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Feather name="message-circle" size={40} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Нет сообщений. Будьте первым!
              </Text>
            </View>
          }
        />

        {/* Input bar */}
        {token ? (
          <View
            style={[
              styles.inputBar,
              {
                backgroundColor: colors.background,
                borderTopColor: colors.border,
                paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 8),
              },
            ]}
          >
            <TouchableOpacity onPress={pickImage} style={styles.iconBtn} disabled={sending}>
              <Feather name="image" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.muted,
                  borderColor: colors.border,
                  color: colors.foreground,
                  borderRadius: colors.radius + 8,
                  fontFamily: "Inter_400Regular",
                },
              ]}
              placeholder="Написать сообщение..."
              placeholderTextColor={colors.mutedForeground}
              value={text}
              onChangeText={setText}
              multiline
              maxLength={2000}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                {
                  backgroundColor: text.trim() ? colors.primary : colors.muted,
                  borderRadius: 22,
                },
              ]}
              onPress={sendMessage}
              disabled={!text.trim() || sending}
            >
              {sending ? (
                <ActivityIndicator color={colors.primaryForeground} size="small" />
              ) : (
                <Feather name="send" size={18} color={text.trim() ? colors.primaryForeground : colors.mutedForeground} />
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View
            style={[
              styles.loginPrompt,
              {
                backgroundColor: colors.muted,
                borderTopColor: colors.border,
                paddingBottom: insets.bottom + 8,
              },
            ]}
          >
            <Text style={[styles.loginPromptText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Войдите, чтобы писать сообщения
            </Text>
            <TouchableOpacity onPress={() => router.push("/auth" as any)}>
              <Text style={[styles.loginLink, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
                Войти
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  backBtn: { padding: 6 },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 16 },
  headerSub: { fontSize: 12, marginTop: 1 },
  messageList: { paddingHorizontal: 4, paddingBottom: 8 },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 120,
    gap: 12,
    transform: [{ scaleY: -1 }],
  },
  emptyText: { fontSize: 15 },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 8,
    borderTopWidth: 1,
  },
  iconBtn: { padding: 8, marginBottom: 4 },
  textInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    maxHeight: 120,
  },
  sendBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  loginPrompt: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingTop: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  loginPromptText: { fontSize: 14 },
  loginLink: { fontSize: 14 },
});
