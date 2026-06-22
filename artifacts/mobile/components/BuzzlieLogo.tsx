import React from "react";
import Svg, { Circle, Path, Polygon } from "react-native-svg";

interface BuzzlieLogoProps {
  size?: number;
}

export function BuzzlieLogo({ size = 40 }: BuzzlieLogoProps) {
  const s = size;
  return (
    <Svg width={s} height={s} viewBox="0 0 100 100" fill="none">
      {/* Main "B" body — rounded left side */}
      <Path
        d="M18 12 C10 12 6 18 6 26 L6 74 C6 82 10 88 18 88 L52 88 C62 88 72 82 72 70 C72 62 68 56 60 53 C68 50 72 44 72 36 C72 24 62 12 52 12 Z"
        fill="#6355d4"
      />
      {/* Upper bump of B */}
      <Path
        d="M52 12 C62 12 72 19 72 36 C72 44 68 50 60 53 L18 53 L18 12 Z"
        fill="#7166dc"
      />
      {/* Lower bump of B */}
      <Path
        d="M52 88 C62 88 72 81 72 70 C72 62 68 56 60 53 L18 53 L18 88 Z"
        fill="#5548c8"
      />
      {/* Play triangle — white */}
      <Polygon
        points="30,34 30,52 46,43"
        fill="white"
        opacity={0.95}
      />
      {/* Sound wave 1 */}
      <Path
        d="M78 38 C84 42 84 58 78 62"
        stroke="#6355d4"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Sound wave 2 */}
      <Path
        d="M85 30 C95 37 95 63 85 70"
        stroke="#6355d4"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
