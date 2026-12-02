import { useEffect, useState } from "react";
import type { SlipStatus } from "@/types/borrow";

export const SLIP_STATUS_STEPS: { value: SlipStatus; label: string }[] = [
  { value: "pending", label: "Chờ duyệt" },
  { value: "approved", label: "Đã duyệt" },
  { value: "ready", label: "Sẵn sàng nhận máy" },
];

// Tự động chuyển trạng thái mỗi intervalMs, có cleanup clearInterval
export function useSlipStatus(intervalMs = 3000) {
  const [stepIndex, setStepIndex] = useState(0);
  const isDone = stepIndex === SLIP_STATUS_STEPS.length - 1;

  useEffect(() => {
    if (isDone) return;

    const id = setInterval(() => {
      setStepIndex((current) =>
        Math.min(current + 1, SLIP_STATUS_STEPS.length - 1)
      );
    }, intervalMs);

    return () => clearInterval(id);
  }, [isDone, intervalMs]);

  return { stepIndex, isDone };
}
