import { useEffect, useMemo, useState } from "react";
import { Alert, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { addDoc, collection, query, where } from "firebase/firestore";
import { router, useLocalSearchParams } from "expo-router";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import FormInput from "../../components/FormInput";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { getProfile } from "../../services/sessionService";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function FacultyClassDetailScreen() {
  const params = useLocalSearchParams();
  const [profile, setProfile] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile().then(setProfile);
  }, []);

  const classId = `${params.classId || ""}`;
  const className = `${params.className || "Class"}`;
  const section = `${params.section || ""}`;

  const { data: subjects, loading } = useCachedCollection({
    cacheKey: `@smartattendance/class-subjects-${classId}`,
    queryFactory: () => query(collection(db, "subjects"), where("classId", "==", classId)),
    dependencies: [classId],
    enabled: !!classId,
  });

  const sortedSubjects = useMemo(
    () => [...subjects].sort((a, b) => (a.subjectName || "").localeCompare(b.subjectName || "")),
    [subjects]
  );

  const saveSubject = async () => {
    if (!subjectName.trim() || !subjectCode.trim()) {
      Alert.alert("Missing details", "Subject name and subject code are required.");
      return;
    }
    try {
      setSaving(true);
      await addDoc(collection(db, "subjects"), {
        subjectName: subjectName.trim(),
        subjectCode: subjectCode.trim().toUpperCase(),
        facultyEmail: profile?.email || "",
        classId,
      });
      setSubjectName("");
      setSubjectCode("");
      setModalVisible(false);
      Alert.alert("Subject added", "The subject has been linked to this class.");
    } catch (error) {
      Alert.alert("Save failed", error.message || "Unable to add subject.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader
        title={`${className}${section ? ` - ${section}` : ""}`}
        subtitle="Subjects in this class"
        actions={[
          {
            icon: "document-text-outline",
            onPress: () =>
              router.push({
                pathname: "/faculty/monthlyReport",
                params: { classId, className, section },
              }),
          },
        ]}
      />

      <View style={styles.body}>
        {loading ? <LoadingState message="Loading subjects..." /> : null}
        {!loading && sortedSubjects.length === 0 ? <EmptyState title="No subjects yet. Add one!" subtitle="Use the + button to create your first subject for this class." /> : null}
        {!loading &&
          sortedSubjects.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={sharedStyles.card}
              onPress={() =>
                router.push({
                  pathname: "/faculty/dateSelection",
                  params: {
                    subjectCode: item.subjectCode,
                    subjectName: item.subjectName,
                    classId,
                    className,
                    section,
                  },
                })
              }
            >
              <Text style={styles.cardTitle}>{item.subjectName}</Text>
              <Text style={styles.cardMeta}>{item.subjectCode}</Text>
            </TouchableOpacity>
          ))}
      </View>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={sharedStyles.sectionTitle}>Add Subject</Text>
            <FormInput label="Subject Name" icon="library-outline" value={subjectName} onChangeText={setSubjectName} placeholder="Operating Systems" />
            <FormInput label="Subject Code" icon="book-outline" value={subjectCode} onChangeText={setSubjectCode} placeholder="CS301" autoCapitalize="characters" />
            <TouchableOpacity style={sharedStyles.button} onPress={saveSubject} disabled={saving}>
              <Text style={sharedStyles.buttonText}>{saving ? "Saving..." : "Save Subject"}</Text>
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
