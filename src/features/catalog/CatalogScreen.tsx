import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AppButton } from "@/components/AppButton";
import { ChipGroup } from "@/components/ChipGroup";
import { EmptyState } from "@/components/EmptyState";
import { SearchBar } from "@/components/SearchBar";
import { CATEGORIES, type CategoryFilter } from "@/constants/categories";
import { theme } from "@/constants/theme";
import { useBorrow } from "@/features/borrow/BorrowContext";
import { SlipBar } from "@/features/borrow/components/SlipBar";
import type { Equipment } from "@/types/equipment";
import { normalizeText } from "@/utils/normalizeText";
import { useCatalogContext } from "./CatalogContext";
import { CatalogBanner } from "./components/CatalogBanner";
import { EquipmentCard } from "./components/EquipmentCard";
import { useCatalog } from "./hooks/useCatalog";

export function CatalogScreen() {
  const { equipments, isLoading, error, retry } = useCatalog();
  const { selectEquipment } = useCatalogContext();
  const { totalUnits, depositTotal, getItemQuantity } = useBorrow();

  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const visibleEquipments = useMemo(() => {
    const normalizedKey = normalizeText(keyword);
    return equipments.filter((item) => {
      const matchCategory =
        category === "all" ||
        (category === "available"
          ? item.stock > 0
          : item.category === category);
      const matchKeyword = normalizeText(item.name).includes(normalizedKey);
      return matchCategory && matchKeyword;
    });
  }, [equipments, keyword, category]);

  function handleOpenEquipment(equipment: Equipment) {
    selectEquipment(equipment);
    router.push("/equipment");
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Đang tải danh sách thiết bị...</Text>
      </View>
    );
  }

  if (error !== null) {
    return (
      <View style={styles.center}>
        <EmptyState title="Không tải được thiết bị" message={error} />
        <AppButton title="Thử lại" onPress={retry} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={visibleEquipments}
        numColumns={2}
        keyExtractor={(item) => item.id}
        columnWrapperStyle={styles.columnWrapper}
        renderItem={({ item }) => (
          <EquipmentCard
            equipment={item}
            selectedCount={getItemQuantity(item.id)}
            onPress={handleOpenEquipment}
          />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <CatalogBanner
              title="Mượn gì hôm nay?"
              subtitle="Tối đa 4 thiết bị mỗi phiếu"
            />
            <SearchBar value={keyword} onChangeText={setKeyword} />
            <ChipGroup
              options={CATEGORIES}
              selected={category}
              onSelect={setCategory}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="Không tìm thấy thiết bị"
            message="Thử từ khóa khác hoặc chọn nhóm Tất cả."
          />
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      />

      <SlipBar
        totalUnits={totalUnits}
        depositTotal={depositTotal}
        onPress={() => router.push("/slip")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    fontSize: 15,
    color: theme.colors.muted,
  },
  header: {
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  list: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    // Chừa khoảng trống ở đáy để thẻ cuối không bị SlipBar che mất
    paddingBottom: 112,
  },
});
