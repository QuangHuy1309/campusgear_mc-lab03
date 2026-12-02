import { createContext, useContext, useState, type ReactNode } from "react";
import type { Equipment } from "@/types/equipment";

type CatalogContextValue = {
  selectedEquipment: Equipment | null;
  selectEquipment: (equipment: Equipment | null) => void;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(
    null
  );

  return (
    <CatalogContext.Provider
      value={{
        selectedEquipment,
        selectEquipment: setSelectedEquipment,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalogContext(): CatalogContextValue {
  const context = useContext(CatalogContext);
  if (context === null) {
    throw new Error("useCatalogContext phải nằm trong CatalogProvider");
  }
  return context;
}
