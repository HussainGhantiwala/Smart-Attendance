import { useMemo, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { addDoc, collection, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import FormInput from "../../components/FormInput";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { dayOptions } from "../../utils/date";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function TimetableScreen() {
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [facultyEmail, setFacultyEmail] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState(dayOptions[0]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: timetable, loading } = useCachedCollection({
    cacheKey: "@smartattendance/timetable",
    queryFactory: () => collection(db, "timetable"),
  });

  const sortedSchedule = useMemo(
    () => [...timetable].sort((a, b) => `${a.dayOfWeek}${a.startTime}`.localeCompare(`${b.dayOfWeek}${b.startTime}`)),
    [timetable]
  );

  const addSchedule = async () => {
    if (!subjectCode.trim() || !subjectName.trim() || !facultyEmail.trim() || !startTime.trim() || !endTime.trim()) {
      Alert.alert("Missing details", "Please fill every timetable field before saving.");
      return;
    }

    try {
      setSaving(true);
      await addDoc(collection(db, "timetable"), {
        subjectCode: subjectCode.trim().toUpperCase(),
        subjectName: subjectName.trim(),
        facultyEmail: facultyEmail.trim().toLowerCase(),
        dayOfWeek,
        startTime: startTime.trim(),
        endTime: endTime.trim(),
      });
      setSubjectCode("");
      setSubjectName("");
      setFacultyEmail("");
      setStartTime("");
      setEndTime("");
      Alert.alert("Saved", "Timetable entry created successfully.");
    } catch (error) {
      Alert.alert("Save failed", error.message || "Unable to save the timetable entry.");
    } finally {
      setSaving(false);
    }
  };

  const deleteSchedule = async (id) => {
    try {
      await deleteDoc(doc(db, "timetable", id));
      Alert.alert("Removed", "Timetable entry deleted successfully.");
    } catch (error) {
      Alert.alert("Delete failed", error.message || "Unable to delete the timetable entry.");
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Timetable" subtitle="Create and manage weekly subject schedules" />
      <View style={styles.body}>
        <View style={sharedStyles.card}>
          <Text style={sharedStyles.sectionTitle}>Add Timetable Entry</Text>
          <FormInput label="Subject Code" icon="book-outline" value={subjectCode} onChangeText={setSubjectCode} placeholder="CS101" autoCapitalize="characters" />
          <FormInput label="Subject Name" icon="library-outline" value={subjectName} onChangeText={setSubjectName} placeholder="Data Structures" />
          <FormInput
            label="Faculty Email"
            icon="mail-outline"
            value={facultyEmail}
            onChangeText={setFacultyEmail}
            placeholder="faculty@university.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Text style={sharedStyles.label}>Day of Week</Text>
          <View style={styles.pickerWrap}>
            <Picker selectedValue={dayOfWeek} onValueChange={setDayOfWeek}>
              {dayOptions.map((day) => (
                <Picker.Item key={day} label={day} value={day} />
              ))}
            </Picker>
          </View>
          <FormInput label="Start Time" icon="time-outline" value={startTime} onChangeText={setStartTime} placeholder="09:00 AM" />
          <FormInput label="End Time" icon="time-outline" value={endTime} onChangeText={setEndTime} placeholder="10:00 AM" />
          <TouchableOpacity style={sharedStyles.button} onPress={addSchedule} disabled={saving}>
            <Text style={sharedStyles.buttonText}>{saving ? "Saving..." : "Save Timetable"}</Text>
          </TouchableOpacity>
        </View>

        <Text style={sharedStyles.sectionTitle}>Schedule List</Text>
        {loading ? <LoadingState message="Loading timetable..." /> : null}
        {!loading && sortedSchedule.length === 0 ? <EmptyState title="No timetable entries yet" subtitle="Create the weekly teaching schedule above." /> : null}
        {!loading &&
          sortedSchedule.map((item) => (
            <View key={item.id} style={sharedStyles.card}>
              <Text style={styles.scheduleTitle}>{item.subjectName}</Text>
              <Text style={styles.scheduleMeta}>{item.subjectCode}</Text>
              <Text style={styles.scheduleMeta}>{item.dayOfWeek}</Text>
              <Text style={styles.scheduleMeta}>
                {item.startTime} - {item.endTime}
              </Text>
              <Text style={styles.scheduleMeta}>{item.facultyEmail}</Text>
              <TouchableOpacity style={styles.deleteButton} onPress={() => deleteSchedule(item.id)}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          ))}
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
  pickerWrap: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    marginBottom: 16,
    overflow: "hidden",
  },
  scheduleTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.dark,
  },
  scheduleMeta: {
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
});
