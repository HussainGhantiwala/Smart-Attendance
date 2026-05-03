import { useEffect, useRef } from "react";
import { Animated, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { COLORS, GRADIENTS } from "../utils/theme";

export default function ScreenWrapper({
  children,
  backgroundColor = "transparent",
  barStyle = "dark",
  keyboard = true,
  scroll = true,
  gradient = true,
  contentContainerStyle,
  style,
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 320,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY]);

  const content = scroll ? (
    <ScrollView
      style={styles.flex}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View style={[styles.flex, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>
    </ScrollView>
  ) : (
    <Animated.View
      style={[styles.scrollContent, contentContainerStyle, { opacity, transform: [{ translateY }] }]}
    >
      {children}
    </Animated.View>
  );

  const wrappedContent = keyboard ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <LinearGradient
      colors={gradient ? GRADIENTS.screen : [backgroundColor, backgroundColor]}
      style={styles.flex}
    >
      <View style={styles.meshTop} />
      <View style={styles.meshRight} />
      <View style={styles.blobTop} />
      <View style={styles.blobBottom} />
      <View style={styles.ring} />
      <SafeAreaView style={[styles.flex, { backgroundColor }, style]}>
        <StatusBar style={barStyle} />
        {wrappedContent}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  meshTop: {
    position: "absolute",
    top: -90,
    left: -30,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(123,198,255,0.18)",
  },
  meshRight: {
    position: "absolute",
    top: 120,
    right: -70,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(43,108,176,0.10)",
  },
  blobTop: {
    position: "absolute",
    top: -60,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(31,77,140,0.12)",
  },
  blobBottom: {
    position: "absolute",
    bottom: -40,
    left: -50,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "rgba(106,167,232,0.14)",
  },
  ring: {
    position: "absolute",
    bottom: 80,
    right: 14,
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.34)",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
});
