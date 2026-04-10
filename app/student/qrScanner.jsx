import { useEffect, useRef, useState } from "react";
import { Animated, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams } from "expo-router";
import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { checkAlreadyMarked, saveAttendanceRecord, updateAttendanceStats } from "../../services/attendanceService";
import { getProfile } from "../../services/sessionService";
import { goBackOrReplace } from "../../utils/navigation";
import { COLORS } from "../../utils/theme";

const SECRET = "SMART_ATTEND_2026";

export default function QRScanner() {
  const params = useLocalSearchParams();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [profile, setProfile] = useState(null);
  const [successVisible, setSuccessVisible] = useState(false);
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    requestPermission();
    getProfile().then((value) => {
      if (value) {
        setProfile(value);
      } else {
        setProfile({
          email: `${params.studentEmail || ""}`,
          name: `${params.studentName || "Student"}`,
        });
      }
    });
  }, [params.studentEmail, params.studentName, params.subjectCode]);

  const playSuccess = () => {
    setSuccessVisible(true);
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        setSuccessVisible(false);
        scale.setValue(0.8);
      }, 1400);
    });
  };

  const handleScan = async ({ data }) => {
    if (scanned) {
      return;
    }

    try {
      setScanned(true);
      const parsed = JSON.parse(data);
      const { subjectCode, date, secret } = parsed;

      if (secret !== SECRET) {
        throw new Error("Invalid QR secret.");
      }

      const studentEmail = profile?.email || `${params.studentEmail || ""}`;
      const studentName = profile?.name || `${params.studentName || "Student"}`;

      const enrollmentQuery = query(
        collection(db, "enrollments"),
        where("studentEmail", "==", studentEmail),
        where("subjectCode", "==", subjectCode),
        limit(1)
      );
      const enrollmentSnapshot = await getDocs(enrollmentQuery);
      if (enrollmentSnapshot.empty) {
        throw new Error("You are not enrolled in this subject.");
      }

      const alreadyMarked = await checkAlreadyMarked(studentEmail, subjectCode, date, db);
      if (alreadyMarked) {
        Alert.alert("Already marked", "Attendance has already been marked for this class.");
        setScanned(false);
        return;
      }

      await saveAttendanceRecord({
        db,
        payload: {
          studentEmail,
          studentName,
          subjectCode,
          status: "Present",
          date,
        },
      });
      await updateAttendanceStats(studentEmail, subjectCode, db, "Present");
      playSuccess();
      Alert.alert("Success", "Attendance marked as Present.");
    } catch (error) {
      Alert.alert("Scan failed", error.message || "Invalid or expired QR code.");
    } finally {
      setTimeout(() => setScanned(false), 1600);
    }
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <StatusBar style="light" />
        <Text style={styles.permissionText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <StatusBar style="light" />
        <Text style={styles.permissionText}>Camera access denied. Please enable it in settings.</Text>
        <TouchableOpacity style={styles.backButtonSolid} onPress={requestPermission}>
          <Text style={styles.backText}>Allow Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButtonSolid} onPress={() => goBackOrReplace("/student/dashboard")}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleScan}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      />
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backButton} onPress={() => goBackOrReplace("/student/dashboard")}>
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.title}>Scan Attendance QR</Text>
        <Text style={styles.subtitle}>Align the QR code within the frame</Text>
        <View style={styles.frame} />
      </View>

      {successVisible ? (
        <Animated.View style={[styles.successOverlay, { transform: [{ scale }] }]}>
          <Ionicons name="checkmark-circle" size={82} color={COLORS.success} />
          <Text style={styles.successText}>Attendance Marked</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: COLORS.dark,
  },
  permissionText: {
    color: COLORS.white,
    textAlign: "center",
    fontSize: 16,
    lineHeight: 24,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    paddingTop: 64,
  },
  backButton: {
    position: "absolute",
    left: 20,
    top: 56,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonSolid: {
    marginTop: 20,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  backText: {
    color: COLORS.white,
    fontWeight: "700",
  },
  title: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: "800",
  },
  subtitle: {
    color: "rgba(255,255,255,0.86)",
    marginTop: 10,
  },
  frame: {
    marginTop: 60,
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: COLORS.accent,
    borderRadius: 24,
  },
  successOverlay: {
    position: "absolute",
    inset: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  successText: {
    marginTop: 14,
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "800",
  },
});
