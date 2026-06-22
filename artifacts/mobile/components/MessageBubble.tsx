import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { Avatar } from "@/components/Avatar";

const API_BASE = "https://buzzlie-2.onrender.com";

export interface Message {
  id: number;
  user_id: number;
  username: string;
  avatar: string | null;
  text: string;
  image_url: string | null;
  created_at: string;
}

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  isAdmin: boolean;
  onLongPress?: () => void;
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export function MessageBubble({ message, isOwn, isAdmin, onLongPress }: MessageBubbleProps) {
  const colors = useColors();
  const [imgError, setImgError] = useState(false);
  const imageUri = message.image_url
    ? message.image_url.startsWith("http")
      ? message.image_url
      : `${API_BASE}${message.image_url}`
    : null;

  return (
    <View style={[styles.wrapper, isOwn && styles.wrapperOwn]}>
      {!isOwn && <Avatar uri={message.avatar} username={message.username} size={32} />}
      <TouchableOpacity
        style={[
          styles.bubble,
          {
            backgroundColor: isOwn ? colors.primary : colors.card,
            borderColor: isOwn ? "transparent" : colors.border,
            borderRadius: colors.radius + 4,
          },
          Platform.OS === "web" && { maxWidth: 320 },
        ]}
        onLongPress={onLongPress}
        activeOpacity={0.85}
        delayLongPress={500}
      >
        {!isOwn && (
          <Text style={[styles.username, { color: colors.primary, fontFamily: "Inter_600SemiBold" }]}>
            {message.username}
          </Text>
        )}
        {imageUri && !imgError && (
          <Image
            source={{ uri: imageUri }}
            style={[styles.image, { borderRadius: colors.radius }]}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        )}
        {imageUri && imgError && (
          <View
            style={[
              styles.imagePlaceholder,
              { borderRadius: colors.radius, backgroundColor: isOwn ? "rgba(255,255,255,0.15)" : colors.border },
            ]}
          >
            <Feather name="image" size={24} color={isOwn ? "rgba(255,255,255,0.5)" : colors.mutedForeground} />
            <Text style={{ fontSize: 11, color: isOwn ? "rgba(255,255,255,0.45)" : colors.mutedForeground, marginTop: 4 }}>
              Фото недоступно
            </Text>
          </View>
        )}
        {message.text ? (
          <Text
            style={[
              styles.text,
              {
                color: isOwn ? colors.primaryForeground : colors.foreground,
                fontFamily: "Inter_400Regular",
              },
            ]}
          >
            {message.text}
          </Text>
        ) : null}
        <View style={[styles.timeLine, isOwn && styles.timeLineOwn]}>
          <Text style={[styles.time, { color: isOwn ? "rgba(255,255,255,0.65)" : colors.mutedForeground }]}>
            {formatTime(message.created_at)}
          </Text>
          {(isOwn || isAdmin) && onLongPress && (
            <Feather name="trash-2" size={11} color={isOwn ? "rgba(255,255,255,0.55)" : colors.mutedForeground} />
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginVertical: 3,
    paddingHorizontal: 12,
  },
  wrapperOwn: {
    flexDirection: "row-reverse",
  },
  bubble: {
    maxWidth: "75%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  username: { fontSize: 12, marginBottom: 3 },
  image: { width: 220, height: 180, marginBottom: 6 },
  imagePlaceholder: { width: 220, height: 100, marginBottom: 6, alignItems: "center", justifyContent: "center" },
  text: { fontSize: 15, lineHeight: 21 },
  timeLine: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  timeLineOwn: { justifyContent: "flex-end" },
  time: { fontSize: 11 },
});
