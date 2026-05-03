import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Animated, Easing, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SHADOWS } from "../utils/theme";

let globalShowToast = () => {};

export function showToast(payload) {
  globalShowToast(payload);
}

function resolveToastType(title = "") {
  const value = `${title}`.toLowerCase();

  if (value.includes("success") || value.includes("saved") || value.includes("added") || value.includes("created") || value.includes("removed")) {
    return "success";
  }
  if (value.includes("warning") || value.includes("holiday") || value.includes("already") || value.includes("blocked")) {
    return "warning";
  }
  if (value.includes("fail") || value.includes("error") || value.includes("denied") || value.includes("deactivated")) {
    return "error";
  }
  return "info";
}

const TOAST_META = {
  success: { icon: "checkmark-circle", color: COLORS.success, backgroundColor: "#E9F8EF" },
  error: { icon: "close-circle", color: COLORS.danger, backgroundColor: "#FDECEC" },
  warning: { icon: "warning", color: COLORS.warning, backgroundColor: "#FFF3E8" },
  info: { icon: "information-circle", color: COLORS.info, backgroundColor: "#EBF2FF" },
};

export default function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const translateY = useRef(new Animated.Value(120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef(null);
  const originalAlertRef = useRef(Alert.alert);

  useEffect(() => {
    globalShowToast = (payload) => {
      setToast({
        type: payload?.type || "info",
        title: payload?.title || "Notice",
        message: payload?.message || "",
      });
    };

    Alert.alert = (title, message, buttons, options) => {
      if ((buttons && buttons.length) || options) {
        return originalAlertRef.current(title, message, buttons, options);
      }

      globalShowToast({
        title,
        message,
        type: resolveToastType(title),
      });
    };

    return () => {
      Alert.alert = originalAlertRef.current;
      globalShowToast = () => {};
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();

    timeoutRef.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 120,
          duration: 220,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(() => setToast(null));
    }, 2600);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [opacity, toast, translateY]);

  const toastStyle = useMemo(() => TOAST_META[toast?.type || "info"], [toast?.type]);

  return (
    <View style={styles.container}>
      {children}
      {toast ? (
        <SafeAreaView pointerEvents="none" style={styles.overlay}>
          <Animated.View
            style={[
              styles.toast,
              {
                backgroundColor: toastStyle.backgroundColor,
                transform: [{ translateY }],
                opacity,
              },
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: `${toastStyle.color}18` }]}>
              <Ionicons name={toastStyle.icon} size={18} color={toastStyle.color} />
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.toastTitle}>{toast.title}</Text>
              {toast.message ? <Text style={styles.toastMessage}>{toast.message}</Text> : null}
            </View>
          </Animated.View>
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    right: 16,
    bottom: 8,
    left: 16,
  },
  toast: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    ...SHADOWS.strong,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  textWrap: {
    flex: 1,
  },
  toastTitle: {
    color: COLORS.dark,
    fontSize: 14,
    fontWeight: "800",
  },
  toastMessage: {
    color: COLORS.muted,
    marginTop: 3,
    lineHeight: 18,
    fontSize: 13,
  },
});
