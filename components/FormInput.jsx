import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { COLORS, SHADOWS, sharedStyles } from "../utils/theme";

export default function FormInput({ icon, label, style, inputStyle, secureTextEntry, ...props }) {
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const showPasswordToggle = !!secureTextEntry;

  return (
    <View style={style}>
      {label ? <Text style={sharedStyles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputWrap,
          focused && styles.inputWrapFocused,
        ]}
      >
        {icon ? <Ionicons name={icon} size={20} color={COLORS.secondary} style={styles.icon} /> : null}
        <TextInput
          placeholderTextColor={COLORS.muted}
          style={[styles.input, inputStyle]}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          secureTextEntry={showPasswordToggle ? !passwordVisible : false}
          {...props}
        />
        {showPasswordToggle ? (
          <Pressable onPress={() => setPasswordVisible((current) => !current)} style={styles.trailingIcon}>
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={focused ? COLORS.primary : COLORS.muted}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(31,77,140,0.10)",
    borderRadius: 20,
    paddingHorizontal: 15,
    marginBottom: 16,
    backgroundColor: "rgba(255,255,255,0.98)",
    minHeight: 60,
    ...SHADOWS.soft,
  },
  inputWrapFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
    shadowOpacity: 0.15,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    color: COLORS.dark,
    fontSize: 15,
  },
  trailingIcon: {
    paddingLeft: 8,
  },
});
