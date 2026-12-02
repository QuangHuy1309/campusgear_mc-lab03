import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";

type QuantityStepperProps = {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
  min?: number;
  max?: number;
};

export function QuantityStepper({
  value,
  onDecrease,
  onIncrease,
  min = 0,
  max = 2,
}: QuantityStepperProps) {
  const isMin = value <= min;
  const isMax = value >= max;

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onDecrease}
        disabled={isMin}
        hitSlop={6}
        style={[styles.button, isMin && styles.disabled]}
      >
        <Text style={styles.sign}>−</Text>
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        onPress={onIncrease}
        disabled={isMax}
        hitSlop={6}
        style={[styles.button, isMax && styles.disabled]}
      >
        <Text style={styles.sign}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  button: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primarySoft,
  },
  disabled: {
    opacity: 0.35,
  },
  sign: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  value: {
    minWidth: 22,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.text,
  },
});
