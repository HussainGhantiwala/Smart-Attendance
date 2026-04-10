import { useEffect, useMemo, useState } from "react";
import { Alert, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { addDoc, collection, query, where } from "firebase/firestore";
import { router } from "expo-router";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import FormInput from "../../components/FormInput";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { getProfile, logoutUser } from "../../services/sessionService";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function FacultyClassesScreen() {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [totalStudents, setTotalStudents] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .finally(() => setProfileLoading(false));
  }, []);

  const { data: classes, loading } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/classes-${profile.email}` : "@smartattendance/classes-empty",
    queryFactory: () => query(collection(db, "classes"), where("facultyEmail", "==", profile.email)),
    dependencies: [profile?.email],
    enabled: !!profile?.email,
  });

  const sortedClasses = useMemo(
    () => [...classes].sort((a, b) => `${a.className}${a.section || ""}`.localeCompare(`${b.className}${b.section || ""}`)),
    [classes]
  );

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/");
  };

  const saveClass = async () => {
    if (!className.trim()) {
      Alert.alert("Class required", "Please enter a class name.");
      return;
    }
    try {
      setSaving(true);
      await addDoc(collection(db, "classes"), {
        className: className.trim(),
        section: section.trim(),
        facultyEmail: profile.email,
        totalStudents: Number(totalStudents) || 0,
      });
      setClassName("");
      setSection("");
      setTotalStudents("");
      setModalVisible(false);
      Alert.alert("Class created", "Your class has been saved successfully.");
    } catch (error) {
      Alert.alert("Save failed", error.message || "Unable to create class.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader
        title="My Classes"
        showBack={false}
        subtitle={profile?.name || profile?.email || "Faculty workspace"}
        actions={[
          { icon: "calendar-clear-outline", onPress: () => router.push("/faculty/timetable") },
          { icon: "log-out-outline", onPress: handleLogout },
        ]}
      />

      <View style={styles.body}>
        {profileLoading ? <LoadingState message="Loading profile..." /> : null}
        {loading ? <LoadingState message="Loading classes..." /> : null}
        {!profileLoading && !loading && sortedClasses.length === 0 ? <EmptyState title="No classes yet. Create one!" subtitle="Use the + button to add your first class." /> : null}
        {!loading &&
          sortedClasses.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={sharedStyles.card}
              onPress={() =>
                router.push({
                  pathname: "/faculty/classDetail",
                  params: {
                    classId: item.id,
                    className: item.className,
                    section: item.section || "",
                  },
                })
              }
            >
              <Text style={styles.cardTitle}>{item.className}</Text>
              <Text style={styles.cardMeta}>Section: {item.section || "N/A"}</Text>
              <Text style={styles.cardMeta}>Total Students: {item.totalStudents || 0}</Text>
            </TouchableOpacity>
          ))}
      </View>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={sharedStyles.sectionTitle}>Create New Class</Text>
            <FormInput label="Class Name" icon="business-outline" value={className} onChangeText={setClassName} placeholder="BSc Computer Science" />
            <FormInput label="Section" icon="layers-outline" value={section} onChangeText={setSection} placeholder="A" />
            <FormInput
              label="Total Students"
              icon="people-outline"
              value={totalStudents}
              onChangeText={setTotalStudents}
              placeholder="60"
              keyboardType="number-pad"
            />
            <TouchableOpacity style={sharedStyles.button} onPress={saveClass} disabled={saving}>
              <Text style={sharedStyles.buttonText}>{saving ? "Saving..." : "Save Class"}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[sharedStyles.secondaryButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
              <Text style={sharedStyles.secondaryButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark,
  },
  cardMeta: {
    marginTop: 6,
    color: COLORS.muted,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 28,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  fabText: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 32,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
  },
  cancelButton: {
    marginTop: 12,
  },
});
