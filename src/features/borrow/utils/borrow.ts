import type { BorrowItem } from "@/types/borrow";
import type { Equipment } from "@/types/equipment";

export const MAX_PER_EQUIPMENT = 2;
export const MAX_TOTAL_UNITS = 4;

export type AddUnitResult =
  | { ok: true; items: BorrowItem[] }
  | { ok: false; reason: string };

export function getTotalUnits(items: BorrowItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getQuantityOf(
  items: BorrowItem[],
  equipmentId: string
): number {
  const found = items.find((item) => item.equipment.id === equipmentId);
  return found ? found.quantity : 0;
}

export function getAddBlockReason(
  items: BorrowItem[],
  equipment: Equipment
): string | null {
  if (equipment.stock <= 0) {
    return "Thiết bị hiện đã hết máy.";
  }
  if (getTotalUnits(items) >= MAX_TOTAL_UNITS) {
    return `Mỗi phiếu mượn tối đa ${MAX_TOTAL_UNITS} thiết bị.`;
  }
  const currentQty = getQuantityOf(items, equipment.id);
  if (currentQty >= equipment.stock) {
    return `Chỉ còn ${equipment.stock} máy trong kho.`;
  }
  if (currentQty >= MAX_PER_EQUIPMENT) {
    return `Mỗi loại tối đa ${MAX_PER_EQUIPMENT} chiếc.`;
  }
  return null;
}

// Hàm thuần: luôn trả về mảng mới, không sửa trực tiếp items
export function addUnit(
  items: BorrowItem[],
  equipment: Equipment
): AddUnitResult {
  const reason = getAddBlockReason(items, equipment);
  if (reason !== null) {
    return { ok: false, reason };
  }

  const existed = items.some((item) => item.equipment.id === equipment.id);
  if (!existed) {
    return {
      ok: true,
      items: [...items, { equipment, quantity: 1 }],
    };
  }

  return {
    ok: true,
    items: items.map((item) =>
      item.equipment.id === equipment.id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ),
  };
}

export function changeUnitQuantity(
  items: BorrowItem[],
  equipmentId: string,
  delta: number
): BorrowItem[] {
  const totalUnits = getTotalUnits(items);

  return items
    .map((item) => {
      if (item.equipment.id !== equipmentId) return item;
      if (delta > 0) {
        const maxAllowed = Math.min(MAX_PER_EQUIPMENT, item.equipment.stock);
        if (item.quantity >= maxAllowed || totalUnits >= MAX_TOTAL_UNITS) {
          return item;
        }
        return { ...item, quantity: item.quantity + 1 };
      }
      return { ...item, quantity: item.quantity + delta };
    })
    .filter((item) => item.quantity > 0);
}

export function removeBorrowItem(
  items: BorrowItem[],
  equipmentId: string
): BorrowItem[] {
  return items.filter((item) => item.equipment.id !== equipmentId);
}
