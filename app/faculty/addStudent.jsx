import { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { addDoc, collection, getDocs, limit, query, setDoc, doc, where } from "firebase/firestore";
import { useLocalSearchParams } from "expo-router";
import AppHeader from "../../components/AppHeader";
import FormInput from "../../components/FormInput";
import ScreenWrapper from "../../components/ScreenWrapper";
import { db } from "../../firebaseConfig";
import { createManagedAuthUser } from "../../services/authService";
import { goBackOrReplace } from "../../utils/navigation";
import { COLORS, sharedStyles } from "../../utils/theme";

const DEFAULT_PASSWORD = "student123";

export default function AddStudentScreen() {
  const params = useLocalSearchParams();
  const subjectCode = `${params.subjectCode || ""}`;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const saveStudent = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert("Missing details", "Student name and email are required.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
      setSaving(true);

      try {
        await createManagedAuthUser({
          email: normalizedEmail,
          password: DEFAULT_PASSWORD,
        });
      } catch (error) {
        if (error.code !== "auth/email-already-in-use") {
          throw error;
        }
      }

      await setDoc(doc(db, "students", normalizedEmail), {
        name: name.trim(),
        email: normalizedEmail,
        parentEmail: parentEmail.trim().toLowerCase(),
      });

      const existingEnrollmentQuery = query(
        collection(db, "enrollments"),
        where("studentEmail", "==", normalizedEmail),
        where("subjectCode", "==", subjectCode),
        limit(1)
      );
      const existingEnrollmentSnapshot = await getDocs(existingEnrollmentQuery);

      if (existingEnrollmentSnapshot.empty) {
        await addDoc(collection(db, "enrollments"), {
          studentName: name.trim(),
          studentEmail: normalizedEmail,
          subjectCode,
          attendancePercentage: 0,
          lateCount: 0,
        });
      }

      Alert.alert("Student added!", "Default password: student123");
      goBackOrReplace("/faculty/classes");
    } catch (error) {
      Alert.alert("Save failed", error.message || "Unable to add the student.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader
        title={`Add Student - ${subjectCode}`}
        subtitle="Enroll a student into this subject"
        fallbackHref="/faculty/classes"
      />
      <View style={styles.body}>
        <View style={sharedStyles.card}>
          <Text style={styles.title}>Add New Student</Text>
          <Text style={styles.subtitle}>Default password: student123</Text>
          <FormInput label="Student Name" icon="person-outline" value={name} onChangeText={setName} placeholder="Priya Sharma" />
          <FormInput
            label="Student Email"
            icon="mail-outline"
            value={email}
            onChangeText={setEmail}
            placeholder="student@university.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <FormInput
            label="Parent Email"
            icon="people-outline"
            value={parentEmail}
            onChangeText={setParentEmail}
            placeholder="parent@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TouchableOpacity style={sharedStyles.button} onPress={saveStudent} disabled={saving}>
            <Text style={sharedStyles.buttonText}>{saving ? "Saving..." : "Save Student"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
  },
  body: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.dark,
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 20,
    color: COLORS.secondary,
    fontWeight: "600",
  },
});
