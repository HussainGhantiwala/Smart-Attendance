import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { collection, query, where } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import AttendanceCard from "../../components/AttendanceCard";
import EmptyState from "../../components/EmptyState";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function AdminAttendanceScreen() {
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const { data: classes, loading: classesLoading } = useCachedCollection({
    cacheKey: "@smartattendance/classes",
    queryFactory: () => collection(db, "classes"),
  });

  const { data: subjects, loading: subjectsLoading } = useCachedCollection({
    cacheKey: selectedClass ? `@smartattendance/subjects-${selectedClass.id}` : "@smartattendance/subjects-empty",
    queryFactory: () => query(collection(db, "subjects"), where("classId", "==", selectedClass.id)),
    dependencies: [selectedClass?.id],
    enabled: !!selectedClass,
  });

  const { data: enrollments, loading: enrollmentsLoading } = useCachedCollection({
    cacheKey: selectedSubject
      ? `@smartattendance/enrollments-${selectedSubject.subjectCode}`
      : "@smartattendance/enrollments-empty",
    queryFactory: () => query(collection(db, "enrollments"), where("subjectCode", "==", selectedSubject.subjectCode)),
    dependencies: [selectedSubject?.subjectCode],
    enabled: !!selectedSubject,
  });

  const sortedClasses = useMemo(
    () => [...classes].sort((a, b) => `${a.className}${a.section || ""}`.localeCompare(`${b.className}${b.section || ""}`)),
    [classes]
  );
  const sortedSubjects = useMemo(
    () => [...subjects].sort((a, b) => (a.subjectName || "").localeCompare(b.subjectName || "")),
    [subjects]
  );
  const sortedEnrollments = useMemo(
    () => [...enrollments].sort((a, b) => (a.studentName || "").localeCompare(b.studentName || "")),
    [enrollments]
  );

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Attendance Overview" subtitle="Browse classes, then subjects, then student performance" />
      <View style={styles.body}>
        <View style={styles.levelRow}>
          <Text style={styles.levelTitle}>Level 1: Classes</Text>
          {selectedClass ? (
            <Pressable onPress={() => { setSelectedClass(null); setSelectedSubject(null); }}>
              <Text style={styles.linkText}>Reset</Text>
            </Pressable>
          ) : null}
        </View>
        {classesLoading ? <LoadingState message="Loading classes..." /> : null}
        {!classesLoading && sortedClasses.length === 0 ? <EmptyState title="No classes found" subtitle="Faculty-created classes will appear here automatically." /> : null}
        {!classesLoading &&
          sortedClasses.map((item) => (
            <Pressable
              key={item.id}
              style={[sharedStyles.card, selectedClass?.id === item.id && styles.selectedCard]}
              onPress={() => {
                setSelectedClass(item);
                setSelectedSubject(null);
              }}
            >
              <Text style={styles.cardTitle}>{item.className}</Text>
              <Text style={styles.cardMeta}>Section: {item.section || "N/A"}</Text>
              <Text style={styles.cardMeta}>Total Students: {item.totalStudents || 0}</Text>
            </Pressable>
          ))}

        {selectedClass ? (
          <>
            <View style={styles.levelRow}>
              <Text style={styles.levelTitle}>Level 2: Subjects</Text>
              <Text style={styles.selectionText}>
                {selectedClass.className} {selectedClass.section ? `- ${selectedClass.section}` : ""}
              </Text>
            </View>
            {subjectsLoading ? <LoadingState message="Loading subjects..." /> : null}
            {!subjectsLoading && sortedSubjects.length === 0 ? <EmptyState title="No subjects in this class" subtitle="Add subjects from the faculty portal to see them here." /> : null}
            {!subjectsLoading &&
              sortedSubjects.map((item) => (
                <Pressable
                  key={item.id}
                  style={[sharedStyles.card, selectedSubject?.id === item.id && styles.selectedCard]}
                  onPress={() => setSelectedSubject(item)}
                >
                  <Text style={styles.cardTitle}>{item.subjectName}</Text>
                  <Text style={styles.cardMeta}>Code: {item.subjectCode}</Text>
                  <Text style={styles.cardMeta}>Faculty: {item.facultyEmail}</Text>
                </Pressable>
              ))}
          </>
        ) : null}

        {selectedSubject ? (
          <>
            <View style={styles.levelRow}>
              <Text style={styles.levelTitle}>Level 3: Students</Text>
              <Text style={styles.selectionText}>{selectedSubject.subjectCode}</Text>
            </View>
            {enrollmentsLoading ? <LoadingState message="Loading student attendance..." /> : null}
            {!enrollmentsLoading && sortedEnrollments.length === 0 ? <EmptyState title="No enrolled students" subtitle="Students added to this subject will appear with realtime stats." /> : null}
            {!enrollmentsLoading &&
              sortedEnrollments.map((item) => (
                <AttendanceCard
                  key={item.id}
                  name={item.studentName}
                  email={item.studentEmail}
                  percentage={item.attendancePercentage || 0}
                  lateCount={item.lateCount || 0}
                  showWarning={(item.attendancePercentage || 0) < 75}
                />
              ))}
          </>
        ) : null}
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
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  levelTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark,
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  selectionText: {
    color: COLORS.secondary,
    fontWeight: "700",
  },
  selectedCard: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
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
});
