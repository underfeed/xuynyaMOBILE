import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { BuzzlieLogo } from "@/components/BuzzlieLogo";
import { useColors } from "@/hooks/useColors";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

export function Logo({ size = "md" }: LogoProps) {
  const colors = useColors();
  const fontSizes = { sm: 20, md: 28, lg: 40 };
  const logoSizes = { sm: 28, md: 40, lg: 56 };
  return (
    <View style={styles.row}>
      <BuzzlieLogo size={logoSizes[size]} />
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
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  text: { letterSpacing: -0.5 },
});
