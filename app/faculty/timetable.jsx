import { useEffect, useMemo, useState } from "react";
import { Alert, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { addDoc, collection, deleteDoc, doc, query, where } from "firebase/firestore";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import GradientInfoCard from "../../components/GradientInfoCard";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { db } from "../../firebaseConfig";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { isExpoGo, scheduleTimetableNotifications } from "../../services/notificationService";
import { getProfile } from "../../services/sessionService";
import {
  dayOptions,
  formatTime,
  getCurrentDayName,
  shortDayOptions,
} from "../../utils/date";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function FacultyTimetableScreen() {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(getCurrentDayName());
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSubjectCode, setSelectedSubjectCode] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState(getCurrentDayName());
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .finally(() => setProfileLoading(false));
  }, []);

  const { data: subjects, loading: subjectsLoading } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/faculty-subjects-${profile.email}` : "@smartattendance/faculty-subjects-empty",
    queryFactory: () => query(collection(db, "subjects"), where("facultyEmail", "==", profile.email)),
    dependencies: [profile?.email],
    enabled: !!profile?.email,
  });

  const { data: classes } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/faculty-classes-${profile.email}` : "@smartattendance/faculty-classes-empty",
    queryFactory: () => query(collection(db, "classes"), where("facultyEmail", "==", profile.email)),
    dependencies: [profile?.email],
    enabled: !!profile?.email,
  });

  const { data: timetable, loading: timetableLoading } = useCachedCollection({
    cacheKey: profile?.email ? `@smartattendance/faculty-timetable-${profile.email}` : "@smartattendance/faculty-timetable-empty",
    queryFactory: () => query(collection(db, "timetable"), where("facultyEmail", "==", profile.email)),
    dependencies: [profile?.email],
    enabled: !!profile?.email,
  });

  useEffect(() => {
    if (!selectedSubjectCode && subjects.length > 0) {
      setSelectedSubjectCode(subjects[0].subjectCode);
    }
  }, [subjects, selectedSubjectCode]);

  const classMap = useMemo(() => {
    const map = {};
    classes.forEach((item) => {
      map[item.id] = `${item.className}${item.section ? ` - ${item.section}` : ""}`;
    });
    return map;
  }, [classes]);

  const subjectMap = useMemo(() => {
    const map = {};
    subjects.forEach((item) => {
      map[item.subjectCode] = item;
    });
    return map;
  }, [subjects]);

  const resolvedEntries = useMemo(
    () =>
      [...timetable]
        .map((item) => {
          const subject = subjectMap[item.subjectCode] || {};
          return {
            ...item,
            subjectName: item.subjectName || subject.subjectName || item.subjectCode,
            className: item.className || classMap[subject.classId] || "Class not linked",
          };
        })
        .sort((a, b) => `${a.dayOfWeek}${a.startTime}`.localeCompare(`${b.dayOfWeek}${b.startTime}`)),
    [timetable, subjectMap, classMap]
  );

  const todayDay = getCurrentDayName();
  const todaysEntries = resolvedEntries.filter((item) => item.dayOfWeek === todayDay);
  const selectedEntries = resolvedEntries.filter((item) => item.dayOfWeek === selectedDay);
  const selectedSubject = subjectMap[selectedSubjectCode] || null;

  const saveEntry = async () => {
    if (!selectedSubject) {
      Alert.alert("Subject required", "Please choose a subject before saving.");
      return;
    }

    try {
      setSaving(true);
      await addDoc(collection(db, "timetable"), {
        subjectCode: selectedSubject.subjectCode,
        subjectName: selectedSubject.subjectName,
        facultyEmail: profile?.email || "",
        dayOfWeek,
        startTime: formatTime(startTime),
        endTime: formatTime(endTime),
        classId: selectedSubject.classId || "",
        className: classMap[selectedSubject.classId] || "Class not linked",
      });
      try {
        if (!isExpoGo) {
          await scheduleTimetableNotifications(profile?.email || "", "faculty", db);
        }
      } catch (notificationError) {
        console.log("Notification error:", notificationError);
      }
      setDayOfWeek(getCurrentDayName());
      setStartTime(new Date());
      setEndTime(new Date());
      setModalVisible(false);
      Alert.alert("Timetable saved", "Your timetable entry has been created.");
    } catch (error) {
      Alert.alert("Save failed", error.message || "Unable to create timetable entry.");
    } finally {
      setSaving(false);
    }
  };

  const removeEntry = async (id) => {
    try {
      await deleteDoc(doc(db, "timetable", id));
      try {
        if (!isExpoGo) {
          await scheduleTimetableNotifications(profile?.email || "", "faculty", db);
        }
      } catch (notificationError) {
        console.log("Notification error:", notificationError);
      }
      Alert.alert("Entry removed", "Timetable entry deleted successfully.");
    } catch (error) {
      Alert.alert("Delete failed", error.message || "Unable to delete timetable entry.");
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="My Timetable" subtitle={profile?.email || "Faculty schedule"} />
      <View style={styles.body}>
        {profileLoading ? <LoadingState message="Loading profile..." /> : null}
        {subjectsLoading || timetableLoading ? <LoadingState message="Loading timetable..." /> : null}

        <GradientInfoCard>
          <Text style={styles.highlightTitle}>Today's Timetable</Text>
          <Text style={styles.highlightSubtitle}>{todayDay}</Text>
          {todaysEntries.length === 0 ? (
            <Text style={styles.noClassText}>No classes today</Text>
          ) : (
            todaysEntries.map((item) => (
              <View key={item.id} style={styles.highlightItem}>
                <Text style={styles.highlightName}>{item.subjectName}</Text>
                <Text style={styles.highlightMeta}>{item.startTime} - {item.endTime}</Text>
                <Text style={styles.highlightMeta}>{item.className}</Text>
              </View>
            ))
          )}
        </GradientInfoCard>

        <View style={styles.tabRow}>
          {dayOptions.map((day, index) => {
            const active = selectedDay === day;
            return (
              <TouchableOpacity
                key={day}
                style={[styles.tabButton, active && styles.activeTabButton]}
                onPress={() => setSelectedDay(day)}
              >
                <Text style={[styles.tabText, active && styles.activeTabText]}>{shortDayOptions[index]}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={sharedStyles.sectionTitle}>{selectedDay}</Text>
        {!timetableLoading && selectedEntries.length === 0 ? (
          <EmptyState title="No classes for this day" subtitle="Add timetable entries with the + button below." />
        ) : null}
        {!timetableLoading &&
          selectedEntries.map((item) => (
            <View key={item.id} style={sharedStyles.card}>
              <Text style={styles.entryTitle}>{item.subjectName}</Text>
              <Text style={styles.entryMeta}>{item.subjectCode}</Text>
              <Text style={styles.entryMeta}>{item.startTime} - {item.endTime}</Text>
              <Text style={styles.entryMeta}>{item.className}</Text>
              <TouchableOpacity style={styles.deleteButton} onPress={() => removeEntry(item.id)}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))}
      </View>

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={sharedStyles.sectionTitle}>Add Timetable Entry</Text>
            <Text style={sharedStyles.label}>Subject Code</Text>
            <View style={styles.pickerWrap}>
              <Picker selectedValue={selectedSubjectCode} onValueChange={setSelectedSubjectCode}>
                {subjects.map((item) => (
                  <Picker.Item key={item.id} label={item.subjectCode} value={item.subjectCode} />
                ))}
              </Picker>
            </View>

            <Text style={sharedStyles.label}>Subject Name</Text>
            <View style={styles.readOnlyBox}>
              <Text style={styles.readOnlyText}>{selectedSubject?.subjectName || "Select a subject code"}</Text>
            </View>

            <Text style={sharedStyles.label}>Day of Week</Text>
            <View style={styles.pickerWrap}>
              <Picker selectedValue={dayOfWeek} onValueChange={setDayOfWeek}>
                {dayOptions.map((day) => (
                  <Picker.Item key={day} label={day} value={day} />
                ))}
              </Picker>
            </View>

            <Text style={sharedStyles.label}>Start Time</Text>
            <TouchableOpacity style={styles.timeButton} onPress={() => setShowStartPicker(true)}>
              <Text style={styles.timeButtonText}>{formatTime(startTime)}</Text>
            </TouchableOpacity>

            <Text style={sharedStyles.label}>End Time</Text>
            <TouchableOpacity style={styles.timeButton} onPress={() => setShowEndPicker(true)}>
              <Text style={styles.timeButtonText}>{formatTime(endTime)}</Text>
            </TouchableOpacity>

            {showStartPicker ? (
              <DateTimePicker
                value={startTime}
                mode="time"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, value) => {
                  if (Platform.OS !== "ios") {
                    setShowStartPicker(false);
                  }
                  if (value) {
                    setStartTime(value);
                  }
                }}
              />
            ) : null}

            {showEndPicker ? (
              <DateTimePicker
                value={endTime}
                mode="time"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, value) => {
                  if (Platform.OS !== "ios") {
                    setShowEndPicker(false);
                  }
                  if (value) {
                    setEndTime(value);
                  }
                }}
              />
            ) : null}

            <TouchableOpacity style={sharedStyles.button} onPress={saveEntry} disabled={saving}>
              <Text style={sharedStyles.buttonText}>{saving ? "Saving..." : "Save Timetable Entry"}</Text>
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
    paddingBottom: 40,
  },
  highlightTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.white,
  },
  highlightSubtitle: {
    color: "rgba(255,255,255,0.86)",
    marginTop: 8,
    marginBottom: 10,
  },
  noClassText: {
    color: COLORS.white,
    fontWeight: "600",
  },
  highlightItem: {
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  highlightName: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "700",
  },
  highlightMeta: {
    color: "rgba(255,255,255,0.88)",
    marginTop: 6,
  },
  tabRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  tabButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.dark,
    fontWeight: "700",
  },
  activeTabText: {
    color: COLORS.white,
  },
  entryTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark,
  },
  entryMeta: {
    marginTop: 6,
    color: COLORS.muted,
  },
  deleteButton: {
    marginTop: 14,
    backgroundColor: `${COLORS.danger}18`,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  deleteText: {
    color: COLORS.danger,
    fontWeight: "700",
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
  pickerWrap: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    marginBottom: 16,
    overflow: "hidden",
  },
  readOnlyBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 16,
  },
  readOnlyText: {
    color: COLORS.dark,
    fontWeight: "600",
  },
  timeButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 16,
  },
  timeButtonText: {
    color: COLORS.dark,
    fontWeight: "600",
  },
  cancelButton: {
    marginTop: 12,
  },
});
