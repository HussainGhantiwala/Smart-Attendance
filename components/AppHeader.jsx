import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { goBackOrReplace } from "../utils/navigation";
import { COLORS, GRADIENTS, sharedStyles } from "../utils/theme";

export default function AppHeader({ title, subtitle, showBack = true, onBackPress, actions = [], fallbackHref = "/" }) {
  return (
    <LinearGradient colors={GRADIENTS.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={sharedStyles.header}>
      <View style={styles.glowOrb} />
      <View style={styles.leftArea}>
        {showBack ? (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onBackPress || (() => goBackOrReplace(fallbackHref))}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconSpacer} />
        )}
        <View style={styles.titleWrap}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      <View style={styles.actionRow}>
        {actions.map((action) => (
          <TouchableOpacity
            key={action.icon}
            style={styles.iconButton}
            onPress={action.onPress}
          >
            <Ionicons name={action.icon} size={20} color={COLORS.white} />
          </TouchableOpacity>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  leftArea: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    zIndex: 1,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    zIndex: 1,
  },
  glowOrb: {
    position: "absolute",
    right: -30,
    top: -20,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: "800",
  },
  subtitle: {
    color: COLORS.white,
    opacity: 0.84,
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.20)",
  },
  iconSpacer: {
    width: 48,
  },
});
