import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export function Logo({ size = "md" }: LogoProps) {
  const colors = useColors();
  const sizes = { sm: 20, md: 28, lg: 40 };
  const fs = sizes[size];
  return (
    <View style={styles.row}>
      <Text style={[styles.text, { fontSize: fs, color: colors.primary, fontFamily: "Inter_700Bold" }]}>
        buzzlie
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  text: { letterSpacing: -0.5 },
});
