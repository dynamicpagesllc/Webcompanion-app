import { View, StyleSheet } from "react-native";
import Svg, { Defs, Pattern, Rect, Circle } from "react-native-svg";

/**
 * Full-screen circuit-board dot grid background — matches the website's CSS grid pattern.
 * Renders a 32×32 grid of faint cyan dots over the dark navy background.
 */
export default function CircuitBackground() {
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFillObject}>
        <Defs>
          <Pattern id="grid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
            {/* Grid lines */}
            <Rect x="0" y="0" width="32" height="1" fill="rgba(0,210,255,0.025)" />
            <Rect x="0" y="0" width="1" height="32" fill="rgba(0,210,255,0.025)" />
            {/* Center dot */}
            <Circle cx="16" cy="16" r="1" fill="rgba(0,210,255,0.12)" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#grid)" />
      </Svg>
    </View>
  );
}
