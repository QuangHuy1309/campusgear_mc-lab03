import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
import type { Equipment } from "@/types/equipment";
import { formatMoney } from "@/utils/formatMoney";

type EquipmentCardProps = {
  equipment: Equipment;
  selectedCount: number;
  onPress: (equipment: Equipment) => void;
};

export function EquipmentCard({
  equipment,
  selectedCount,
  onPress,
}: EquipmentCardProps) {
  const isOutOfStock = equipment.stock === 0;

  return (
    <Pressable
      onPress={() => onPress(equipment)}
      style={({ pressed }) => [
        styles.card,
        isOutOfStock && styles.outOfStock,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.imageWrap}>
        <Image
          source={equipment.image}
          style={styles.image}
          resizeMode="cover"
        />
        {selectedCount > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{selectedCount}</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {equipment.name}
        </Text>
        <Text style={styles.deposit}>
          Cọc {formatMoney(equipment.deposit)}
        </Text>
        <Text style={[styles.stock, isOutOfStock && styles.stockEmpty]}>
          {isOutOfStock ? "Hết máy" : `Còn ${equipment.stock} máy`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    // Cố định ~48.5% để khi hàng cuối chỉ có 1 thẻ (3, 5, 7 mục) thẻ không bị giãn hết hàng
    width: "48.5%",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    gap: theme.spacing.sm,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  outOfStock: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
  imageWrap: {
    position: "relative",
    width: "100%",
    height: 112,
    borderRadius: theme.radius.sm,
    overflow: "hidden",
    backgroundColor: theme.colors.background,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  countBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primary,
  },
  countText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  body: {
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.text,
  },
  deposit: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.primary,
  },
  stock: {
    fontSize: 12,
    color: theme.colors.muted,
  },
  stockEmpty: {
    color: theme.colors.danger,
    fontWeight: "600",
  },
});
