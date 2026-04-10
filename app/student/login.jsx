import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import FormInput from "../../components/FormInput";
import ScreenWrapper from "../../components/ScreenWrapper";
import { registerForPushNotifications, savePushToken, scheduleTimetableNotifications } from "../../services/notificationService";
import { signInAndStoreSession } from "../../services/authService";
import { clearLocalSession, logoutUser, saveProfile } from "../../services/sessionService";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function StudentLoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("student123");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter your student email and password.");
      return;
    }

    try {
      setLoading(true);
      const normalizedEmail = email.trim().toLowerCase();
      await signInAndStoreSession({
        email: normalizedEmail,
        password,
        role: "student",
      });

      const studentQuery = query(collection(db, "students"), where("email", "==", normalizedEmail), limit(1));
      const studentSnapshot = await getDocs(studentQuery);

      if (studentSnapshot.empty) {
        await logoutUser();
        Alert.alert("Login blocked", "Not a registered student.");
        return;
      }

      const student = { id: studentSnapshot.docs[0].id, ...studentSnapshot.docs[0].data() };
      await saveProfile({ ...student, role: "student" });
      try {
        const token = await registerForPushNotifications();
        if (token) {
          await savePushToken(normalizedEmail, token, "student");
        }
        await scheduleTimetableNotifications(normalizedEmail, "student", db);
      } catch (notificationError) {
        console.warn("Student notification setup failed", notificationError);
      }
      router.replace({
        pathname: "/student/dashboard",
        params: {
          studentEmail: student.email,
          studentName: student.name,
        },
      });
    } catch (error) {
      await clearLocalSession();
      Alert.alert("Login failed", error.message || "Wrong credentials or network issue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Student Login" subtitle="Track your attendance and scan QR check-ins" />
      <View style={styles.formWrap}>
        <View style={styles.iconWrap}>
          <Ionicons name="school" size={42} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Student Login</Text>
        <Text style={styles.helper}>Default password: student123</Text>
        <FormInput
          label="Email"
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="student@university.com"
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
  },
  helper: {
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
    fontWeight: "600",
  },
});
