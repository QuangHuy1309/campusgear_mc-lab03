import { createContext, useContext, useState, type ReactNode } from "react";
import type { BorrowItem, BorrowSlip } from "@/types/borrow";
import type { Equipment } from "@/types/equipment";
import {
  addUnit,
  changeUnitQuantity,
  getAddBlockReason,
  getQuantityOf,
  getTotalUnits,
  removeBorrowItem,
  type AddUnitResult,
} from "./utils/borrow";
import { getDepositTotal } from "./utils/pricing";

type BorrowContextValue = {
  items: BorrowItem[];
  totalUnits: number;
  depositTotal: number;
  lastSlip: BorrowSlip | null;
  addEquipment: (equipment: Equipment) => AddUnitResult;
  changeQuantity: (equipmentId: string, delta: number) => void;
  removeItem: (equipmentId: string) => void;
  clearItems: () => void;
  setLastSlip: (slip: BorrowSlip | null) => void;
  getItemQuantity: (equipmentId: string) => number;
  getBlockReason: (equipment: Equipment) => string | null;
};

const BorrowContext = createContext<BorrowContextValue | null>(null);

export function BorrowProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BorrowItem[]>([]);
  const [lastSlip, setLastSlip] = useState<BorrowSlip | null>(null);

  function addEquipment(equipment: Equipment): AddUnitResult {
    const preview = addUnit(items, equipment);
    setItems((current) => {
      const next = addUnit(current, equipment);
      return next.ok ? next.items : current;
    });
    return preview;
  }

  function changeQuantity(equipmentId: string, delta: number) {
    setItems((current) => changeUnitQuantity(current, equipmentId, delta));
  }

  function removeItem(equipmentId: string) {
    setItems((current) => removeBorrowItem(current, equipmentId));
  }

  function clearItems() {
    setItems([]);
  }

  const value: BorrowContextValue = {
    items,
    totalUnits: getTotalUnits(items),
    depositTotal: getDepositTotal(items),
    lastSlip,
    addEquipment,
    changeQuantity,
    removeItem,
    clearItems,
    setLastSlip,
    getItemQuantity: (equipmentId) => getQuantityOf(items, equipmentId),
    getBlockReason: (equipment) => getAddBlockReason(items, equipment),
  };

  return (
    <BorrowContext.Provider value={value}>{children}</BorrowContext.Provider>
  );
}

export function useBorrow(): BorrowContextValue {
  const context = useContext(BorrowContext);
  if (context === null) {
    throw new Error("useBorrow phải nằm trong BorrowProvider");
  }
  return context;
}
