import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { COLORS, sharedStyles } from "../utils/theme";

export default function EmptyState({ icon = "folder-open-outline", title, subtitle }) {
  return (
    <View style={[sharedStyles.card, styles.container]}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={34} color={COLORS.secondary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 32,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(43,108,176,0.08)",
    borderWidth: 1,
    borderColor: "rgba(43,108,176,0.10)",
  },
  title: {
    marginTop: 12,
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.dark,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 8,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 20,
  },
});
