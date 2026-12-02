import type { ImageSourcePropType } from "react-native";

// Union of literal types: giới hạn 3 nhóm thiết bị hợp lệ
export type EquipmentCategory = "board" | "mobile" | "media";

export interface Equipment {
  id: string;
  name: string;
  category: EquipmentCategory;
  deposit: number;
  stock: number;
  description: string;
  image: ImageSourcePropType;
  accessories?: string;
}
