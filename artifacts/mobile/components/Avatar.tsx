import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

const API_BASE = "https://buzzlie-2.onrender.com";

interface AvatarProps {
  uri?: string | null;
  username?: string;
  size?: number;
}

export function Avatar({ uri, username, size = 40 }: AvatarProps) {
  const colors = useColors();
  const fullUri = uri ? (uri.startsWith("http") ? uri : `${API_BASE}${uri}`) : null;
  const initial = username ? username[0].toUpperCase() : "?";

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.primary,
        },
      ]}
    >
      {fullUri ? (
        <Image
          source={{ uri: fullUri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
        />
      ) : (
        <Text
          style={[
            styles.initial,
            {
              fontSize: size * 0.4,
              color: colors.primaryForeground,
              fontFamily: "Inter_600SemiBold",
            },
          ]}
        >
          {initial}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  initial: {},
});
