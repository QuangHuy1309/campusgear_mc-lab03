import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { theme } from "@/constants/theme";
import { useBorrow } from "@/features/borrow/BorrowContext";
import { MAX_PER_EQUIPMENT } from "@/features/borrow/utils/borrow";
import { formatMoney } from "@/utils/formatMoney";
import { useCatalogContext } from "./CatalogContext";

export function EquipmentScreen() {
  const { selectedEquipment } = useCatalogContext();
  const { addEquipment, getItemQuantity } = useBorrow();
  const [feedback, setFeedback] = useState<string | null>(null);

  // Rules of Hooks: luôn gọi hook trước lệnh return sớm
  if (selectedEquipment === null) {
    return <Redirect href="/" />;
  }

  const equipment = selectedEquipment;
  const isOutOfStock = equipment.stock === 0;
  const inSlipQuantity = getItemQuantity(equipment.id);

  function handleAdd() {
    const result = addEquipment(equipment);
    if (!result.ok) {
      setFeedback(result.reason);
      return;
    }
    setFeedback(null);
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <View style={styles.imageBox}>
        <Image
          source={equipment.image}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      <Text style={styles.name}>{equipment.name}</Text>
      <Text style={styles.deposit}>
        Cọc {formatMoney(equipment.deposit)}
      </Text>
      <Text style={styles.description}>{equipment.description}</Text>

      {equipment.accessories && (
        <Text style={styles.meta}>Kèm theo: {equipment.accessories}</Text>
      )}

      <View style={styles.infoCard}>
        <Text style={styles.meta}>
          {isOutOfStock
            ? "Hết máy trong kho."
            : `Còn ${equipment.stock} máy. Trong phiếu: ${inSlipQuantity}`}
        </Text>
        <Text style={styles.meta}>
          Tối đa {MAX_PER_EQUIPMENT} chiếc mỗi loại
        </Text>
      </View>

      {isOutOfStock && (
        <Text style={styles.error}>Thiết bị hiện đã hết máy.</Text>
      )}
      {!isOutOfStock && feedback !== null && (
        <Text style={styles.error}>{feedback}</Text>
      )}

      <View style={styles.actions}>
        <AppButton
          title={isOutOfStock ? "Hết máy" : "Thêm vào phiếu mượn"}
          onPress={handleAdd}
          disabled={isOutOfStock}
        />
        <AppButton
          title="Xem phiếu mượn"
          variant="outline"
          onPress={() => router.push("/slip")}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: 48,
  },
  imageBox: {
    width: "100%",
    height: 220,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  name: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.colors.text,
  },
  deposit: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.colors.text,
  },
  infoCard: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    gap: theme.spacing.xs,
  },
  meta: {
    fontSize: 14,
    color: theme.colors.muted,
  },
  error: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.danger,
  },
  actions: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
});
