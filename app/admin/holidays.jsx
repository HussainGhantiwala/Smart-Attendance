import { useState } from "react";
import { Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { addDoc, collection, deleteDoc, doc, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import AppHeader from "../../components/AppHeader";
import EmptyState from "../../components/EmptyState";
import LoadingState from "../../components/LoadingState";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useCachedCollection } from "../../hooks/useCachedCollection";
import { displayDate, formatDate } from "../../utils/date";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function HolidaysScreen() {
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data: holidays, loading } = useCachedCollection({
    cacheKey: "@smartattendance/holidays",
    queryFactory: () => collection(db, "holidays"),
  });

  const sortedHolidays = [...holidays].sort((a, b) => a.date.localeCompare(b.date));
  const selectedDate = formatDate(date);

  const addHoliday = async () => {
    try {
      setSaving(true);
      const duplicateQuery = query(collection(db, "holidays"), where("date", "==", selectedDate), limit(1));
      const duplicateSnapshot = await getDocs(duplicateQuery);
      if (!duplicateSnapshot.empty) {
        Alert.alert("Already added", "This date is already marked as a holiday.");
        return;
      }
      await addDoc(collection(db, "holidays"), { date: selectedDate });
      Alert.alert("Holiday added", `${displayDate(selectedDate)} has been marked as a holiday.`);
    } catch (error) {
      Alert.alert("Save failed", error.message || "Unable to mark holiday.");
    } finally {
      setSaving(false);
    }
  };

  const removeHoliday = async (id, holidayDate) => {
    try {
      await deleteDoc(doc(db, "holidays", id));
      Alert.alert("Holiday removed", `${displayDate(holidayDate)} was removed from the holiday calendar.`);
    } catch (error) {
      Alert.alert("Delete failed", error.message || "Unable to delete holiday.");
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="Holiday Management" subtitle="Manage dates that block attendance entry" />
      <View style={styles.body}>
        <View style={sharedStyles.card}>
          <Text style={sharedStyles.label}>Selected Date</Text>
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowPicker(true)}>
            <Text style={styles.dateButtonText}>{displayDate(selectedDate)}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={sharedStyles.button} onPress={addHoliday} disabled={saving}>
            <Text style={sharedStyles.buttonText}>{saving ? "Saving..." : "Mark as Holiday"}</Text>
          </TouchableOpacity>
        </View>

        {showPicker ? (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, value) => {
              if (Platform.OS !== "ios") {
                setShowPicker(false);
              }
              if (value) {
                setDate(value);
              }
            }}
          />
        ) : null}

        <Text style={sharedStyles.sectionTitle}>Marked Holidays</Text>
        {loading ? <LoadingState message="Loading holidays..." /> : null}
        {!loading && sortedHolidays.length === 0 ? <EmptyState title="No holidays added yet" subtitle="Use the date picker above to mark institution holidays." /> : null}
        {!loading &&
          sortedHolidays.map((item) => (
            <View key={item.id} style={sharedStyles.card}>
              <View style={styles.holidayRow}>
                <View>
                  <Text style={styles.holidayDate}>{displayDate(item.date)}</Text>
                  <Text style={styles.holidayMeta}>{item.date}</Text>
                </View>
                <TouchableOpacity style={styles.deleteButton} onPress={() => removeHoliday(item.id, item.date)}>
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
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
  dateButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  dateButtonText: {
    color: COLORS.dark,
    fontWeight: "600",
  },
  holidayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  holidayDate: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.dark,
  },
  holidayMeta: {
    marginTop: 6,
    color: COLORS.muted,
  },
  deleteButton: {
    backgroundColor: `${COLORS.danger}16`,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  deleteText: {
    color: COLORS.danger,
    fontWeight: "700",
  },
});
