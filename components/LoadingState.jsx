import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../utils/theme";

export default function LoadingState({ message = "Loading..." }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    marginTop: 12,
    color: COLORS.muted,
    fontSize: 15,
    fontWeight: "600",
  },
});
