import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { COLORS, sharedStyles } from "../utils/theme";

export default function EmptyState({ icon = "folder-open-outline", title, subtitle }) {
  return (
    <View style={[sharedStyles.card, styles.container]}>
      <Ionicons name={icon} size={42} color={COLORS.secondary} />
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: 28,
  },
  title: {
    marginTop: 12,
    fontSize: 18,
    fontWeight: "700",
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
