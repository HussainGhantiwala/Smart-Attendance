import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useLocalSearchParams } from "expo-router";
import AppHeader from "../../components/AppHeader";
import ScreenWrapper from "../../components/ScreenWrapper";
import { COLORS, sharedStyles } from "../../utils/theme";

const SECRET = "SMART_ATTEND_2026";
const REFRESH_SECONDS = 300;

export default function FacultyQrGeneratorScreen() {
  const params = useLocalSearchParams();
  const subjectCode = `${params.subjectCode || ""}`;
  const date = `${params.date || ""}`;
  const [generatedAt, setGeneratedAt] = useState(Date.now());
  const [remainingSeconds, setRemainingSeconds] = useState(REFRESH_SECONDS);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          setGeneratedAt(Date.now());
          return REFRESH_SECONDS;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const qrValue = useMemo(
    () =>
      JSON.stringify({
        subjectCode,
        date,
        secret: SECRET,
        generatedAt,
      }),
    [subjectCode, date, generatedAt]
  );

  const minutes = `${Math.floor(remainingSeconds / 60)}`.padStart(2, "0");
  const seconds = `${remainingSeconds % 60}`.padStart(2, "0");

  return (
    <ScreenWrapper contentContainerStyle={styles.container}>
      <AppHeader title="QR Attendance" subtitle="Students scan this to mark themselves present" />
      <View style={styles.body}>
        <View style={sharedStyles.card}>
          <Text style={styles.subjectCode}>{subjectCode}</Text>
          <Text style={styles.dateText}>{date}</Text>
        </View>

        <View style={[sharedStyles.card, styles.qrCard]}>
          <QRCode value={qrValue} size={240} backgroundColor={COLORS.white} color={COLORS.dark} />
          <Text style={styles.timer}>Refreshes in {minutes}:{seconds}</Text>
          <Text style={styles.instructions}>Show this QR to students to scan</Text>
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
  subjectCode: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.primary,
    textAlign: "center",
  },
  dateText: {
    marginTop: 8,
    textAlign: "center",
    color: COLORS.muted,
    fontWeight: "600",
  },
  qrCard: {
    alignItems: "center",
    paddingVertical: 28,
  },
  timer: {
    marginTop: 22,
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.warning,
  },
  instructions: {
    marginTop: 12,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 22,
  },
});
