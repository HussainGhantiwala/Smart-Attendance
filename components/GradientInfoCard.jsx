import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { COLORS, GRADIENTS, SHADOWS } from "../utils/theme";

export default function GradientInfoCard({ children, style }) {
  return (
    <LinearGradient colors={GRADIENTS.primary} style={[styles.card, style]}>
      <View>{children}</View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    ...SHADOWS.strong,
  },
});
