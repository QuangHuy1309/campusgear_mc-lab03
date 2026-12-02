import type { BorrowItem, PriceSummary, Purpose } from "@/types/borrow";

export const MIN_DAYS = 1;
export const MAX_DAYS = 7;
export const FEE_PER_UNIT_PER_DAY = 5000;
export const MIN_EVENT_DETAIL_LENGTH = 10;

export type SlipValidationResult =
  | { valid: true }
  | { valid: false; reason: string };

export function getDepositTotal(items: BorrowItem[]): number {
  return items.reduce(
    (sum, item) => sum + item.equipment.deposit * item.quantity,
    0
  );
}

// Phí dịch vụ: 5.000đ/chiếc/ngày; Mục đích Môn học được miễn phí
export function getServiceFee(
  totalUnits: number,
  days: number,
  purpose: Purpose
): number {
  if (purpose === "course") {
    return 0;
  }
  return totalUnits * days * FEE_PER_UNIT_PER_DAY;
}

export function getPriceSummary(
  items: BorrowItem[],
  days: number,
  purpose: Purpose
): PriceSummary {
  const depositTotal = getDepositTotal(items);
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const serviceFee = getServiceFee(totalUnits, days, purpose);
  return {
    depositTotal,
    serviceFee,
    total: depositTotal + serviceFee,
  };
}

export function validateSlipInput(
  items: BorrowItem[],
  days: number,
  purpose: Purpose,
  detail: string
): SlipValidationResult {
  if (items.length === 0) {
    return { valid: false, reason: "Phiếu mượn chưa có thiết bị nào." };
  }
  if (days < MIN_DAYS || days > MAX_DAYS) {
    return { valid: false, reason: "Số ngày mượn phải từ 1 đến 7 ngày." };
  }
  if (
    purpose === "event" &&
    detail.trim().length < MIN_EVENT_DETAIL_LENGTH
  ) {
    return {
      valid: false,
      reason: `Mô tả sự kiện cần ít nhất ${MIN_EVENT_DETAIL_LENGTH} ký tự.`,
    };
  }
  return { valid: true };
}
