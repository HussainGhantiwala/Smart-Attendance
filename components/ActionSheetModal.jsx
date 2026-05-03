import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, SHADOWS, sharedStyles } from "../utils/theme";

export default function ActionSheetModal({ visible, title, subtitle, actions = [], onClose }) {
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {actions.map((action, index) => (
            <TouchableOpacity
              key={action.id || index}
              style={[
                sharedStyles.button,
                styles.actionButton,
                action.variant === "secondary" && sharedStyles.secondaryButton,
                action.backgroundColor ? { backgroundColor: action.backgroundColor } : null,
              ]}
              onPress={action.onPress}
            >
              <Text
                style={[
                  sharedStyles.buttonText,
                  action.variant === "secondary" && sharedStyles.secondaryButtonText,
                ]}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "rgba(255,255,255,0.98)",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
    ...SHADOWS.strong,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.dark,
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.muted,
    marginBottom: 16,
    lineHeight: 20,
  },
  actionButton: {
    marginTop: 10,
  },
});
