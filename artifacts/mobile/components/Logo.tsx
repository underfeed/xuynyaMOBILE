import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export function Logo({ size = "md" }: LogoProps) {
  const colors = useColors();
  const sizes = { sm: 20, md: 28, lg: 40 };
  const imgSizes = { sm: 24, md: 34, lg: 48 };
  const fs = sizes[size];
  const imgSize = imgSizes[size];
  return (
    <View style={styles.row}>
      <Image
        source={require("../assets/images/logo.png")}
        style={{ width: imgSize, height: imgSize, marginRight: 8 }}
        resizeMode="contain"
      />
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
