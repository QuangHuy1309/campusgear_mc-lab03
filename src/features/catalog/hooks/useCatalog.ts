import { useCallback, useEffect, useState } from "react";
import type { Equipment } from "@/types/equipment";
import { fetchEquipments } from "../services/catalogService";

export function useCatalog() {
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function load() {
      try {
        const data = await fetchEquipments();
        if (isActive) {
          setEquipments(data);
        }
      } catch (e: unknown) {
        if (isActive) {
          setError(e instanceof Error ? e.message : "Đã xảy ra lỗi không xác định.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    load();

    // Cleanup: bỏ qua kết quả về trễ nếu component unmount hoặc attempt thay đổi
    return () => {
      isActive = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setError(null);
    setIsLoading(true);
    setAttempt((current) => current + 1);
  }, []);

  return { equipments, isLoading, error, retry };
}
