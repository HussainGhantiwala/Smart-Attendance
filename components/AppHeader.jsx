import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { goBackOrReplace } from "../utils/navigation";
import { COLORS, sharedStyles } from "../utils/theme";

export default function AppHeader({ title, subtitle, showBack = true, onBackPress, actions = [], fallbackHref = "/" }) {
  return (
    <View style={sharedStyles.header}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  leftArea: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    color: COLORS.white,
    opacity: 0.85,
    marginTop: 2,
    fontSize: 13,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    marginRight: 8,
  },
  iconSpacer: {
    width: 48,
  },
});
