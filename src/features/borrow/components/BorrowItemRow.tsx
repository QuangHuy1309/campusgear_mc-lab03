import { Image, StyleSheet, Text, View } from "react-native";
import { QuantityStepper } from "@/components/QuantityStepper";
import { theme } from "@/constants/theme";
import type { BorrowItem } from "@/types/borrow";
import { formatMoney } from "@/utils/formatMoney";
import { MAX_PER_EQUIPMENT, MAX_TOTAL_UNITS } from "../utils/borrow";

type BorrowItemRowProps = {
  item: BorrowItem;
  totalUnits: number;
  onChange: (equipmentId: string, delta: number) => void;
};

export function BorrowItemRow({
  item,
  totalUnits,
  onChange,
}: BorrowItemRowProps) {
  const remainingSlipRoom = MAX_TOTAL_UNITS - totalUnits;
  const maxForThisRow = Math.min(
    MAX_PER_EQUIPMENT,
    item.equipment.stock,
    item.quantity + remainingSlipRoom
  );

  return (
    <View style={styles.row}>
      <Image source={item.equipment.image} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {item.equipment.name}
        </Text>
        <Text style={styles.deposit}>
          {formatMoney(item.equipment.deposit * item.quantity)}
        </Text>
        <Text style={styles.stockNote}>
          Còn {item.equipment.stock} máy • Tối đa {Math.min(MAX_PER_EQUIPMENT, item.equipment.stock)}/loại
        </Text>
      </View>
      <QuantityStepper
        value={item.quantity}
        min={0}
        max={maxForThisRow}
        onDecrease={() => onChange(item.equipment.id, -1)}
        onIncrease={() => onChange(item.equipment.id, 1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.background,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.text,
  },
  deposit: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  stockNote: {
    fontSize: 12,
    color: theme.colors.muted,
  },
});
