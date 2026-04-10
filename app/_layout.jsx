import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, sharedStyles } from "../utils/theme";

export function ErrorBoundary({ error, retry }) {
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.errorMessage}>{error?.message || "Unexpected application error."}</Text>
      <TouchableOpacity style={sharedStyles.button} onPress={retry}>
        <Text style={sharedStyles.buttonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
        }}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: COLORS.background,
  },
  errorTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.dark,
    marginBottom: 12,
  },
  errorMessage: {
    color: COLORS.muted,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
});
