import { router } from "expo-router";
import { useRef, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { ChipGroup, type ChipOption } from "@/components/ChipGroup";
import { EmptyState } from "@/components/EmptyState";
import { QuantityStepper } from "@/components/QuantityStepper";
import { SummaryRow } from "@/components/SummaryRow";
import { theme } from "@/constants/theme";
import type { Purpose } from "@/types/borrow";
import { useBorrow } from "./BorrowContext";
import { BorrowItemRow } from "./components/BorrowItemRow";
import { submitBorrowSlip } from "./services/slipService";
import {
  getPriceSummary,
  MAX_DAYS,
  MIN_DAYS,
  MIN_EVENT_DETAIL_LENGTH,
  validateSlipInput,
} from "./utils/pricing";

const PURPOSES: ChipOption<Purpose>[] = [
  { value: "course", label: "Môn học" },
  { value: "project", label: "Đồ án" },
  { value: "event", label: "Sự kiện" },
];

export function SlipScreen() {
  const { items, totalUnits, changeQuantity, clearItems, setLastSlip } =
    useBorrow();

  const [days, setDays] = useState(1);
  const [purpose, setPurpose] = useState<Purpose>("course");
  const [detail, setDetail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Chặn bấm gửi lặp ngay lập tức trong cùng render frame
  const submittingRef = useRef(false);

  // Derived data: tự cập nhật khi items, days hoặc purpose đổi
  const summary = getPriceSummary(items, days, purpose);
  const validation = validateSlipInput(items, days, purpose, detail);

  function handleSelectPurpose(nextPurpose: Purpose) {
    setPurpose(nextPurpose);
    setError(null);
  }

  function handleChangeDetail(text: string) {
    setDetail(text);
    if (error !== null) {
      setError(null);
    }
  }

  async function handleSubmit() {
    if (submittingRef.current) return;

    if (!validation.valid) {
      setError(validation.reason);
      return;
    }

    setError(null);
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const slip = await submitBorrowSlip({
        items,
        days,
        purpose,
        detail: purpose === "event" ? detail.trim() : undefined,
        summary,
      });
      setLastSlip(slip);
      clearItems();
      router.replace("/result");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Gửi phiếu thất bại.");
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          title="Phiếu mượn trống"
          message="Quay lại danh sách để chọn thiết bị cần mượn."
        />
        <AppButton title="Về danh sách" onPress={() => router.dismissTo("/")} />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.equipment.id}
      renderItem={({ item }) => (
        <BorrowItemRow
          item={item}
          totalUnits={totalUnits}
          onChange={changeQuantity}
        />
      )}
      ListFooterComponent={
        <View style={styles.panel}>
          <View style={styles.rowBetween}>
            <Text style={styles.label}>Số ngày mượn</Text>
            <QuantityStepper
              value={days}
              min={MIN_DAYS}
              max={MAX_DAYS}
              onDecrease={() => setDays((d) => Math.max(MIN_DAYS, d - 1))}
              onIncrease={() => setDays((d) => Math.min(MAX_DAYS, d + 1))}
            />
          </View>

          <Text style={styles.label}>Mục đích</Text>
          <ChipGroup
            options={PURPOSES}
            selected={purpose}
            onSelect={handleSelectPurpose}
          />

          {purpose === "event" && (
            <View style={styles.detailBox}>
              <TextInput
                value={detail}
                onChangeText={handleChangeDetail}
                placeholder={`Mô tả sự kiện (ít nhất ${MIN_EVENT_DETAIL_LENGTH} ký tự)`}
                placeholderTextColor={theme.colors.muted}
                style={styles.input}
              />
              <Text style={styles.counter}>
                {detail.trim().length}/{MIN_EVENT_DETAIL_LENGTH}+ ký tự
              </Text>
            </View>
          )}

          <View style={styles.summaryBox}>
            <SummaryRow label="Tiền cọc" value={summary.depositTotal} />
            <SummaryRow label="Phí dịch vụ" value={summary.serviceFee} />
            <View style={styles.divider} />
            <SummaryRow label="Tổng cộng" value={summary.total} isTotal />
          </View>

          {error !== null && <Text style={styles.error}>{error}</Text>}

          <AppButton
            title={isSubmitting ? "Đang gửi phiếu..." : "Gửi phiếu mượn"}
            onPress={handleSubmit}
            disabled={isSubmitting}
          />
        </View>
      }
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      style={styles.screen}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
  list: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: 60,
  },
  panel: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    gap: theme.spacing.md,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.text,
  },
  detailBox: {
    gap: theme.spacing.xs,
  },
  input: {
    height: 44,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
  },
  counter: {
    fontSize: 12,
    textAlign: "right",
    color: theme.colors.muted,
  },
  summaryBox: {
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
  },
  error: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.danger,
  },
});
