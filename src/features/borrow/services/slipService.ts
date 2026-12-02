import type {
  BorrowItem,
  BorrowSlip,
  PriceSummary,
  Purpose,
} from "@/types/borrow";
import { validateSlipInput } from "../utils/pricing";

export type SlipSubmitInput = {
  items: BorrowItem[];
  days: number;
  purpose: Purpose;
  detail?: string;
  summary: PriceSummary;
};

// Đổi thành true nếu muốn giả lập lỗi mạng khi gửi phiếu
const SIMULATE_SUBMIT_ERROR = false;

export async function submitBorrowSlip(
  input: SlipSubmitInput
): Promise<BorrowSlip> {
  await new Promise((resolve) => setTimeout(resolve, 1200));

  if (SIMULATE_SUBMIT_ERROR) {
    throw new Error("Không thể gửi phiếu mượn. Vui lòng thử lại.");
  }

  const check = validateSlipInput(
    input.items,
    input.days,
    input.purpose,
    input.detail ?? ""
  );
  if (!check.valid) {
    throw new Error(check.reason);
  }

  const code = "CG" + Math.floor(1000 + Math.random() * 9000);
  return {
    ...input,
    code,
  };
}
