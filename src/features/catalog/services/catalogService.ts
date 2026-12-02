import type { Equipment } from "@/types/equipment";
import { EQUIPMENTS } from "../data/equipments";

// Đổi thành true để giả lập lỗi tải danh sách thiết bị (TC02)
export const SIMULATE_CATALOG_ERROR = false;

export async function fetchEquipments(): Promise<Equipment[]> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (SIMULATE_CATALOG_ERROR) {
    throw new Error("Không thể kết nối phòng thiết bị.");
  }
  return EQUIPMENTS;
}
