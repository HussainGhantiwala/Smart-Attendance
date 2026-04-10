import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../utils/theme";
import { getPercentageColor } from "../utils/date";

export default function ProgressBar({ percentage = 0, height = 10, showLabel = false }) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const fillColor = getPercentageColor(clamped);

  return (
    <View>
      <View style={[styles.track, { height }]}>
        <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: fillColor }]} />
      </View>
      {showLabel ? <Text style={[styles.label, { color: fillColor }]}>{clamped.toFixed(1)}%</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: COLORS.accent,
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
  label: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "700",
  },
});
