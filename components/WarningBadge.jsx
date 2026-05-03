import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../utils/theme";

export default function WarningBadge({ label = "Warning", color = COLORS.warning }) {
  return (
    <View style={[styles.badge, { backgroundColor: `${color}20` }]}>
      <Ionicons name="warning-outline" size={14} color={color} />
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    marginTop: 8,
  },
  text: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: "800",
  },
});
