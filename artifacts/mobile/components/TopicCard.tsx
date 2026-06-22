import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useColors } from "@/hooks/useColors";

export interface Topic {
  id: number;
  title: string;
  creator_id: number;
  creator_username: string;
  created_at: string;
  message_count: number;
  is_pinned: boolean;
}

interface TopicCardProps {
  topic: Topic;
  onPress: () => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days}д назад`;
  if (hours > 0) return `${hours}ч назад`;
  if (minutes > 0) return `${minutes}м назад`;
  return "только что";
}

export function TopicCard({ topic, onPress }: TopicCardProps) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.row}>
        <View style={styles.content}>
          {topic.is_pinned && (
            <View style={[styles.pinnedBadge, { backgroundColor: colors.primary + "22" }]}>
              <Feather name="bookmark" size={10} color={colors.primary} />
              <Text style={[styles.pinnedText, { color: colors.primary }]}>Закреплено</Text>
            </View>
          )}
          <Text
            style={[styles.title, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}
            numberOfLines={2}
          >
            {topic.title}
          </Text>
          <View style={styles.meta}>
            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {topic.creator_username}
            </Text>
            <Text style={[styles.dot, { color: colors.mutedForeground }]}>·</Text>
            <Text style={[styles.metaText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {timeAgo(topic.created_at)}
            </Text>
          </View>
        </View>
        <View style={styles.right}>
          <Feather name="message-circle" size={14} color={colors.mutedForeground} />
          <Text style={[styles.count, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            {topic.message_count}
          </Text>
          <Feather name="chevron-right" size={16} color={colors.border} style={{ marginTop: 8 }} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 5,
    padding: 16,
    borderWidth: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  content: { flex: 1 },
  pinnedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 6,
  },
  pinnedText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  title: { fontSize: 15, lineHeight: 22, marginBottom: 6 },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { fontSize: 13 },
  dot: { fontSize: 13 },
  right: { alignItems: "center", gap: 4, marginLeft: 12 },
  count: { fontSize: 13 },
});
