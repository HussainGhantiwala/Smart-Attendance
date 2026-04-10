import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { COLORS, sharedStyles } from "../utils/theme";

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Text style={styles.title}>Screen not found</Text>
      <Text style={styles.subtitle}>The page you requested does not exist.</Text>
      <TouchableOpacity style={sharedStyles.button} onPress={() => router.replace("/")}>
        <Text style={styles.buttonText}>Go Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.dark,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.dark,
    opacity: 0.7,
    marginBottom: 24,
    textAlign: "center",
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
  },
});
