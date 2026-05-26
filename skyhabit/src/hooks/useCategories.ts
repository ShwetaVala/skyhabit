"use client";

import { useEffect, useState, useCallback } from "react";
import { api, CategoryItem } from "@/lib/api-client";

export function useCategories(type?: "habit" | "task" | "wellness" | "all") {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { categories: data } = await api.getCategories(type);
      setCategories(data);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { categories, loading, refresh };
}
