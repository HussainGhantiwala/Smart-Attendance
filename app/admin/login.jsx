import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ScreenWrapper from "../../components/ScreenWrapper";
import AppHeader from "../../components/AppHeader";
import FormInput from "../../components/FormInput";
import { ensureAdminAccount, signInAndStoreSession, ADMIN_EMAIL, ADMIN_PASSWORD } from "../../services/authService";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function AdminLoginScreen() {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState(ADMIN_PASSWORD);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        await ensureAdminAccount();
      } else {
        await signInAndStoreSession({
          email: email.trim().toLowerCase(),
          password,
          role: "admin",
          profile: { email: email.trim().toLowerCase(), name: "System Admin" },
        });
      }

      router.replace("/admin/dashboard");
    } catch (error) {
      Alert.alert("Login failed", error.message || "Unable to sign in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Admin Login" subtitle="Secure portal for attendance management" />
      <View style={styles.formWrap}>
        <View style={styles.iconWrap}>
          <Ionicons name="shield-checkmark" size={44} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Admin Login</Text>
        <FormInput
          label="Email"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="admin@university.com"
        />
        <FormInput
          label="Password"
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Enter your password"
        />
        <TouchableOpacity style={sharedStyles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={sharedStyles.buttonText}>Login</Text>}
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
  },
  formWrap: {
    padding: 16,
  },
  iconWrap: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${COLORS.primary}14`,
    marginTop: 24,
    marginBottom: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.dark,
    textAlign: "center",
    marginBottom: 24,
  },
});
