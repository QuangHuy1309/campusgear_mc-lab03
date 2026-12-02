import type { Equipment } from "./equipment";

export type BorrowItem = {
  equipment: Equipment;
  quantity: number;
};

export type Purpose = "course" | "project" | "event";

export type SlipStatus = "pending" | "approved" | "ready";

export type PriceSummary = {
  depositTotal: number;
  serviceFee: number;
  total: number;
};

export type BorrowSlip = {
  code: string;
  items: BorrowItem[];
  days: number;
  purpose: Purpose;
  detail?: string;
  summary: PriceSummary;
};
