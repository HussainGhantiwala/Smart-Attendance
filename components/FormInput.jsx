import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { COLORS, sharedStyles } from "../utils/theme";

export default function FormInput({ icon, label, style, inputStyle, ...props }) {
  return (
    <View style={style}>
      {label ? <Text style={sharedStyles.label}>{label}</Text> : null}
      <View style={styles.inputWrap}>
        {icon ? <Ionicons name={icon} size={20} color={COLORS.secondary} style={styles.icon} /> : null}
        <TextInput
          placeholderTextColor={COLORS.muted}
          style={[styles.input, inputStyle]}
          {...props}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    color: COLORS.dark,
  },
});
