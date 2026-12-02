import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
import { formatMoney } from "@/utils/formatMoney";

type SlipBarProps = {
  totalUnits: number;
  depositTotal: number;
  onPress: () => void;
};

export function SlipBar({ totalUnits, depositTotal, onPress }: SlipBarProps) {
  if (totalUnits === 0) return null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
    >
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{totalUnits}</Text>
      </View>
      <Text style={styles.label}>Xem phiếu mượn</Text>
      <Text style={styles.total}>{formatMoney(depositTotal)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: theme.spacing.lg,
    right: theme.spacing.lg,
    bottom: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.text,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  pressed: {
    opacity: 0.85,
  },
  badge: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  label: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  total: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
