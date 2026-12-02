import type { EquipmentCategory } from "@/types/equipment";

export type CategoryFilter = EquipmentCategory | "all" | "available";

export const CATEGORIES: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "available", label: "Còn máy" },
  { value: "board", label: "Mạch" },
  { value: "mobile", label: "Di động, VR" },
  { value: "media", label: "Ảnh, âm thanh" },
];
