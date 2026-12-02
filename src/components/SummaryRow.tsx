import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
import { formatMoney } from "@/utils/formatMoney";

type SummaryRowProps = {
  label: string;
  value: number;
  isTotal?: boolean;
};

export function SummaryRow({ label, value, isTotal = false }: SummaryRowProps) {
  return (
    <View style={styles.row}>
      <Text style={[styles.text, isTotal && styles.totalLabel]}>{label}</Text>
      <Text style={[styles.value, isTotal && styles.totalValue]}>
        {formatMoney(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  text: {
    fontSize: 15,
    color: theme.colors.text,
  },
  value: {
    fontSize: 15,
    fontWeight: "600",
    color: theme.colors.text,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.primary,
  },
});
