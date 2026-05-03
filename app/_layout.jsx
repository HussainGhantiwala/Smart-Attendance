import { Stack } from "expo-router";
import { Component } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ToastProvider from "../components/ToastProvider";
import { COLORS, sharedStyles } from "../utils/theme";

class GlobalErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  retry = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return <ErrorFallback error={this.state.error} retry={this.retry} />;
    }

    return this.props.children;
  }
}

export function ErrorBoundary({ error, retry }) {
  return <ErrorFallback error={error} retry={retry} />;
}

function ErrorFallback({ error, retry }) {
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
    <GlobalErrorBoundary>
      <SafeAreaProvider>
        <ToastProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "slide_from_right",
            }}
          />
        </ToastProvider>
      </SafeAreaProvider>
    </GlobalErrorBoundary>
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
