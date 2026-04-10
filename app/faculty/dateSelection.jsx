import { useState } from "react";
import { Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router, useLocalSearchParams } from "expo-router";
import AppHeader from "../../components/AppHeader";
import ActionSheetModal from "../../components/ActionSheetModal";
import ScreenWrapper from "../../components/ScreenWrapper";
import { db } from "../../firebaseConfig";
import { isHoliday } from "../../services/attendanceService";
import { displayDate, formatDate } from "../../utils/date";
import { COLORS, sharedStyles } from "../../utils/theme";

export default function FacultyDateSelectionScreen() {
  const params = useLocalSearchParams();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [checking, setChecking] = useState(false);

  const subjectCode = `${params.subjectCode || ""}`;
  const subjectName = `${params.subjectName || "Subject"}`;
  const dateValue = formatDate(selectedDate);

  const proceedToAttendance = async () => {
    try {
      setChecking(true);
      const holiday = await isHoliday(dateValue, db);
      if (holiday) {
        Alert.alert("Holiday", "This is a holiday!");
        return;
      }
      setShowOptions(true);
    } catch (error) {
      Alert.alert("Validation failed", error.message || "Unable to verify the selected date.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title={`Select Date - ${subjectName}`} subtitle={subjectCode} />
      <View style={styles.body}>
        <View style={sharedStyles.card}>
          <Text style={sharedStyles.label}>Attendance Date</Text>
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowPicker(true)}>
            <Text style={styles.dateText}>{displayDate(dateValue)}</Text>
            <Text style={styles.dateMeta}>{dateValue}</Text>
          </TouchableOpacity>
          {showPicker ? (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              maximumDate={new Date()}
              display={Platform.OS === "ios" ? "inline" : "default"}
              onChange={(event, value) => {
                if (Platform.OS !== "ios") {
                  setShowPicker(false);
                }
                if (value) {
                  setSelectedDate(value);
                }
              }}
            />
          ) : null}
        </View>

        <View style={sharedStyles.card}>
          <Text style={styles.summaryLabel}>Selected Date</Text>
          <Text style={styles.summaryValue}>{displayDate(dateValue)}</Text>
          <TouchableOpacity style={[sharedStyles.button, styles.primaryAction]} onPress={proceedToAttendance} disabled={checking}>
            <Text style={sharedStyles.buttonText}>{checking ? "Checking..." : "Mark Attendance"}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={sharedStyles.secondaryButton}
            onPress={() =>
              router.push({
                pathname: "/faculty/qrGenerator",
                params: { subjectCode, date: dateValue, subjectName },
              })
            }
          >
            <Text style={sharedStyles.secondaryButtonText}>Generate QR</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ActionSheetModal
        visible={showOptions}
        onClose={() => setShowOptions(false)}
        title="Choose Attendance Mode"
        subtitle="Pick how you want to mark attendance for this subject and date."
        actions={[
          {
            label: "Individual Marking",
            onPress: () => {
              setShowOptions(false);
              router.push({
                pathname: "/faculty/studentList",
                params: { subjectCode, subjectName, date: dateValue },
              });
            },
          },
          {
            label: "Bulk Marking",
            onPress: () => {
              setShowOptions(false);
              router.push({
                pathname: "/faculty/bulkAttendance",
                params: { subjectCode, subjectName, date: dateValue },
              });
            },
          },
          {
            label: "Cancel",
            variant: "secondary",
            onPress: () => setShowOptions(false),
          },
        ]}
      />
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
    borderRadius: 14,
    padding: 20,
    backgroundColor: COLORS.white,
  },
  dateText: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.dark,
  },
  dateMeta: {
    marginTop: 8,
    color: COLORS.secondary,
    fontWeight: "700",
  },
  summaryLabel: {
    color: COLORS.muted,
    fontWeight: "600",
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.primary,
    marginVertical: 14,
  },
  primaryAction: {
    marginBottom: 12,
  },
});
