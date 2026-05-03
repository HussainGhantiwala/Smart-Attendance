import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { COLORS, getStatusColor } from "../utils/theme";

export default function ProgressBar({ percentage = 0, height = 10, showLabel = false }) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const fillColor = getStatusColor(clamped);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: clamped,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [clamped, progress]);

  const width = progress.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <View>
      <View style={[styles.track, { height }]}>
        <Animated.View style={[styles.fill, { width, backgroundColor: fillColor }]} />
      </View>
      {showLabel ? <Text style={[styles.label, { color: fillColor }]}>{clamped.toFixed(1)}%</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: "#E7E1F4",
    borderRadius: 999,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
  label: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "800",
  },
});
