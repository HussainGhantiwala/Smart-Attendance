import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import AnimatedPressable from "./AnimatedPressable";
import { COLORS, SHADOWS } from "../utils/theme";

export default function RoleButton({ icon, label, onPress, hint, accentColors = ["rgba(255,255,255,0.98)", "rgba(255,255,255,0.92)"] }) {
  return (
    <AnimatedPressable style={styles.button} onPress={onPress}>
      <LinearGradient colors={accentColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.surface}>
        <View style={styles.leadingIcon}>
          <Ionicons name={icon} size={22} color={COLORS.primary} />
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.text}>{label}</Text>
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </View>
        <View style={styles.chevronWrap}>
          <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    marginBottom: 16,
    ...SHADOWS.strong,
  },
  surface: {
    borderRadius: 26,
    paddingVertical: 18,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.72)",
    overflow: "hidden",
  },
  leadingIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(31,77,140,0.10)",
    borderWidth: 1,
    borderColor: "rgba(31,77,140,0.12)",
  },
  textWrap: {
    flex: 1,
    marginLeft: 16,
  },
  text: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: "800",
  },
  hint: {
    marginTop: 5,
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  chevronWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(31,77,140,0.08)",
  },
});
