import { Redirect, router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/components/AppButton";
import { theme } from "@/constants/theme";
import type { Purpose } from "@/types/borrow";
import { formatMoney } from "@/utils/formatMoney";
import { useBorrow } from "./BorrowContext";
import { StatusTimeline } from "./components/StatusTimeline";
import { useSlipStatus } from "./hooks/useSlipStatus";

const PURPOSE_LABELS: Record<Purpose, string> = {
  course: "Môn học",
  project: "Đồ án",
  event: "Sự kiện",
};

export function ResultScreen() {
  const { lastSlip } = useBorrow();
  const { stepIndex, isDone } = useSlipStatus(3000);

  // Rules of Hooks: luôn gọi hook trước lệnh Redirect
  if (lastSlip === null) {
    return <Redirect href="/" />;
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Đã gửi phiếu mượn</Text>

      <View style={styles.card}>
        <Text style={styles.code}>Mã phiếu: {lastSlip.code}</Text>
        <Text style={styles.meta}>
          Thời gian mượn: {lastSlip.days} ngày • {PURPOSE_LABELS[lastSlip.purpose]}
        </Text>
        {lastSlip.detail && (
          <Text style={styles.meta}>Mô tả: {lastSlip.detail}</Text>
        )}
        <View style={styles.items}>
          {lastSlip.items.map((item) => (
            <Text key={item.equipment.id} style={styles.itemText}>
              {item.quantity} x {item.equipment.name}
            </Text>
          ))}
        </View>
        <Text style={styles.total}>
          {formatMoney(lastSlip.summary.total)}
        </Text>
      </View>

      <StatusTimeline stepIndex={stepIndex} />

      {isDone && (
        <Text style={styles.readyText}>Mời bạn đến nhận máy!</Text>
      )}

      <AppButton title="Về danh sách" onPress={() => router.dismissTo("/")} />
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
    gap: theme.spacing.lg,
    paddingBottom: 48,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: theme.colors.text,
  },
  card: {
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  code: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.text,
  },
  meta: {
    fontSize: 14,
    color: theme.colors.muted,
  },
  items: {
    gap: 2,
    marginTop: theme.spacing.xs,
  },
  itemText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  total: {
    fontSize: 20,
    fontWeight: "800",
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
  },
  readyText: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.success,
    textAlign: "center",
  },
});
