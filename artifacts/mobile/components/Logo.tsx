import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export function Logo({ size = "md" }: LogoProps) {
  const colors = useColors();
  const fontSizes = { sm: 20, md: 28, lg: 40 };
  const logoSizes = { sm: 28, md: 44, lg: 60 };
  const s = logoSizes[size];
  return (
    <View style={styles.row}>
      <Image
        source={require("../assets/images/logo_nobg.png")}
        style={{ width: s, height: s }}
        resizeMode="contain"
      />
      <Text
        style={[
          styles.text,
          { fontSize: fontSizes[size], color: colors.primary, fontFamily: "Inter_700Bold" },
        ]}
      >
        buzzlie
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  text: { letterSpacing: -0.5 },
});
